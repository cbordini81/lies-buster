import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { DateTime } from 'npm:luxon@3.5.0';
import { computeNatal, computeDailyTransits } from '../../shared/dailyTransits.ts';
import { hasFullAccess } from '../../shared/entitlement.ts';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { buildDailyPrompt, LANGUAGE_RETRY, BANNED_RETRY, TONE_RETRY, STOCK_RETRY, ECHO_RETRY, LENGTH_RETRY, LENGTH_CUT, MAX_WORDS, countWords, looksWrongLanguage, bannedWordsIn, toneWordsIn, stockLinesIn, sharedRuns, heartStateIn, HEART_STATE_RETRY, closingMaximIn, CLOSING_MAXIM_RETRY, ALL_STOCK_LINES } from './prompt.ts';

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
//    members are refused before any chart work or credit is spent, and the
//    refusal carries a code so the screen answers in the member's own language.
//  - Checked, then corrected in one rewrite: the finished brief is read back for
//    the words it must never use, a clinical register, a line from the family's
//    stock pool, a sentence reporting on the heart, a general reflection for a
//    closing, its length, and any sentence it shares with another reading — and
//    cast again carrying every one of those corrections together, twice at most.
//  - No milestone: Dailies is always open for an entitled member, like Tarot, so
//    it never waits on a count of reckonings.
//
// The brief is filed against the member's own calendar day, so one day holds one
// brief: it is written the first time they ask for it and stands until their
// midnight, when the date turns over and the new day's brief is written from that
// day's sky. A brief can never carry over into another day, it is filed per
// member, per language and per chart — so it never reaches anyone else, and a
// member who corrects their birth details is not left reading the old chart's
// brief.
const rateLimitOk = createRateLimiter(20);

// The vintage of the briefs this reader writes. Bumping it retires the briefs
// filed under an older wording, so a correction reaches the members who already
// read that day's brief instead of them reading yesterday's version of it until
// their midnight turns the page.
const BRIEF_VINTAGE = 'v32';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ errorCode: 'rate_limited', error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    let user = null;
    try { user = await base44.auth.me(); } catch {}
    if (!user?.id) {
      return Response.json({ errorCode: 'sign_in_required', error: 'Sign in to receive your daily brief.' }, { status: 401 });
    }

    if (!(await hasFullAccess(base44, user))) {
      return Response.json({ errorCode: 'subscription_required', error: 'Subscription required' }, { status: 403 });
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

    // The details this brief is read from, handed back with it. The screen shows
    // them under the brief, so the chart behind the words is never a mystery and
    // a corrected date of birth is something the member watches arrive in the
    // reading rather than something they have to take on trust.
    const readFor = {
      date: person.date,
      time: person.time || '',
      place: (typeof person.place === 'string' ? person.place : '').trim(),
    };

    // A date outside the range, or a place that cannot be found, is the
    // member's detail to correct — so it comes back as a code the screen can
    // say in their own language rather than the raw English of the chart work.
    let natal;
    try {
      natal = await computeNatal(person);
    } catch (err) {
      const message = String((err as any)?.message || '');
      const errorCode = message.includes('Could not find place')
        ? 'place_not_found'
        : message.includes('Date of birth must be between')
          ? 'bad_date'
          : 'birth_details_missing';
      return Response.json({ errorCode, error: message }, { status: 400 });
    }

    // The day's brief, if it has already been written. The date is the member's
    // own calendar day, so this is what makes their midnight the moment the brief
    // changes and nothing else: closing the app and coming back an hour later in
    // the same day reads the brief already written for it, not a second one about
    // the same day. The chart is part of the key, so corrected birth details are
    // never answered with the brief read from the old chart.
    // The key carries the vintage of the reader as well as the chart. A brief is
    // written once and stands until the member's midnight, so without this a
    // member who had already read today's brief would keep reading the one
    // written before a correction was made — and a correction nobody can see is
    // no correction at all.
    const chartKey = [person.date, person.time || '', natal.latitude, natal.longitude, BRIEF_VINTAGE].join('|');
    const filed = await base44.asServiceRole.entities.DailyBrief.filter({
      user_id: user.id,
      date: readingDate,
      lang,
      chart_key: chartKey,
    });
    if (filed?.length) {
      return Response.json({ guidance: filed[0].guidance, date: readingDate, chart: readFor });
    }

    const transits = computeDailyTransits(natal, localNow);

    // What this member was sent on their last day or two. A brief that says the
    // same thing in the same words two mornings running is the thing members
    // actually notice, and it is the thing they mean when they say the brief is
    // generic — so the writer is shown what it already sent and asked to write
    // today from today's notes instead. Failing to read them costs nothing: the
    // brief is written without them.
    let previousBriefs: string[] = [];
    try {
      // Days before today, oldest of the two kept: the query excludes today's own
      // briefs rather than fetching the newest rows and sorting them out here, or
      // a member who has read a couple of charts in the same day would push
      // yesterday out of the page and be sent yesterday's wording again.
      const recent = await base44.asServiceRole.entities.DailyBrief.filter(
        { user_id: user.id, lang, date: { $lt: readingDate } },
        { sort: '-date', limit: 2 },
      );
      const list = Array.isArray(recent) ? recent : (recent?.items || []);
      previousBriefs = list
        .filter((b: any) => b?.guidance)
        .slice(0, 2)
        .map((b: any) => String(b.guidance));
    } catch (err) {
      console.warn('dailies: could not read the previous briefs', { message: (err as any)?.message });
    }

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
      bodyCare: transits.bodyCare,
      selfBelief: transits.selfBelief,
      comms: transits.comms,
      clarity: transits.clarity,
      bright: transits.bright,
      standing: transits.standing,
      timeKnown: transits.timeKnown,
      voice: transits.voice,
      // The day's movements in the order they arrive, on the member's own clock:
      // the brief places its advice in those hours rather than somewhere in "today".
      arc: transits.arc,
      // The rooms of this member's own chart the day is passing through: what the
      // examples are anchored to, so the reading is this person's day and not a
      // description of the sky.
      passages: transits.passages,
      previousBriefs,
    });

    const writeBrief = async (extra: string) => {
      const llmRes = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: extra ? `${prompt}\n\n${extra}` : prompt,
      });
      return (typeof llmRes === 'string' ? llmRes : (llmRes as any)?.text || '').trim();
    };

    // ---- THE BRIEF, AND EVERY CORRECTION TO IT, IN ONE REWRITE ----------------
    //
    // The brief is cast once, then read back against every rule at the same
    // moment, and when anything at all is wrong with it, cast again carrying ALL
    // of those corrections in a single request: the wrong language, a forbidden
    // word, a clinical register, a line from the family's stock pool, a sentence
    // reporting on the heart, a general reflection for a closing, a brief that ran
    // past the ceiling, and a sentence shared with another reading for this same
    // morning.
    //
    // This used to be one rewrite per problem, each waiting for the one before it
    // to land: up to ten further calls for a single morning's brief, minutes of
    // waiting for the member, and a fresh chance with every pass of trading one
    // problem for another. Diagnosed together, they are handed over together, and
    // one rewrite carries the brief the whole way.
    //
    // The second pass stays, and runs only when the first left something on the
    // page: one rewrite is not always enough, because a draft cast to avoid
    // repeating another reading can bring the sentence about the heart back, and
    // one cast to shorten can bring back a line from the family's pool. Nothing is
    // filed that a rewrite did not genuinely improve on.
    const voiceAvoid = [...(lang === 'en' ? (transits.voice?.avoid || []) : []), ...ALL_STOCK_LINES[lang]];

    // The readings this one is held against besides the rules: the briefs already
    // filed for this same morning and language by other members, and this member's
    // own recent mornings. A same-chart brief from an earlier vintage is left out
    // on purpose — that is not another reading, it is this one, older. Failing to
    // read them costs the member nothing: the brief stands as written.
    let others: string[] = [];
    try {
      const day = await base44.asServiceRole.entities.DailyBrief.filter(
        { date: readingDate, lang },
        { sort: '-created_date', limit: 12 },
      );
      const list = Array.isArray(day) ? day : ((day as any)?.items || []);
      const mine = chartKey.split('|').slice(0, -1).join('|');
      others = list
        .filter((b: any) => b?.guidance && String(b.chart_key || '').split('|').slice(0, -1).join('|') !== mine)
        .map((b: any) => String(b.guidance))
        .slice(0, 8);
    } catch (err) {
      console.warn('dailies: could not read the morning\'s other briefs', { message: (err as any)?.message });
    }

    const echoesIn = (text: string) => {
      const hits = new Set<string>();
      for (const other of [...previousBriefs, ...others]) {
        for (const run of sharedRuns(text, other)) hits.add(run);
      }
      return [...hits].slice(0, 4);
    };

    // Everything the finished brief is read back for, read back in one pass — so a
    // brief with four problems is diagnosed in the same moment as one with none.
    const problemsOf = (text: string) => ({
      wrongLanguage: looksWrongLanguage(text, lang),
      banned: bannedWordsIn(text, lang),
      tone: toneWordsIn(text, lang),
      stock: stockLinesIn(text, lang, voiceAvoid),
      heart: heartStateIn(text, lang),
      maxim: closingMaximIn(text, lang),
      echoes: echoesIn(text),
      words: countWords(text),
    });

    // The rule-breaks counted: what a rewrite has to bring down to be worth
    // keeping over the draft it replaces. The echoes and the length are not
    // counted here — each is a condition in its own right below, because a rewrite
    // may hold one of them where it was without being the worse draft for it.
    const problemCount = (p: any) =>
      p.banned.length + p.tone.length + p.stock.length + p.heart.length + p.maxim.length;

    // A draft with nothing left to correct: right language, no forbidden word, no
    // clinical word, none of the family's lines, no sentence reporting on the
    // heart, no general reflection for a closing, no run of words shared with
    // another reading, and inside the ceiling.
    const isClean = (p: any) =>
      !p.wrongLanguage && problemCount(p) === 0 && !p.echoes.length && p.words <= MAX_WORDS;

    // Every correction that applies, in one request. The language leads, because
    // every check below it is read in the member's own language.
    //
    // Length is the one correction that comes in two forms, and they are not
    // interchangeable. Every other correction here asks for the whole brief to be
    // written again, and mixed with them the length has to be asked for in that
    // same voice — a brief running long is a rewrite at the right length, not a
    // note about length stapled to someone else's rewrite. The cut is the other
    // form, and it is the one that actually lands, but only when it is the whole
    // of the task: on its own it hands the draft back to be trimmed, while
    // alongside the corrections above it would contradict them, telling the writer
    // to cut the sentences it has just been told to write again. So the cut is
    // used when length is the only thing wrong, and never mixed in.
    const combinedRetry = (text: string, p: any) => {
      const fixes = [
        p.wrongLanguage ? LANGUAGE_RETRY[lang] : '',
        p.banned.length ? BANNED_RETRY[lang](p.banned) : '',
        p.tone.length ? TONE_RETRY[lang](p.tone) : '',
        p.heart.length ? HEART_STATE_RETRY[lang](p.heart) : '',
        p.maxim.length ? CLOSING_MAXIM_RETRY[lang](p.maxim) : '',
        p.echoes.length ? ECHO_RETRY[lang](p.echoes) : '',
        p.stock.length ? STOCK_RETRY[lang](p.stock) : '',
      ].filter(Boolean);
      if (p.words <= MAX_WORDS) return fixes.join('\n\n');
      if (!fixes.length) return LENGTH_CUT[lang](text, p.words);
      return [...fixes, LENGTH_RETRY[lang](p.words)].join('\n\n');
    };

    let guidance = await writeBrief('');
    let found = problemsOf(guidance);
    let rewrites = 0;

    // Two passes at most, and the second only when the first left something on the
    // page. A rewrite is kept only when it carries strictly fewer rule-breaks than
    // the draft it stands in for — or when the draft it replaces was in the wrong
    // language and this one is in the right one — while repeating no more of
    // another reading than that draft did and running no longer than it. So the
    // brief can only ever move towards this member's own morning, and a rewrite
    // that came back worse is dropped in favour of the text already in hand.
    for (let attempt = 0; attempt < 2 && !isClean(found); attempt++) {
      console.warn('dailies: casting the brief again with every correction at once', {
        lang,
        wrongLanguage: found.wrongLanguage,
        banned: found.banned,
        tone: found.tone,
        stock: found.stock,
        heart: found.heart,
        maxim: found.maxim,
        echoes: found.echoes,
        words: found.words,
        attempt: attempt + 1,
      });
      const own = await writeBrief(combinedRetry(guidance, found));
      const after = problemsOf(own);
      const improved =
        problemCount(after) < problemCount(found) ||
        (found.wrongLanguage && problemCount(after) <= problemCount(found));
      if (
        own.length >= 60 &&
        !after.wrongLanguage &&
        improved &&
        after.echoes.length <= found.echoes.length &&
        after.words <= Math.max(found.words, MAX_WORDS)
      ) {
        guidance = own;
        found = after;
        rewrites++;
      } else {
        break;
      }
    }

    // How long the brief came out, logged for every brief that is written: the
    // length is part of the promise, and a run of long briefs should be visible
    // rather than guessed at from the text.
    console.log('dailies: brief written', {
      lang,
      words: countWords(guidance),
      date: readingDate,
      // How many times the brief was cast again, and how many rule-breaks the
      // filed brief still carried: a run of two-rewrite briefs, or of briefs that
      // nothing could clean up, is visible here rather than guessed at.
      rewrites,
      problems: problemCount(found),
      timeKnown: transits.timeKnown,
      // Whether anything is doubling back over their own chart today, and which
      // points of it the day actually touches: the two things the brief is read
      // from, logged so a reading that looks general can be traced to its inputs.
      retrogrades: transits.retrogrades.length,
      contacts: transits.contacts.length,
      // Whether the brief was written against what the member already received:
      // zero here means the writer had no previous brief to avoid repeating.
      previousBriefs: previousBriefs.length,
      // The rooms of the member's own chart the day was handed over in, and
      // whether the finished brief still reported on the heart rather than showing
      // it: it should always be empty.
      rooms: transits.passages.map((p) => `${p.body} ${p.room}`),
      heartState: heartStateIn(guidance, lang),
      closingMaxim: closingMaximIn(guidance, lang),
      // Which of the extra notes the day asked the brief to carry, alongside the
      // length: together they are what the brief promised to contain.
      notes: [
        transits.bodyCare.active && 'body',
        transits.selfBelief.active && 'selfBelief',
        transits.comms.active && 'wordsDevices',
        transits.clarity.active && 'clarity',
        transits.bright.active && 'goodIdea',
        transits.standing.active && 'season',
      ].filter(Boolean),
      // The hours the brief was handed, in the order the day arrives: a reading
      // that drifts away from the day's own movements can be traced to them here.
      hours: transits.arc.map((a) => `${a.time} ${a.tone} ${a.body} ${a.aspect} natal ${a.target}`),
    });

    if (guidance.length < 60) {
      console.error('dailies: model returned an unusable brief', { length: guidance.length });
      return Response.json({ error: 'The brief could not be written just now. Please try again shortly.' }, { status: 500 });
    }

    // The brief is filed against the day it was written for. Failing to file it
    // costs the member nothing: the brief is written and is returned all the same,
    // and the next visit writes that day's brief again.
    try {
      await base44.asServiceRole.entities.DailyBrief.create({
        user_id: user.id,
        date: readingDate,
        lang,
        chart_key: chartKey,
        timezone: zone || 'UTC',
        guidance,
      });
    } catch (err) {
      console.warn('dailies: could not file the day\'s brief', { message: (err as any)?.message });
    }

    return Response.json({ guidance, date: readingDate, chart: readFor });
  } catch (error) {
    console.error('dailies error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}