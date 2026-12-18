import { analyzeText } from "../../shared/deception/engine.js";
import { applyMoves } from "../../shared/deception/moves.js";
import { scoreAnalysis } from "../../shared/deception/score.js";
import { detectScam } from "../../shared/deception/scam.js";
import { meaningfulChecks } from "../../shared/deception/checks.js";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";

// The answer the share sheet shows, without opening the app.
//
// An iOS share extension may not carry the member's session, so this is the one
// endpoint that answers a stranger: the deterministic engine runs, and only the
// reading's shape comes back — the band, how many checks the message contained,
// the behaviour it showed, and the one-line summary. No parameter list, no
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

// The words that gave the message away, and where they sit.
//
// The share sheet draws the message with these phrases lit in gold, so the
// answer is on the person's own words instead of a number floating beside them.
// Positions are indices into the text this call actually read, in UTF-16 units
// (what both JavaScript and iOS count in), so the sheet must send at most
// MAX_CHARS and highlight inside the same slice — which is what it does.
//
// Only a phrase the engine actually flagged is named, and only where it appears
// verbatim: a marker that matched on a shape rather than a phrase has nothing to
// point at, and pointing at the wrong words is worse than pointing at none.
function marksOf(parameters: any[], text: string): { at: number; len: number; label: string }[] {
  const found: { at: number; len: number; label: string }[] = [];
  const lower = text.toLowerCase();
  for (const parameter of parameters) {
    if (!parameter || !parameter.triggered || !Array.isArray(parameter.matches)) continue;
    for (const match of parameter.matches) {
      if (typeof match !== "string") continue;
      const phrase = match.trim();
      if (phrase.length < 2) continue;
      const at = lower.indexOf(phrase.toLowerCase());
      if (at < 0) continue;
      found.push({ at, len: phrase.length, label: String(parameter.name || "") });
    }
  }
  found.sort((a, b) => a.at - b.at || b.len - a.len);
  const kept: { at: number; len: number; label: string }[] = [];
  for (const mark of found) {
    if (kept.length >= 6) break;
    if (kept.some((k) => mark.at < k.at + k.len && k.at < mark.at + mark.len)) continue;
    kept.push(mark);
  }
  return kept;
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
  const scam = detectScam(text, lang);

  // A scam overrides the reading. The marker engine measures how a person
  // defends themselves; a fraud message has no self to defend, which is why
  // "FINAL NOTICE: pay $2.99 within 24 hours" scored 4.2 as honest. When the
  // fraud shapes are present, the band is set by them, not by the markers.
  let deceit = score.deceit_score;
  let band = bandOf(deceit);
  if (scam.band === "high") {
    deceit = Math.max(deceit, 80);
    band = "high";
  } else if (scam.band === "moderate" && band === "low") {
    deceit = Math.max(deceit, 48);
    band = "moderate";
  }
  const truth = 100 - Math.round((deceit / 90) * 100);

  // What the sheet names. A scam is named by its shapes — the payment, the
  // deadline, the threat — because those are what the reader can act on. An
  // ordinary message is named by the behaviour it showed, never by grammar.
  const checks = scam.band === "none"
    ? meaningfulChecks(parameters, 3)
    : scam.signals.slice(0, 3).map((s: any) => s.label);

  const summary = scam.band === "none" ? score.summary : scam.summary;

  return Response.json({
    teaser: {
      deceit,
      truth,
      band,
      triggered: parameters.filter((p: any) => p && p.triggered).length,
      total: parameters.length,
      checks,
      summary,
      // The phrases to light up, in the order they appear in the message.
      marks: marksOf(parameters, text),
      scam: { band: scam.band, score: scam.score },
    },
  });
}