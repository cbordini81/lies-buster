import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { DateTime } from 'npm:luxon@3.5.0';
import { computeNatal, computeDailyTransits } from '../../shared/dailyTransits.ts';
import { hasFullAccess } from '../../shared/entitlement.ts';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { buildDailyPrompt, LANGUAGE_RETRY, looksWrongLanguage } from './prompt.ts';

// Dailies — the daily practical brief.
//
// Reads the member's natal chart, watches today's passage of the Sun, the Moon,
// Mercury, Venus, Mars and asteroid 27719 Fast over that chart (including which
// of them are doubling back), translates the picture into practical notes, and
// writes about 190 words of real-life guidance with no astrology in it.
//
// Protections:
//  - Rate limited: 20 requests/hour per IP (shared limiter).
//  - Auth required: anonymous callers get nothing, never the paid LLM call.
//  - Full access required: an active subscription or the one-time trial. Expired
//    members are refused before any chart work or credit is spent.
//  - No milestone: Dailies is always open for an entitled member, like Tarot, so
//    it never waits on a count of reckonings.
//
// Every cast is read from today's sky as it stands, and nothing is held between
// taps: the brief on the screen is always the day it is, and no brief can carry
// over into another day or reach a member it was not written for.
const rateLimitOk = createRateLimiter(20);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    let user = null;
    try { user = await base44.auth.me(); } catch {}
    if (!user?.id) {
      return Response.json({ error: 'Sign in to receive your daily brief.' }, { status: 401 });
    }

    if (!(await hasFullAccess(base44, user))) {
      return Response.json({ error: 'Subscription required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const person = body?.person;
    if (!person?.date) {
      return Response.json({ error: 'Date and place of birth are required' }, { status: 400 });
    }

    const langRaw = (body?.lang || 'en').toString();
    const lang = langRaw === 'it' ? 'it' : langRaw === 'es' ? 'es' : 'en';

    // The member's own calendar day, taken from their device's time zone, so the
    // brief turns over at their midnight rather than at UTC's. The zone is
    // validated once here and that same clock is used for the chart work below,
    // so the day a brief is filed under and the sky it is read from never disagree.
    const zone = typeof body?.timezone === 'string' ? body.timezone.trim() : '';
    const zoned = zone ? DateTime.now().setZone(zone) : null;
    const localNow = zoned?.isValid ? zoned : DateTime.now().toUTC();
    const readingDate = localNow.toISODate() as string;

    // The name to address the brief to. The scroll sends the name the member
    // goes by; if it arrives empty — an unloaded profile, a cleared field — the
    // account's own name is used, so a brief is never cast without one.
    const memberName =
      (typeof person.name === 'string' ? person.name : '').trim() ||
      (user.display_name || '').trim() ||
      (user.full_name || '').trim();

    const natal = await computeNatal(person);
    const transits = computeDailyTransits(natal, localNow);

    const prompt = buildDailyPrompt({
      name: memberName,
      lang,
      dateLabel: (localNow.isValid ? localNow : DateTime.now()).toFormat('cccc d LLLL yyyy'),
      natal: { sunSign: natal.sunSign, moonSign: natal.moonSign, risingSign: natal.risingSign },
      signals: transits.signals,
      retrogrades: transits.retrogrades,
      leaning: transits.leaning,
      haste: transits.haste,
      love: transits.love,
    });

    const writeBrief = async (extra: string) => {
      const llmRes = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: extra ? `${prompt}\n\n${extra}` : prompt,
      });
      return (typeof llmRes === 'string' ? llmRes : (llmRes as any)?.text || '').trim();
    };

    // The brief has to arrive in the member's own language. The prompt says so
    // first and last, but long English instructions can still pull a model back
    // into English, so the result is checked, and cast again once when it slipped.
    let guidance = await writeBrief('');
    if (looksWrongLanguage(guidance, lang)) {
      console.warn('dailies: brief came back in the wrong language, casting again', { lang, length: guidance.length });
      const second = await writeBrief(LANGUAGE_RETRY[lang]);
      if (second.length >= 60 && !looksWrongLanguage(second, lang)) guidance = second;
    }

    if (guidance.length < 60) {
      console.error('dailies: model returned an unusable brief', { length: guidance.length });
      return Response.json({ error: 'The brief could not be written just now. Please try again shortly.' }, { status: 500 });
    }

    return Response.json({ guidance, date: readingDate });
  } catch (error) {
    console.error('dailies error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}