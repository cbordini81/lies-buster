// Runs the deception engine. The marker lists, the severity weights and the
// scoring live only in base44/shared/deception and are bundled into this
// function — never into the browser. The app sends text, this answers with the
// finished result.
// engine build: blame-naming (65) + sacrifice ledger (83)
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { analyzeText } from "../../shared/deception/engine.js";
import { getClientIP } from "../../shared/rateLimit.ts";

const LANGS = new Set(["en", "it", "es"]);
const MAX_CHARS = 20000;

// A visitor with no account gets three analyses a day; subscribing is what lifts
// the cap. Each use is kept as its own record, so the count survives a restart
// and rolls over by itself once a use is a day old.
const GUEST_DAILY_LIMIT = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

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
  const since = new Date(Date.now() - DAY_MS).toISOString();
  const recent = await base44.asServiceRole.entities.GuestUsage.filter({
    key,
    created_date: { $gte: since },
  });
  // Uses older than a day no longer count, so their records go.
  await base44.asServiceRole.entities.GuestUsage.deleteMany({
    key,
    created_date: { $lt: since },
  }).catch(() => {});
  const used = Array.isArray(recent) ? recent.length : 0;
  return { key, remaining: Math.max(0, GUEST_DAILY_LIMIT - used) };
}

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    // A visitor is metered; a member is not — their trial or subscription is
    // what the rest of the app reads.
    let usage = null;
    if (!user) {
      usage = await guestUsage(base44, req);
      if (usage.remaining <= 0) {
        return Response.json(
          {
            error: "You have used your three free analyses for today.",
            code: "guest_limit",
          },
          { status: 429 }
        );
      }
    }

    const body = await req.json().catch(() => ({}));
    const text = typeof body.text === "string" ? body.text : "";
    const lang = LANGS.has(body.lang) ? body.lang : "en";

    if (!text.trim()) return Response.json({ error: "text is required" }, { status: 400 });
    if (text.length > MAX_CHARS) return Response.json({ error: "text is too long" }, { status: 413 });

    const result = analyzeText(text, lang);

    // Only a finished analysis spends one of the visitor's three.
    if (usage) {
      await base44.asServiceRole.entities.GuestUsage.create({ key: usage.key, lang }).catch(() => {});
      usage.remaining = Math.max(0, usage.remaining - 1);
      return Response.json({ ...result, guest_remaining: usage.remaining });
    }

    return Response.json(result);
  } catch (error) {
    console.error("deceptionAnalyze failed", error?.message);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}