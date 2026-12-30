import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { DateTime } from 'npm:luxon@3.5.0';
import { computeNatal, computeDailyTransits } from '../../shared/dailyTransits.ts';
import { hasFullAccess } from '../../shared/entitlement.ts';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { buildDailyPrompt, LANGUAGE_RETRY, BANNED_RETRY, TONE_RETRY, STOCK_RETRY, ECHO_RETRY, LENGTH_RETRY, LENGTH_CUT, MAX_WORDS, countWords, looksWrongLanguage, bannedWordsIn, toneWordsIn, stockLinesIn, sharedRuns, runsInInstructions, heartStateIn, HEART_STATE_RETRY, closingMaximIn, CLOSING_MAXIM_RETRY, moneyNoteMissing, MONEY_RETRY, careerCloseMissing, CAREER_CLOSE_RETRY, returnHourMissing, RETURN_RETRY, unnamedMoonPoints, MOON_CONTACT_RETRY, lunarReturnUnnamed, ALL_STOCK_LINES } from './prompt.ts';

// Dailies — the daily practical brief.
//
// Reads the member's natal chart, watches today's passage of the Sun, the Moon,
// Mercury, Venus, Mars and asteroid 27719 Fast over that chart (including which
// of them are doubling back), translates the picture into practical notes, and
// writes about 190 words of real-life guidance with no astrology in it.
//
// Protections:
//  - Rate limited: 20 requests/hour per IP (shared limiter).
//  - Open to visitors: a caller with no account reads the day's brief on the
//    same terms as a member — one brief for their own day, filed against their
//    browser and read back for the rest of that day. No sign-up wall.
//  - One brief a day without a subscription: an active subscription or the
//    one-time trial opens the brief as it always has, while a member with neither
//    still reads one a day — the one they asked for first that day — and a second
//    in another language is refused before any chart work or credit is spent. The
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

// A visitor with no account reads the day's brief exactly as a member does: one
// brief for their own day, filed against their own browser, read back for the
// rest of that day without another cast. There is no sign-up wall on this
// screen — Dailies is part of what anyone may open the app for. What still
// bounds it is the address's daily ceiling below, so a script cannot take
// briefs without end.

// The three belong to the person, not to the address they came from: a carrier,
// an office or public wi-fi puts dozens of strangers behind one address. The
// count follows the browser, and the address keeps a daily ceiling of its own so
// a script cannot take unlimited briefs. Every brief is a paid model call, and a
// script invents a new browser key as easily as it breathes, so the address is
// the only thing it cannot mint: twelve a day from one connection, and a repeat
// read of the same day costs nothing against it.
const GUEST_IP_DAILY_CEILING = 12;

// A visitor's briefs are counted together without keeping anything about them:
// the seed is hashed and only the hash is stored.
async function hashKey(seed: string): Promise<string> {
  const bytes = new TextEncoder().encode(seed);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// The vintage of the briefs this reader writes. Bumping it retires the briefs
// filed under an older wording, so a correction reaches the members who already
// read that day's brief instead of them reading yesterday's version of it until
// their midnight turns the page.
const BRIEF_VINTAGE = 'v41';

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ errorCode: 'rate_limited', error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    let user = null;
    try { user = await base44.auth.me(); } catch {}

    const body = await req.json().catch(() => ({}));

    // Who is asking. A member is identified by their session. A visitor with no
    // account is metered by the browser that asked, so their brief is filed and
    // read back for the day like anyone else's. A caller that says nothing at all
    // about itself is refused, so this endpoint cannot be used as a free model.
    const visitorKey =
      typeof body?.visitor_key === 'string' && /^[a-z0-9]{8,64}$/i.test(body.visitor_key.trim())
        ? body.visitor_key.trim()
        : '';
    const deviceKey =
      typeof body?.device_key === 'string' && /^[a-z0-9]{8,64}$/i.test(body.device_key.trim())
        ? body.device_key.trim()
        : '';
    let guest: { key: string; ipKey: string } | null = null;
    if (!user?.id) {
      // The browser first, and only then the device. The device fingerprint is
      // built from the phone's family, system, screen, language and time zone,
      // so every phone of the same model in the same country produced the same
      // key — and the first three of them spent the three free briefs for all
      // the others, who were then refused a brief they had never read. The
      // browser's own random key is unique to the browser, so each visitor gets
      // their own three.
      const guestKey = visitorKey
        ? await hashKey(`guest-browser:${visitorKey}`)
        : deviceKey
          ? await hashKey(`guest-device:${deviceKey}`)
          : '';
      if (!guestKey) {
        return Response.json({ errorCode: 'sign_in_required', error: 'Sign in to receive your daily brief.' }, { status: 401 });
      }
      guest = { key: guestKey, ipKey: await hashKey(`guest-ip:${getClientIP(req)}`) };
    }

    // Subscribed, or inside the one-time free week. A member with neither still
    // reads one brief a day — see below — so access is read, not enforced, here.
    const fullAccess = user?.id ? await hasFullAccess(base44, user) : false;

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
      (user?.display_name || '').trim() ||
      (user?.full_name || '').trim();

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
    // A visitor's brief is filed against their own browser and their own day, so
    // opening the app again the same day reads it back without spending another
    // of the three: only a new day costs one.
    // The three reads the brief is built from are independent of one another, so
    // they go out together rather than one after the other: waiting for each in
    // turn spent four round trips before the writer was asked at all, on a brief
    // the member is already sitting and waiting for.
    const nothing = { items: [] as any[] };
    const filedRead = guest
      ? base44.asServiceRole.entities.GuestDaily.filter({
          key: guest.key,
          date: readingDate,
          lang,
          chart_key: chartKey,
        })
      : base44.asServiceRole.entities.DailyBrief.filter({
          user_id: user.id,
          date: readingDate,
          lang,
          chart_key: chartKey,
        });
    // Days before today, oldest of the two kept: the query excludes today's own
    // briefs rather than fetching the newest rows and sorting them out here, or a
    // member who has read a couple of charts in the same day would push yesterday
    // out of the page and be sent yesterday's wording again.
    const recentRead = (
      guest
        ? base44.asServiceRole.entities.GuestDaily.filter(
            { key: guest.key, lang, date: { $lt: readingDate } },
            { sort: '-date', limit: 2 },
          )
        : user?.id
          ? base44.asServiceRole.entities.DailyBrief.filter(
              { user_id: user.id, lang, date: { $lt: readingDate } },
              { sort: '-date', limit: 2 },
            )
          : Promise.resolve(nothing)
    ).catch((err) => {
      console.warn('dailies: could not read the previous briefs', { message: (err as any)?.message });
      return nothing;
    });
    // The briefs already filed for this same morning and language by other
    // members, which this one is held against. A same-chart brief from an earlier
    // vintage is left out below on purpose — that is not another reading, it is
    // this one, older.
    const morningRead = base44.asServiceRole.entities.DailyBrief.filter(
      { date: readingDate, lang },
      { sort: '-created_date', limit: 12 },
    ).catch((err) => {
      console.warn('dailies: could not read the morning\'s other briefs', { message: (err as any)?.message });
      return nothing;
    });

    const filed = await filedRead;
    if (filed?.length) {
      return Response.json({ guidance: filed[0].guidance, date: readingDate, chart: readFor });
    }

    // A visitor's brief is open like a member's: what bounds it is the address,
    // not the person. Counted from the records themselves rather than from an
    // aggregate, which can lag a write that has just landed. Only a script
    // asking for brief after brief from one connection meets this ceiling;
    // someone opening the app and reading their day never does.
    if (guest) {
      const dayAgo = new Date(Date.now() - 864e5).toISOString();
      const fromAddress = await base44.asServiceRole.entities.GuestDaily.filter(
        { ip_key: guest.ipKey, created_date: { $gte: dayAgo } },
        { limit: GUEST_IP_DAILY_CEILING + 2 },
      );
      const ipUsed = fromAddress?.items?.length ?? 0;
      if (ipUsed > GUEST_IP_DAILY_CEILING) {
        return Response.json(
          { errorCode: 'rate_limited', error: 'Too many requests. Please try again later.' },
          { status: 429 },
        );
      }
    }

    // One brief a day, until they subscribe. The one written for this member's
    // own day is theirs for the rest of it, but asking for another — in the other
    // language, or after correcting the details — is where a subscription is what
    // opens a second reading, because for this member one day holds one brief.
    if (!fullAccess && !guest) {
      const filedToday = await base44.asServiceRole.entities.DailyBrief.filter({
        user_id: user.id,
        date: readingDate,
      });
      const list = Array.isArray(filedToday) ? filedToday : ((filedToday as any)?.items || []);
      if (list.length) {
        return Response.json(
          { errorCode: 'subscription_required', error: 'Subscription required' },
          { status: 403 },
        );
      }
    }

    const transits = computeDailyTransits(natal, localNow);

    // What this member was sent on their last day or two. A brief that says the
    // same thing in the same words two mornings running is the thing members
    // actually notice, and it is the thing they mean when they say the brief is
    // generic — so the writer is shown what it already sent and asked to write
    // today from today's notes instead. Failing to read them costs nothing: the
    // brief is written without them. Already on its way since before the day was
    // filed, so it is awaited here rather than asked for again.
    const recent = await recentRead;
    const recentList = Array.isArray(recent) ? recent : ((recent as any)?.items || []);
    const previousBriefs: string[] = recentList
      .filter((b: any) => b?.guidance)
      .slice(0, 2)
      .map((b: any) => String(b.guidance));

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
      // The day's work and income: the real aspects measured to the natal Venus
      // and to the cusp of the natal second house. Inactive when nothing is
      // measured against either, and the brief then says nothing about money.
      money: transits.money,
      loveOutlook: transits.loveOutlook,
      careerOutlook: transits.careerOutlook,
      timeKnown: transits.timeKnown,
      voice: transits.voice,
      // The day's movements in the order they arrive, on the member's own clock:
      // the brief places its advice in those hours rather than somewhere in "today".
      arc: transits.arc,
      // The rooms of this member's own chart the day is passing through: what the
      // examples are anchored to, so the reading is this person's day and not a
      // description of the sky.
      passages: transits.passages,
      // The Moon's own day, handed over whole: the room of their chart it is
      // crossing and every point of that chart it meets today. It is the only
      // part of the sky that is new every morning, and the brief is asked to
      // explain it rather than mention it.
      moonToday: transits.moonToday,
      previousBriefs,
    });

    // The wording the writer was itself told to use. Held once, because it is
    // what keeps the house style from being read back as a copied sentence.
    const instructedRuns = runsInInstructions(prompt);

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
    // There is one rewrite, and it runs only when the first cast left something on
    // the page that a rewrite can actually fix. Nothing is filed that a rewrite did
    // not genuinely improve on. A second pass used to run on top of this one, and
    // the measurement below is what retired it.
    const voiceAvoid = [...(lang === 'en' ? (transits.voice?.avoid || []) : []), ...ALL_STOCK_LINES[lang]];

    // The readings this one is held against besides the rules: the briefs already
    // filed for this same morning and language by other members, and this member's
    // own recent mornings. A same-chart brief from an earlier vintage is left out
    // on purpose — that is not another reading, it is this one, older. Failing to
    // read them costs the member nothing: the brief stands as written.
    const day = await morningRead;
    const dayList = Array.isArray(day) ? day : ((day as any)?.items || []);
    const mine = chartKey.split('|').slice(0, -1).join('|');
    const others: string[] = dayList
      .filter((b: any) => b?.guidance && String(b.chart_key || '').split('|').slice(0, -1).join('|') !== mine)
      .map((b: any) => String(b.guidance))
      .slice(0, 8);

    const echoesIn = (text: string) => {
      const hits = new Set<string>();
      for (const other of [...previousBriefs, ...others]) {
        for (const run of sharedRuns(text, other)) {
          // A run the brief was told to write is the house style, not a copy.
          if (!instructedRuns.has(run)) hits.add(run);
        }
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
      // The day's work-and-income note, when the sky asked for one: whether a sentence
      // of this brief actually names what they are paid and what to do about it. Read
      // back from the page rather than taken on trust, because a note that was handed
      // to the writer and never written is invisible to everyone but the member.
      money: transits.money.active && moneyNoteMissing(text, lang),
      // The day's second closing message, when the sky opens something in the work
      // or the money ahead: whether the brief's last paragraph actually carries it.
      // Read back from the page rather than taken on trust, for the same reason.
      career: transits.careerOutlook.active && careerCloseMissing(text, lang),
      // The one morning a month the Moon is back on its own birth degree: whether
      // the brief actually names the hour it turns, rather than saying a cycle is
      // turning and leaving them nothing to hold on to.
      // The return: the hour it turns AND the name it goes by. A paragraph that
      // describes a cycle turning without ever calling it the Lunar Return is the
      // paragraph the member cannot look up again, so both are read off the page.
      moonReturn:
        !!transits.moonToday?.lunarReturn &&
        (returnHourMissing(text, transits.moonToday.lunarReturn.at) || lunarReturnUnnamed(text, lang)),
      // The Moon's own paragraph: whether the brief actually names the parts of
      // their chart the Moon is touching today. Read back off the page rather
      // than taken on trust, because a paragraph that explains the day without
      // ever naming what the Moon is touching is the exact fault this guards —
      // and it reads perfectly well, which is why the words have to be checked.
      // The two tightest contacts are the floor; the prompt asks for every one.
      // Every personal planet has to be named, not merely the ones in orb: the
      // brief goes round the Sun, the Moon, Mercury, Venus and Mars, and one left
      // out is one the member asked for and did not get.
      moon: unnamedMoonPoints(
        text,
        (transits.moonToday?.personals || []).length
          ? transits.moonToday.personals.map((p: any) => p.planet)
          : (transits.moonToday?.aspects || []).map((a: any) => a.target),
      ),
      echoes: echoesIn(text),
      words: countWords(text),
    });

    // The rule-breaks counted: what a rewrite has to bring down to be worth
    // keeping over the draft it replaces. The echoes and the length are not
    // counted here — each is a condition in its own right below, because a rewrite
    // may hold one of them where it was without being the worse draft for it.
    const problemCount = (p: any) =>
      p.banned.length + p.tone.length + p.stock.length + p.heart.length + p.maxim.length + (p.money ? 1 : 0) + (p.career ? 1 : 0) + (p.moonReturn ? 1 : 0) + (p.moon.length ? 1 : 0);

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
        p.money ? MONEY_RETRY[lang] : '',
        p.career ? CAREER_CLOSE_RETRY[lang] : '',
        p.moonReturn ? RETURN_RETRY[lang] : '',
        p.moon.length ? MOON_CONTACT_RETRY[lang](p.moon) : '',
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

    // Whether a rewrite has anything to work with. A brief whose only fault is an
    // echo has nothing: the wording it shares is the scene the day's own
    // instructions hand every writer, so a rewrite asked for it comes back with
    // the same phrase and a whole generation is spent arriving where it started.
    // Measured on every brief cast, that was one guaranteed extra model call for
    // nothing — seconds of a member's wait, thrown away. An echo alongside a real
    // fault is still corrected, because the pass is being made anyway.
    const worthRewriting = (p: any) =>
      problemCount(p) > 0 || p.wrongLanguage || p.words > MAX_WORDS;

    // One rewrite, and only when there is something to correct. It is kept when it
    // genuinely improves on the draft in front of
    // it and worsens nothing: strictly fewer rule-breaks, or strictly fewer words
    // shared with another reading for this same morning, or — when the draft was
    // in the wrong language — the right language at no extra cost, or — when the
    // draft ran past the ceiling — genuinely shorter, and then the length alone
    // decides, because a brief well past its promised length cannot be served and
    // the pass after this one is still there for the words it carries instead. It
    // may repeat more of another reading than the draft did only in that last case,
    // where the draft had already broken the promise the member can count. So the
    // brief can only ever move towards this member's own morning, and a rewrite
    // that came back worse is dropped in favour of the text already in hand.
    // One rewrite, not two.
    //
    // The second pass was measured on the briefs actually cast, and it did not
    // once produce a draft worth keeping: three mornings in a row the second
    // rewrite came back with more faults than the draft it stood in for and was
    // thrown away, after the member had waited through a whole extra generation of
    // four hundred words for it. The first pass does the work — it was kept
    // whenever there was something to correct — so the second is spent on nothing
    // but the wait. A brief still carrying a fault after its one rewrite ships as
    // it is, which is what happened anyway, only seconds sooner.
    for (let attempt = 0; attempt < 1 && !isClean(found) && worthRewriting(found); attempt++) {
      console.warn('dailies: casting the brief again with every correction at once', {
        lang,
        wrongLanguage: found.wrongLanguage,
        banned: found.banned,
        tone: found.tone,
        stock: found.stock,
        heart: found.heart,
        maxim: found.maxim,
        // Whether the day's money sentence was on the page, so a brief that carried the
        // real aspect and not the sentence can be traced to the pass that was asked for
        // it — and to the rewrite that was dropped instead of guessed at.
        money: found.money,
        career: found.career,
        echoes: found.echoes,
        words: found.words,
        attempt: attempt + 1,
      });
      const own = await writeBrief(combinedRetry(guidance, found));
      const after = problemsOf(own);
      // What counts as better. Four ways of being a genuine improvement, and each
      // one requires that nothing else got worse with it:
      //
      //  - strictly fewer rule-breaks than the draft it stands in for;
      //  - strictly fewer words shared with another reading for this same morning.
      //    This one was missing from the combined pass, and its absence was doing
      //    real damage: the earlier design had a check of its own whose whole
      //    condition was "fewer shared runs than before", and once the corrections
      //    were diagnosed together that criterion was left out, so a rewrite whose
      //    only fault was a repeated phrase — the one thing a member notices when
      //    they hold two readings side by side — could never be accepted, and the
      //    echo stayed on the page while a rewrite that had already removed it was
      //    thrown away;
      //  - the same rule-breaks, when the draft it replaces was in the wrong
      //    language, because a draft in the wrong language is not a draft at all;
      //  - the same rule-breaks and genuinely shorter, when the draft ran past the
      //    ceiling. Length is not counted among the rule-breaks, so a rewrite that
      //    brought an overlong draft back to the length the brief promises, and
      //    nothing else with it, used to be rejected for not being strictly
      //    cleaner — and the overlong draft stood in its place, with the second
      //    pass never reached. The length is part of the promise the brief makes,
      //    so returning to it is an improvement in its own right.
      // The faults the app cannot ship at any length: the vocabulary that gives away
      // where the reading came from, a sentence reporting on the heart, and — when the
      // sky asked for it — a missing work-and-income note. Every other fault — a
      // clinical word, a line from the house style, a closing reflection, a repeated
      // phrase — is a style fault, and the ceiling may be traded against those; never
      // against these.
      const hardProblems = (p: any) => p.banned.length + p.heart.length + (p.money ? 1 : 0) + (p.career ? 1 : 0) + (p.moon.length ? 1 : 0);
      const noWorseOnRules = problemCount(after) <= problemCount(found);
      const fewerEchoes = after.echoes.length < found.echoes.length;
      const overlong = found.words > MAX_WORDS;
      const shorter = after.words < found.words;
      // The ceiling is the one promise the member can measure for themselves, so
      // when the draft has broken it, the length decides: a shorter rewrite in the
      // right language is kept even when it carries more rule-breaks than the draft
      // did. A brief that has run a hundred words past its length is not a brief
      // that can be served at all, while the rule-breaks it carries instead are the
      // words the pass after this one exists to correct — and that pass now runs on
      // a brief the right length rather than on one nothing can rescue.
      // The hard faults are gated for every route into the brief, below, and not only
      // for this one: no improvement is ever bought by bringing the vocabulary back,
      // reporting on the heart, or dropping the day's money note.
      const shorterAndLegal = overlong && shorter && !after.wrongLanguage;
      const improved =
        shorterAndLegal ||
        problemCount(after) < problemCount(found) ||
        (fewerEchoes && noWorseOnRules) ||
        (found.wrongLanguage && noWorseOnRules) ||
        (overlong && shorter && noWorseOnRules);
      if (
        own.length >= 60 &&
        !after.wrongLanguage &&
        // However much better it is on everything else, a rewrite that brings a hard
        // fault with it is never taken: the forbidden vocabulary, a sentence reporting
        // on the heart, and the day's money note are the three the member cannot be
        // asked to do without. Every other fault is style, and style is where the
        // ceiling, the echoes and the register are traded against each other.
        hardProblems(after) <= hardProblems(found) &&
        improved &&
        // The echoes and the length may rise only in the one case where the draft
        // had already broken the promise the member can count: an overlong draft
        // is brought back inside the ceiling, and a repeated phrase is carried
        // into the next pass — which is exactly what the second pass is for —
        // rather than the long draft being kept whole.
        (after.echoes.length <= found.echoes.length || (overlong && shorter)) &&
        after.words <= Math.max(found.words, MAX_WORDS)
      ) {
        guidance = own;
        found = after;
        rewrites++;
      } else {
        // The rewrite was not kept, and the draft already in hand stands. The two
        // are logged side by side, so a brief that reached the member long, or
        // carrying a word it should never have used, can be traced to the rewrite
        // that was dropped instead of guessed at.
        console.warn('dailies: the rewrite was dropped, the draft stands', {
          words: { draft: found.words, rewrite: after.words },
          problems: { draft: problemCount(found), rewrite: problemCount(after) },
          echoes: { draft: found.echoes.length, rewrite: after.echoes.length },
          money: { draft: found.money, rewrite: after.money },
          wrongLanguage: after.wrongLanguage,
        });
        // The draft stands, and the brief ships as it is. A rewrite that came back
        // worse — carrying the forbidden vocabulary, spending the day's money note,
        // or longer than the draft it stands in for — is dropped in favour of the
        // text already in hand, which is what the member reads either way.
        continue;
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
      // The real aspects the money sentence was read from — the body, the target
      // and the measured orb — so a work-and-income line on the page can be traced
      // to the exact separation behind it. Empty here means the brief carried no
      // money at all.
      money: transits.money.contacts.map((c) => `${c.body} ${c.aspect} ${c.target} ${c.orb}°`),
      // Whether that money sentence reached the page: the note is written from real
      // aspects, and this is where a brief that carried the aspect but not the sentence
      // is visible rather than guessed at. "no contact today" means the day asked for
      // no money note at all and the brief was right to say nothing about it.
      moneyNote: transits.money.active ? (moneyNoteMissing(guidance, lang) ? 'missing' : 'on the page') : 'no contact today',
      // Whether the brief's second closing message reached the page, and the real
      // easy aspects the two closings were read from. "no opening today" means the
      // sky opened nothing of the kind and the brief was right to say nothing of it.
      careerClose: transits.careerOutlook.active ? (careerCloseMissing(guidance, lang) ? 'missing' : 'on the page') : 'no opening today',
      // The one morning a month the Moon comes back to its own birth degree: whether
      // the hour it turns reached the page.
      moonReturn: transits.moonToday?.lunarReturn
        ? (returnHourMissing(guidance, transits.moonToday.lunarReturn.at) ? 'missing' : 'on the page')
        : 'not today',
      loveOutlook: transits.loveOutlook.contacts.map((c) => `${c.body} ${c.aspect} natal ${c.target} ${c.orb}°`),
      careerOutlook: transits.careerOutlook.contacts.map((c) => `${c.body} ${c.aspect} natal ${c.target} ${c.orb}°`),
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
      if (guest) {
        // The visitor's brief is kept as the record of one of their three, and as
        // the brief they read back when they return to the same day.
        await base44.asServiceRole.entities.GuestDaily.create({
          key: guest.key,
          ip_key: guest.ipKey,
          date: readingDate,
          lang,
          chart_key: chartKey,
          guidance,
        });
      } else {
        await base44.asServiceRole.entities.DailyBrief.create({
          user_id: user.id,
          date: readingDate,
          lang,
          chart_key: chartKey,
          timezone: zone || 'UTC',
          guidance,
        });
      }
    } catch (err) {
      console.warn('dailies: could not file the day\'s brief', { message: (err as any)?.message });
    }

    return Response.json({ guidance, date: readingDate, chart: readFor });
  } catch (error) {
    console.error('dailies error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}