// Runs the deception engine. The marker lists, the severity weights and the
// scoring live only in base44/shared/deception and are bundled into this
// function — never into the browser. The app sends text, this answers with the
// finished result.
// engine build: blame-naming (65) + sacrifice ledger (83)
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { analyzeText } from "../../shared/deception/engine.js";
import { applyMoves } from "../../shared/deception/moves.js";
import { scoreAnalysis } from "../../shared/deception/score.js";
import { detectScam } from "../../shared/deception/scam.js";
import { getClientIP } from "../../shared/rateLimit.ts";
import { hasFullAccess } from "../../shared/entitlement.ts";
import { OPEN_FREE_LIMIT, openWindowActive } from "../../shared/openWindow.ts";

const LANGS = new Set(["en", "it", "es"]);
const MAX_CHARS = 20000;

// A visitor with no account gets three analyses in total: the free look at what
// the app does. Signing in starts the app's own 7-day trial, and a membership
// lifts the cap entirely. Each use is kept as its own record so the count
// survives a restart — and it never resets. Three means three.
const GUEST_FREE_LIMIT = 3;

// The three free analyses belong to the person, not to the address they came
// from. A mobile carrier, an office or a public wi-fi puts dozens of strangers
// behind one address, and counting per address meant the first people on that
// network spent everyone else's free look: the rest were refused before they
// could try. So the count follows the browser that asked, and the address keeps
// a daily ceiling of its own so a script cannot take unlimited free analyses.
// A browser key is free to invent; the connection is not, so the address is what
// bounds a script that mints a new key for every request.
const GUEST_IP_DAILY_CEILING = 40;

// A visitor's uses are counted together without keeping anything about them:
// the seed is hashed and only the hash is stored.
async function hashKey(seed: string): Promise<string> {
  const bytes = new TextEncoder().encode(seed);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

// While the owner's doors are open the meter is lifted to the window's
// allowance, so people can actually explore. Read per call rather than at
// import, so the meter is back to three the moment the window closes.
const guestFreeLimit = () => (openWindowActive() ? OPEN_FREE_LIMIT : GUEST_FREE_LIMIT);
const memberFreeLimit = () => (openWindowActive() ? OPEN_FREE_LIMIT : MEMBER_FREE_LIMIT);

const limitAnswer = () =>
  Response.json(
    { error: `You have used your ${guestFreeLimit()} free analyses.`, code: "guest_limit" },
    { status: 429 }
  );

// A member who is signed in but not paying is metered to the same three free
// readings a visitor gets, counted in the same ledger — keyed by their account
// instead of their device, so the three follow the person rather than the phone
// and cannot be renewed by reinstalling. Signing in must never cost someone the
// three, which is what a flat refusal did: the person who had made an account
// got less than a stranger.
const MEMBER_FREE_LIMIT = 3;

const memberLimitAnswer = () =>
  Response.json(
    { error: `You have used your ${memberFreeLimit()} free readings.`, code: "free_limit" },
    { status: 429 }
  );

async function memberUsage(base44, user) {
  const key = await hashKey(`free-member:${user.id}`);
  // Read, not counted: the aggregate can lag a write that has just landed, and a
  // member firing several analyses at once was getting more than three through
  // that gap.
  const page = await base44.asServiceRole.entities.GuestUsage.filter({ key }, { limit: 10 });
  const used = page?.items?.length ?? 0;
  return {
    key,
    ipKey: "",
    used,
    ipUsed: 0,
    remaining: Math.max(0, memberFreeLimit() - used),
    member: true,
  };
}

async function guestUsage(base44, req: Request, visitorKey: string) {
  const ipKey = await hashKey(`guest-ip:${getClientIP(req)}`);
  // The browser is the person, and this is the fix for the fault that made
  // visitors see "you have used your three free analyses" without ever having
  // run one. It used to be counted on the device fingerprint, and that
  // fingerprint is built from the phone's family, system, screen, language and
  // time zone — so every iPhone of the same model in the same country produced
  // the SAME key, and the first three of them spent the allowance for all the
  // others. The browser's own random key is unique to the browser, so every
  // visitor gets their own three. A page that sends nothing at all is metered
  // by its address, as before.
  const key = visitorKey ? await hashKey(`guest-browser:${visitorKey}`) : ipKey;
  // The records themselves are read rather than a filtered count: the count is
  // served from an aggregate that can lag a write that has just landed, and a
  // visitor firing several analyses at once was getting more than three free
  // ones through that gap.
  const page = await base44.asServiceRole.entities.GuestUsage.filter({ key }, { limit: 10 });
  const used = page?.items?.length ?? 0;
  // How many free analyses this connection has taken in the last day, whoever
  // was behind it.
  const dayAgo = new Date(Date.now() - 864e5).toISOString();
  const fromAddress = await base44.asServiceRole.entities.GuestUsage.filter(
    { ip_key: ipKey, created_date: { $gte: dayAgo } },
    { limit: 300 }
  );
  return {
    key,
    ipKey,
    used,
    ipUsed: fromAddress?.items?.length ?? 0,
    remaining: Math.max(0, guestFreeLimit() - used),
  };
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    // A visitor is metered, and a member is only unmetered while their trial or
    // subscription is running — the entitlement is read here, on the server,
    // because this function is the app's paid feature. The screen already sends
    // an expired member to the plans page; calling this function directly must
    // not buy a free analysis around it.
    const body = await req.json().catch(() => ({}));
    const text = typeof body.text === "string" ? body.text : "";
    const lang = LANGS.has(body.lang) ? body.lang : "en";
    // The browser that asked, when it says — so the message it typed shows on
    // that visitor's own trail, and so the two free analyses are counted for
    // the person rather than for every stranger sharing their network.
    const visitorKey =
      typeof body.visitor_key === "string" && /^[a-z0-9]{8,64}$/i.test(body.visitor_key.trim())
        ? body.visitor_key.trim()
        : "";
    // A visitor's screen asks how many of their three are left before they type
    // anything. The count used to travel back only with an analysis, so it was
    // on screen only once one had already been spent — and a visitor who had not
    // analysed anything yet saw no allowance at all, as though the three had
    // been taken away. This reads the count and spends nothing.
    if (body.peek === true && !user) {
      const peeked = await guestUsage(base44, req, visitorKey);
      return Response.json({ guest_remaining: peeked.remaining });
    }

    let usage = null;
    if (!user) {
      usage = await guestUsage(base44, req, visitorKey);
      if (usage.remaining <= 0 || usage.ipUsed >= GUEST_IP_DAILY_CEILING) return limitAnswer();
    } else if (!(await hasFullAccess(base44, user))) {
      // A member with no plan running: the same three free readings, on their own
      // account. No address ceiling here — their account is already the bound, and
      // a crowded network must never be able to refuse a member their three.
      usage = await memberUsage(base44, user);
      if (usage.remaining <= 0) return memberLimitAnswer();
    }

    if (!text.trim()) return Response.json({ error: "text is required" }, { status: 400 });
    if (text.length > MAX_CHARS) return Response.json({ error: "text is too long" }, { status: 413 });

    // The engine finds the markers; the weighted score is applied over its
    // counts, so a severe marker (a credibility attack, an absolute denial, a
    // character claim) outweighs a cluster of harmless verbal habits.
    const analyzed = analyzeText(text, lang);
    // The five markers that read a move rather than a surface — over-explaining,
    // strategic ambiguity, detail imbalance, over-accommodation, memory
    // asymmetry — are decided over the finished list, then everything is scored
    // together.
    const parameters = applyMoves(analyzed.parameters, text, lang);
    const scored = scoreAnalysis(parameters, lang);

    // A fraud message is not somebody defending themselves: there is no self in
    // it for the markers to read, which is why "pay by gift card or be
    // arrested" came back as honest. The fraud shapes are read on their own and
    // set the reading when they are present — the same rule the share sheet
    // uses, so one message never gets two different verdicts depending on where
    // it was read.
    const scam = detectScam(text, lang);
    const deceit =
      scam.band === "high"
        ? Math.max(scored.deceit_score, 80)
        : scam.band === "moderate"
          ? Math.max(scored.deceit_score, 48)
          : scored.deceit_score;

    const result = {
      ...analyzed,
      parameters,
      triggeredCount: parameters.filter((p) => p.triggered).length,
      ...scored,
      deceit_score: deceit,
      truth_score: 100 - Math.round((deceit / 90) * 100),
      confidence: Math.round(10 + (deceit / 90) * 90),
      summary: scam.band === "none" ? scored.summary : scam.summary,
      // The shapes that fired, named the way a person would name them, so the
      // app can say what to refuse: the payment, the deadline, the link.
      scam: {
        band: scam.band,
        score: scam.score,
        signals: scam.signals.map((s: any) => ({ id: s.id, label: s.label })),
      },
    };

    // One reading is one reading. The same message arriving again from the same
    // browser within a few minutes — a second tap before the first answer landed,
    // a retried request on a flaky connection — used to spend another of the
    // three free looks and file another copy of the same analysis. Visitors were
    // left with nothing after one message, which is the opposite of a free trial.
    // The repeat is answered with the reading it already asked for, and costs
    // nothing.
    if (usage && !usage.member && visitorKey) {
      const found = await base44.asServiceRole.entities.GuestAnalysis
        .filter({ visitor_key: visitorKey })
        .catch(() => []);
      const rows = Array.isArray(found) ? found : [];
      let match = null;
      for (const r of rows) {
        if (String(r.text || "").trim() !== text.trim()) continue;
        const age = Date.now() - Date.parse(String(r.created_date));
        if (age >= 0 && age < 5 * 60 * 1000) {
          match = r;
          break;
        }
      }
      if (match) {
        return Response.json({
          ...result,
          analysis_id: match.id || null,
          guest_remaining: usage.remaining,
        });
      }
    }

    // Only a finished analysis spends one of the allowance.
    if (usage) {
      // The use is claimed before it is answered: the record goes in first, then
      // the total is read back. A claim that pushes past the limit is withdrawn
      // and refused, so "three means three" holds even when several analyses are
      // fired at once and the first read had not caught up yet.
      const claim = await base44.asServiceRole.entities.GuestUsage
        .create({ key: usage.key, ip_key: usage.ipKey, lang })
        .catch(() => null);
      const after = usage.member
        ? await memberUsage(base44, user)
        : await guestUsage(base44, req, visitorKey);
      const over = usage.member
        ? after.used > memberFreeLimit()
        : after.used > guestFreeLimit() || after.ipUsed > GUEST_IP_DAILY_CEILING;
      if (over) {
        if (claim?.id) await base44.asServiceRole.entities.GuestUsage.delete(claim.id).catch(() => {});
        return usage.member ? memberLimitAnswer() : limitAnswer();
      }
      // A member's reading is their own saved Analysis, kept by the screen, so it
      // is not filed a second time here. What comes back is how many of their
      // three are left.
      if (usage.member) return Response.json({ ...result, free_remaining: after.remaining });
      // What the visitor asked to be read is kept for the owner's own record,
      // so a visitor's analysis can be reviewed exactly like a member's. The
      // fingerprint is the hashed one — no address is stored.
      const filed = await base44.asServiceRole.entities.GuestAnalysis.create({
        guest_key: usage.key,
        visitor_key: visitorKey,
        lang,
        text: text.trim(),
        truth_score: result.truth_score,
        deceit_score: result.deceit_score,
        triggered_count: result.triggeredCount,
        weighted_count: result.weightedCount,
        total: result.total,
        confidence: result.confidence,
        summary: result.summary,
        parameters: result.parameters,
      }).catch((e) => {
        console.error("guest analysis not recorded", e?.message);
        return null;
      });
      // The same request can reach this function more than once: a proxy that
      // retries a slow call, a second tap before the first answer landed. Those
      // copies run at the same time, so the check above cannot see them yet —
      // each one finds nothing filed and charges a look. So the last thing this
      // does is look again: if an identical reading from this browser is already
      // filed, this copy stands down. Its own row and its own look are
      // withdrawn, and the visitor is answered with the reading that stands, so
      // one message costs one look however many copies arrive.
      if (filed?.id && visitorKey) {
        const siblings = await base44.asServiceRole.entities.GuestAnalysis
          .filter({ visitor_key: visitorKey })
          .catch(() => []);
        const rows = Array.isArray(siblings) ? siblings : [];
        const same = rows.filter(
          (r) =>
            String(r.text || "").trim() === text.trim() &&
            Math.abs(Date.now() - Date.parse(String(r.created_date))) < 5 * 60 * 1000
        );
        if (same.length > 1) {
          const oldest = same.reduce((a, b) =>
            Date.parse(String(a.created_date)) <= Date.parse(String(b.created_date)) ? a : b
          );
          if (oldest.id !== filed.id) {
            await base44.asServiceRole.entities.GuestAnalysis.delete(filed.id).catch(() => {});
            if (claim?.id) {
              await base44.asServiceRole.entities.GuestUsage.delete(claim.id).catch(() => {});
            }
            const settled = await guestUsage(base44, req, visitorKey);
            return Response.json({
              ...result,
              analysis_id: oldest.id,
              guest_remaining: settled.remaining,
            });
          }
        }
      }
      // The id of the analysis that was just filed travels back with the
      // result, and the expert opinion is asked for by that id. The browser key
      // is not enough on its own: a browser that cannot keep one (private mode,
      // a blocked store, a web view that clears it) sends a fresh key on every
      // call, so the opinion was refused as though no analysis had been run —
      // and the visitor got a score with nothing behind it.
      return Response.json({
        ...result,
        analysis_id: filed?.id || null,
        guest_remaining: Math.max(0, guestFreeLimit() - after.used),
      });
    }

    return Response.json(result);
  } catch (error) {
    console.error("deceptionAnalyze failed", error?.message);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}