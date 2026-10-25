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
// writes about 150 words of real-life guidance with no astrology in it.
//
// Protections:
//  - Rate limited: 20 requests/hour per IP (shared limiter).
//  - Auth required: anonymous callers get nothing, never the paid LLM call.
//  - Full access required: an active subscription or the one-time trial. Expired
//    members are refused before any chart work or credit is spent.
//  - One reading per member per day per language: the day's brief is cached, so
//    re-opening the screen costs nothing and cannot be made to re-run the model.
//  - No milestone: Dailies is always open for an entitled member, like Tarot, so
//    it never waits on a count of reckonings.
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

    // One brief per member per day: the day's reading, if it has already been
    // cast, comes back from the record without touching the model again.
    // The held brief is an economy, never a dependency: if the day's record
    // cannot be read, the brief is simply cast again.
    let cached: any = null;
    try {
      const cachedRes = await base44.entities.DailyReading.filter(
        { user_id: user.id, reading_date: readingDate, language: lang },
        { limit: 1, sort: '-created_date' },
      );
      cached = cachedRes?.items?.[0] || null;
    } catch (e) {
      console.warn('dailies: could not read the held brief, casting one instead', { message: (e as Error)?.message });
    }
    if (cached?.guidance) {
      return Response.json({ guidance: cached.guidance, date: readingDate, cached: true });
    }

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
    // into English, so the result is checked — and cast again once — before the
    // day's reading is written down.
    let guidance = await writeBrief('');
    let wrongLanguage = looksWrongLanguage(guidance, lang);
    if (wrongLanguage) {
      console.warn('dailies: brief came back in the wrong language, casting again', { lang, length: guidance.length });
      const second = await writeBrief(LANGUAGE_RETRY[lang]);
      if (second.length >= 60 && !looksWrongLanguage(second, lang)) {
        guidance = second;
        wrongLanguage = false;
      }
    }

    if (guidance.length < 60) {
      console.error('dailies: model returned an unusable brief', { length: guidance.length });
      return Response.json({ error: 'The brief could not be written just now. Please try again shortly.' }, { status: 500 });
    }

    // A brief written in the wrong language is still shown, but it is never kept
    // for the day: the next tap casts the day afresh in the right language.
    if (!wrongLanguage) {
      // Held for the day when it can be. A failed write costs a re-cast, never
      // the brief the member is waiting for.
      try {
        await base44.entities.DailyReading.create({
          user_id: user.id,
          reading_date: readingDate,
          language: lang,
          guidance,
        });
      } catch (e) {
        console.warn('dailies: could not hold the brief for the day', { message: (e as Error)?.message });
      }
    }

    return Response.json({ guidance, date: readingDate, cached: false });
  } catch (error) {
    console.error('dailies error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}