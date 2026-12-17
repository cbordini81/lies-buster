import { analyzeText } from "../../shared/deception/engine.js";
import { applyMoves } from "../../shared/deception/moves.js";
import { scoreAnalysis } from "../../shared/deception/score.js";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";

// The answer the share sheet shows, without opening the app.
//
// An iOS share extension may not carry the member's session, so this is the one
// endpoint that answers a stranger: the deterministic engine runs, and only the
// reading's shape comes back — the band, how many checks the message contained,
// the wordings that stood out, and the one-line summary. No parameter list, no
// expert opinion, no record written, no model call, nothing to save. That is
// what keeps it a teaser rather than a free analysis: the full reading, the
// history and the expert opinion still live in the app, behind the allowance
// that has not moved.
//
// It costs nothing to answer and nothing to abuse: no LLM, no entity write, and
// a per-connection ceiling below.
const LANGS = new Set(["en", "it", "es"]);
const MAX_CHARS = 3000;

// Higher than the analyser's own ceiling on purpose: the sheet is cheap and a
// person trying it out shares several messages in a row. The ceiling exists to
// stop a script, not a person.
const rateLimitOk = createRateLimiter(60);

function bandOf(deceit: number): "low" | "moderate" | "high" {
  if (deceit < 25) return "low";
  if (deceit <= 55) return "moderate";
  return "high";
}

export default async function (req: Request): Promise<Response> {
  if (req.method !== "POST") {
    return Response.json({ error: "method not allowed" }, { status: 405 });
  }

  const clientIP = getClientIP(req);
  if (!rateLimitOk(clientIP)) {
    return Response.json({ error: "rate_limited" }, { status: 429 });
  }

  const body = await req.json().catch(() => ({}));
  const text = typeof body.text === "string" ? body.text.slice(0, MAX_CHARS) : "";
  const lang = LANGS.has(body.lang) ? body.lang : "en";
  if (!text.trim()) {
    return Response.json({ error: "text is required" }, { status: 400 });
  }

  const analyzed = analyzeText(text, lang);
  const parameters = applyMoves(analyzed.parameters, text, lang);
  const score = scoreAnalysis(parameters, lang);

  // The checks the message contained, by name — "Unprompted reassurance",
  // "Injured-party framing" — not the dictionary tokens underneath them. A
  // token reads as "didnt"; the name of the check is what makes the answer
  // land. Three are named and the rest are counted, so the sheet shows the
  // shape of the reading and the app still holds the detail.
  const triggered = parameters.filter((p: any) => p && p.triggered);
  const checks: string[] = [];
  for (const p of triggered) {
    const name = String(p.name || "").trim();
    if (name && !checks.includes(name)) checks.push(name);
    if (checks.length >= 3) break;
  }

  return Response.json({
    teaser: {
      deceit: score.deceit_score,
      truth: score.truth_score,
      band: bandOf(score.deceit_score),
      triggered: triggered.length,
      total: parameters.length,
      checks,
      summary: score.summary,
    },
  });
}