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
//  - Vocabulary checked: the finished brief is read back for the words it must
//    never use, and cast once more when one slipped in.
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

    // The brief has to arrive in the member's own language. The prompt says so
    // first and last, but long English instructions can still pull a model back
    // into English, so the result is checked, and cast again once when it slipped.
    let guidance = await writeBrief('');
    if (looksWrongLanguage(guidance, lang)) {
      console.warn('dailies: brief came back in the wrong language, casting again', { lang, length: guidance.length });
      const second = await writeBrief(LANGUAGE_RETRY[lang]);
      if (second.length >= 60 && !looksWrongLanguage(second, lang)) guidance = second;
    }

    // The brief promises never to use the vocabulary of the thing it was read
    // from, and the instruction alone does not hold: "energy" is the word a
    // model reaches for on its own. The finished text is read back, and the
    // brief is cast once more when one of the forbidden words slipped in.
    const banned = bannedWordsIn(guidance, lang);
    if (banned.length) {
      console.warn('dailies: brief used forbidden vocabulary, casting again', { lang, banned });
      const second = await writeBrief(BANNED_RETRY[lang](banned));
      if (second.length >= 60 && !looksWrongLanguage(second, lang) && bannedWordsIn(second, lang).length === 0) {
        guidance = second;
      }
    }

    // The register it is written in: warm, plain, practical, down to earth, the
    // way a straight-talking friend with real experience puts it. The rules ask
    // for that and a draft still comes back now and then in the language of a
    // performance review, where nothing warm or usable survives. So the finished
    // brief is read back for those words and cast once more when one is on the
    // page — kept only if the second draft is clean of them, clean of the
    // forbidden vocabulary, in the member's own language and still a real brief.
    const clinical = toneWordsIn(guidance, lang);
    if (clinical.length) {
      console.warn('dailies: brief came back in a clinical register, casting again', { lang, clinical });
      const second = await writeBrief(TONE_RETRY[lang](clinical));
      if (
        second.length >= 60 &&
        !looksWrongLanguage(second, lang) &&
        bannedWordsIn(second, lang).length === 0 &&
        toneWordsIn(second, lang).length === 0
      ) {
        guidance = second;
      }
    }

    // The brief promises to sound like this member's own morning rather than the
    // app's house style, and that promise is the one members test first: they read
    // two briefs side by side and see the same sentences. The instruction holds
    // most of the time and not always, so the finished text is read back for the
    // lines this brief family falls into — this chart's own three among them — and
    // cast once more when one slipped in. Only a second draft with none of them
    // left, in the right language and clean of the forbidden vocabulary, is kept.
    // What the finished brief is read back for: this chart's own three lines,
    // which the writer was warned about, plus the whole family list it was not.
    // The warning stays per chart so the writer is not taught every line, while
    // the check covers all of them.
    const voiceAvoid = [...(lang === 'en' ? (transits.voice?.avoid || []) : []), ...ALL_STOCK_LINES[lang]];
    for (let attempt = 0; attempt < 2; attempt++) {
      const stock = stockLinesIn(guidance, lang, voiceAvoid);
      if (!stock.length) break;
      console.warn('dailies: brief fell into stock phrasing, casting again', { lang, stock, attempt: attempt + 1 });
      const second = await writeBrief(STOCK_RETRY[lang](stock));
      // A draft is kept only when it is genuinely cleaner than the one it
      // replaces: right language, none of the forbidden vocabulary, and fewer of
      // the family's lines than the draft it is standing in for. So the brief
      // moves towards this member's own words and never back towards the house
      // style, and a rewrite that came back worse is dropped.
      if (
        second.length >= 60 &&
        !looksWrongLanguage(second, lang) &&
        bannedWordsIn(second, lang).length === 0 &&
        stockLinesIn(second, lang, voiceAvoid).length < stock.length
      ) {
        guidance = second;
      }
    }

    // The brief promises to be read in under a minute: about 190 words. Every
    // note it has to carry — the day's good news, what to watch, the heart, the
    // body, the words, the reading of the situation — sits inside that same
    // budget, and a model that adds the notes up instead of fitting them in will
    // run long. So the finished brief is measured, and while it has grown past
    // what a phone screen should ask of a person in the morning it is cast again
    // — at most twice, and only for a result that is genuinely shorter, cleaner
    // and in the right language, so the shortest good brief is the one that is
    // filed and the member never waits for a worse one.
    for (let attempt = 0; attempt < 1 && countWords(guidance) > MAX_WORDS; attempt++) {
      const long = countWords(guidance);
      console.warn('dailies: brief ran long, casting a shorter one', { lang, words: long, attempt: attempt + 1 });
      const shorter = await writeBrief(LENGTH_RETRY[lang](long));
      // The shorter draft must not come back with more of the family's lines than
      // the draft it replaces — but it is not rejected for keeping one, because one
      // of them is how the day's own note is worded ("you can trust your own
      // judgment"), and holding a shorter brief out on that count would leave the
      // member reading the long one.
      if (
        shorter.length >= 60 &&
        countWords(shorter) < long &&
        !looksWrongLanguage(shorter, lang) &&
        bannedWordsIn(shorter, lang).length === 0 &&
        stockLinesIn(shorter, lang, voiceAvoid).length <= stockLinesIn(guidance, lang, voiceAvoid).length
      ) {
        guidance = shorter;
      }
    }

    // The last word on length — and the one that actually holds. The rewrites
    // above ask for a shorter brief to be written from scratch, and a writer that
    // has added its notes up rather than fitting them in can ignore all three of
    // them and hand back the same long text every time, which leaves the member
    // reading a page that takes two minutes instead of one. So when the brief is
    // still over the ceiling after those rewrites, it is not written again — it is
    // handed back to be cut. Editing the text in front of it is a different task
    // from writing a new one, and it is the one a long draft actually answers.
    // Nothing is cut but padding, no note may be dropped, and the cut draft is
    // kept only when it is genuinely shorter, in the member's own language, clean
    // of the forbidden vocabulary and no worse on the family's lines. It is asked
    // for twice at most: a single cut that overshoots the ceiling leaves the member
    // with the long read anyway, so the second is what lands it.
    for (let attempt = 0; attempt < 2 && countWords(guidance) > MAX_WORDS; attempt++) {
      const long = countWords(guidance);
      console.warn('dailies: brief still long after the rewrites, cutting it down', { lang, words: long, attempt: attempt + 1 });
      const cut = await writeBrief(LENGTH_CUT[lang](guidance, long));
      if (
        cut.length >= 60 &&
        countWords(cut) < long &&
        !looksWrongLanguage(cut, lang) &&
        bannedWordsIn(cut, lang).length === 0 &&
        stockLinesIn(cut, lang, voiceAvoid).length <= stockLinesIn(guidance, lang, voiceAvoid).length
      ) {
        guidance = cut;
      }
    }

    // The last word on the family's lines. Each rewrite above trades one check for
    // another — a shorter draft can pick up a line the long one had shed, and the
    // swap leaves the count where it was — so the finished brief is read back once
    // more, and one final draft is cast when any of those lines is still on the
    // page. Only a draft clean of every one of them, in the member's own language,
    // free of the forbidden vocabulary and no longer than the text it replaces is
    // kept; otherwise the brief already written stands.
    // The condition of their heart. No other check catches this one, because every
    // paraphrase is different words and the same emptiness: "your heart feels
    // steady and clear", "there is nothing to settle in the heart today". It is the
    // sentence members quote back and the reason two readings written for charts
    // thirty years apart felt like one — so it is caught by its SHAPE rather than
    // by a list of wordings, and the brief is cast again whenever the heart has
    // been reported on instead of shown.
    for (let attempt = 0; attempt < 2; attempt++) {
      const stated = heartStateIn(guidance, lang);
      if (!stated.length) break;
      console.warn('dailies: brief reported on the heart instead of showing it, casting again', { lang, stated, attempt: attempt + 1 });
      const own = await writeBrief(HEART_STATE_RETRY[lang](stated));
      if (
        own.length >= 60 &&
        !looksWrongLanguage(own, lang) &&
        bannedWordsIn(own, lang).length === 0 &&
        heartStateIn(own, lang).length === 0 &&
        countWords(own) <= Math.max(countWords(guidance), MAX_WORDS)
      ) {
        guidance = own;
      } else {
        break;
      }
    }

    // The last sentence, and the other place the maxim comes back in. The closing
    // paragraph may carry the heart, but the brief is supposed to end on something
    // the member will actually do — the message, the hour, the room — and a writer
    // left to itself ends on the abstract version of the same reading instead: "the
    // foundation your balance rests on", "the best way to care for what exists
    // between you is honesty in the small everyday details". That is the padding a
    // member hears as generic, and it fits every chart on every day. Only the final
    // sentence is read, and only through this short list, so an abstract word used
    // where it belongs earlier in the brief costs nothing.
    const maxim = closingMaximIn(guidance, lang);
    if (maxim.length) {
      console.warn('dailies: brief ended on a general reflection, casting again', { lang, maxim });
      const own = await writeBrief(CLOSING_MAXIM_RETRY[lang](maxim));
      if (
        own.length >= 60 &&
        !looksWrongLanguage(own, lang) &&
        bannedWordsIn(own, lang).length === 0 &&
        heartStateIn(own, lang).length === 0 &&
        closingMaximIn(own, lang).length === 0 &&
        countWords(own) <= Math.max(countWords(guidance), MAX_WORDS)
      ) {
        guidance = own;
      }
    }

    const stillStock = stockLinesIn(guidance, lang, voiceAvoid);
    if (stillStock.length) {
      console.warn('dailies: a family line survived the rewrites, casting a final brief', { lang, stock: stillStock });
      const final = await writeBrief(STOCK_RETRY[lang](stillStock));
      if (
        final.length >= 60 &&
        !looksWrongLanguage(final, lang) &&
        bannedWordsIn(final, lang).length === 0 &&
        stockLinesIn(final, lang, voiceAvoid).length === 0 &&
        countWords(final) <= Math.max(countWords(guidance), MAX_WORDS)
      ) {
        guidance = final;
      }
    }

    // The last thing a member notices, and the one no rule above can catch: two
    // readings for the same morning that share a sentence. The notes and the
    // moments are drawn per chart and per day, so this is the final read-back —
    // the finished brief is held against the readings already filed for this same
    // day and language by other members, and against this member's own recent
    // mornings, and written once more when it turns out to repeat a real run of
    // words from any of them. A same-chart brief from an earlier vintage is left
    // out on purpose: that is not another reading, it is this one, older.
    // Failing to read them costs the member nothing — the brief stands as written.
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
      const found = new Set<string>();
      for (const other of [...previousBriefs, ...others]) {
        for (const run of sharedRuns(text, other)) found.add(run);
      }
      return [...found].slice(0, 4);
    };

    // Asked for twice at most: a draft that comes back with the same sentence in
    // it is not worth keeping, and one clean draft is what the member is owed. A
    // draft is kept only when it genuinely carries fewer of those runs than the
    // text it stands in for, so the brief can only ever move away from the other
    // readings, never towards them.
    for (let attempt = 0; attempt < 2; attempt++) {
      const echoes = echoesIn(guidance);
      if (!echoes.length) break;
      console.warn('dailies: brief repeated another reading for this morning, casting again', { lang, echoes, attempt: attempt + 1 });
      const own = await writeBrief(ECHO_RETRY[lang](echoes));
      if (
        own.length >= 60 &&
        !looksWrongLanguage(own, lang) &&
        bannedWordsIn(own, lang).length === 0 &&
        stockLinesIn(own, lang, voiceAvoid).length <= stockLinesIn(guidance, lang, voiceAvoid).length &&
        countWords(own) <= Math.max(countWords(guidance), MAX_WORDS) &&
        echoesIn(own).length < echoes.length
      ) {
        guidance = own;
      } else {
        break;
      }
    }

    // THE LAST READ-BACK — EVERY CHECK AT ONCE. Each rewrite above trades one
    // check for another: a draft cast to avoid repeating another reading can bring
    // back the sentence about the heart, and a draft cast to shorten the brief can
    // bring back a line from the family's pool. One reading went out that way, with
    // the heart reported on the page after that very check had already been run and
    // passed — and that is the sentence members quote back. So the finished brief is
    // read back once more against every check together, and cast again while any of
    // them is still on the page: the rewrite is handed every problem at once rather
    // than one at a time, and a draft is kept when it carries strictly fewer of them
    // than the text it replaces, in the member's own language, no longer than what
    // it stands in for, and no more repetitive of another reading than that text was.
    const problemsIn = (text: string) =>
      bannedWordsIn(text, lang).length
      + toneWordsIn(text, lang).length
      + stockLinesIn(text, lang, voiceAvoid).length
      + heartStateIn(text, lang).length
      + closingMaximIn(text, lang).length;

    for (let attempt = 0; attempt < 2; attempt++) {
      const banned = bannedWordsIn(guidance, lang);
      const tone = toneWordsIn(guidance, lang);
      const stock = stockLinesIn(guidance, lang, voiceAvoid);
      const heart = heartStateIn(guidance, lang);
      const maxim = closingMaximIn(guidance, lang);
      if (!banned.length && !tone.length && !stock.length && !heart.length && !maxim.length) break;
      console.warn('dailies: the finished brief still carries something it must not — casting once more with every check at once', {
        lang, banned, tone, stock, heart, maxim, words: countWords(guidance), attempt: attempt + 1,
      });
      const instruction = [
        banned.length ? BANNED_RETRY[lang](banned) : '',
        tone.length ? TONE_RETRY[lang](tone) : '',
        heart.length ? HEART_STATE_RETRY[lang](heart) : '',
        maxim.length ? CLOSING_MAXIM_RETRY[lang](maxim) : '',
        stock.length ? STOCK_RETRY[lang](stock) : '',
      ].filter(Boolean).join('\n\n');
      const own = await writeBrief(instruction);
      if (
        own.length >= 60 &&
        !looksWrongLanguage(own, lang) &&
        problemsIn(own) < problemsIn(guidance) &&
        echoesIn(own).length <= echoesIn(guidance).length &&
        countWords(own) <= Math.max(countWords(guidance), MAX_WORDS)
      ) {
        guidance = own;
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