import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { DateTime } from 'npm:luxon@3.5.0';
import { computeNatal, computeDailyTransits } from '../../shared/dailyTransits.ts';
import { hasFullAccess, hasAllFeatures } from '../../shared/entitlement.ts';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { buildDailyPrompt } from './prompt.ts';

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
//  - The owner-granted all-features override opens it without the milestone.
const rateLimitOk = createRateLimiter(20);

// Dailies belongs to the natal-chart family, so it opens with the Astro reading
// at the same milestone of twenty reckonings.
const MILESTONE = 20;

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

    // Derived from the caller's own records server-side, so a client flag cannot
    // open the feature early.
    const analysisCount = await base44.entities.Analysis.count({}) || 0;
    if (analysisCount < MILESTONE && !(await hasAllFeatures(base44, user))) {
      return Response.json(
        { error: `The daily brief opens at the milestone of ${MILESTONE} reckonings.` },
        { status: 403 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const person = body?.person;
    if (!person?.date) {
      return Response.json({ error: 'Date and place of birth are required' }, { status: 400 });
    }

    const langRaw = (body?.lang || 'en').toString();
    const lang = langRaw === 'it' ? 'it' : langRaw === 'es' ? 'es' : 'en';

    // The member's own calendar day, taken from their device's time zone, so the
    // brief turns over at their midnight rather than at UTC's.
    const zone = typeof body?.timezone === 'string' ? body.timezone : '';
    const localNow = zone ? DateTime.now().setZone(zone) : DateTime.now().toUTC();
    const readingDate = (localNow.isValid ? localNow : DateTime.now().toUTC()).toISODate() as string;

    // One brief per member per day: the day's reading, if it has already been
    // cast, comes back from the record without touching the model again.
    const cachedRes = await base44.entities.DailyReading.filter(
      { user_id: user.id, reading_date: readingDate, language: lang },
      { limit: 1, sort: '-created_date' },
    );
    const cached = cachedRes?.items?.[0];
    if (cached?.guidance) {
      return Response.json({ guidance: cached.guidance, date: readingDate, cached: true });
    }

    const natal = await computeNatal(person);
    const transits = computeDailyTransits(natal, DateTime.now().toUTC());

    const prompt = buildDailyPrompt({
      name: person.name || '',
      lang,
      dateLabel: (localNow.isValid ? localNow : DateTime.now()).toFormat('cccc d LLLL yyyy'),
      natal: { sunSign: natal.sunSign, moonSign: natal.moonSign, risingSign: natal.risingSign },
      signals: transits.signals,
      retrogrades: transits.retrogrades,
      leaning: transits.leaning,
      haste: transits.haste,
    });

    const llmRes = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const guidance = (typeof llmRes === 'string' ? llmRes : (llmRes as any)?.text || '').trim();

    if (guidance.length < 60) {
      console.error('dailies: model returned an unusable brief', { length: guidance.length });
      return Response.json({ error: 'The brief could not be written just now. Please try again shortly.' }, { status: 500 });
    }

    await base44.entities.DailyReading.create({
      user_id: user.id,
      reading_date: readingDate,
      language: lang,
      guidance,
    });

    return Response.json({ guidance, date: readingDate, cached: false });
  } catch (error) {
    console.error('dailies error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}