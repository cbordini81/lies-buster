// Runs the deception engine. The marker lists, the severity weights and the
// scoring live only in base44/shared/deception and are bundled into this
// function — never into the browser. The app sends text, this answers with the
// finished result.
// engine build: blame-naming (65) + sacrifice ledger (83)
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { analyzeText } from "../../shared/deception/engine.js";
import { applyMoves } from "../../shared/deception/moves.js";
import { scoreAnalysis } from "../../shared/deception/score.js";
import { getClientIP } from "../../shared/rateLimit.ts";
import { hasFullAccess } from "../../shared/entitlement.ts";

const LANGS = new Set(["en", "it", "es"]);
const MAX_CHARS = 20000;

// A visitor with no account gets two analyses in total: the free look at what
// the app does. Signing in starts the app's own 7-day trial, and a membership
// lifts the cap entirely. Each use is kept as its own record so the count
// survives a restart — and it never resets. Two means two.
const GUEST_FREE_LIMIT = 2;

// One visitor's uses are counted together without storing their address.
async function guestKey(ip: string): Promise<string> {
  const bytes = new TextEncoder().encode(`guest-analysis:${ip}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function guestUsage(base44, req: Request) {
  const key = await guestKey(getClientIP(req));
  // The records themselves are read rather than a filtered count: the count is
  // served from an aggregate that can lag a write that has just landed, and a
  // visitor firing several analyses at once was getting more than two free ones
  // through that gap.
  const page = await base44.asServiceRole.entities.GuestUsage.filter({ key }, { limit: 10 });
  const used = page?.items?.length ?? 0;
  return { key, used, remaining: Math.max(0, GUEST_FREE_LIMIT - used) };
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
    let usage = null;
    if (!user) {
      usage = await guestUsage(base44, req);
      if (usage.remaining <= 0) {
        return Response.json(
          {
            error: "You have used your two free analyses.",
            code: "guest_limit",
          },
          { status: 429 }
        );
      }
    } else if (!(await hasFullAccess(base44, user))) {
      return Response.json(
        { error: "Subscription required", code: "subscription_required" },
        { status: 403 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const text = typeof body.text === "string" ? body.text : "";
    const lang = LANGS.has(body.lang) ? body.lang : "en";
    // The browser that asked, when it says — so the message it typed shows on
    // that visitor's own trail and not only against a network address.
    const visitorKey =
      typeof body.visitor_key === "string" && /^[a-z0-9]{8,64}$/i.test(body.visitor_key.trim())
        ? body.visitor_key.trim()
        : "";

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
    const result = {
      ...analyzed,
      parameters,
      triggeredCount: parameters.filter((p) => p.triggered).length,
      ...scoreAnalysis(parameters, lang),
    };

    // Only a finished analysis spends one of the visitor's two.
    if (usage) {
      // The use is claimed before it is answered: the record goes in first, then
      // the visitor's total is read back. A claim that pushes them past their two
      // is withdrawn and refused, so "two means two" holds even when several
      // analyses are fired at once and the first read had not caught up yet.
      const claim = await base44.asServiceRole.entities.GuestUsage
        .create({ key: usage.key, lang })
        .catch(() => null);
      const after = await guestUsage(base44, req);
      if (after.used > GUEST_FREE_LIMIT) {
        if (claim?.id) await base44.asServiceRole.entities.GuestUsage.delete(claim.id).catch(() => {});
        return Response.json(
          { error: "You have used your two free analyses.", code: "guest_limit" },
          { status: 429 }
        );
      }
      // What the visitor asked to be read is kept for the owner's own record,
      // so a visitor's analysis can be reviewed exactly like a member's. The
      // fingerprint is the hashed one — no address is stored.
      await base44.asServiceRole.entities.GuestAnalysis.create({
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
      }).catch((e) => console.error("guest analysis not recorded", e?.message));
      return Response.json({ ...result, guest_remaining: Math.max(0, GUEST_FREE_LIMIT - after.used) });
    }

    return Response.json(result);
  } catch (error) {
    console.error("deceptionAnalyze failed", error?.message);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}