import { analyzeText } from "../../shared/deception/engine.js";
import { applyMoves } from "../../shared/deception/moves.js";
import { scoreAnalysis } from "../../shared/deception/score.js";
import { detectScam } from "../../shared/deception/scam.js";
import { isBehavioural } from "../../shared/deception/checks.js";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";

// A whole conversation, read as one.
//
// The pill reads a single message, because that is what a finger can point at.
// This is the other question people actually have — not "is this line true?" but
// "what is going on across this whole chat?" — and it cannot be answered from
// one bubble: a pattern is only visible when the messages sit together.
//
// So the phone hands over the messages in the order they appear on the screen,
// and this runs the same deterministic engine over each one, then says what
// repeats across them: how many messages carry markers, which marker keeps
// coming back, whether any of it reads like a scam, and whether the same line is
// being said twice. No model call, no record written, no allowance spent — it is
// the teaser's arithmetic, applied to a list instead of a line.
//
// The phone is the one that reads the screen, and it sends only message blocks
// it found on it. Nothing here knows who anyone is.
const LANGS = new Set(["en", "it", "es"]);
const MAX_MESSAGES = 40;
const MAX_MESSAGE_CHARS = 2000;
const MAX_TOTAL_CHARS = 8000;

// Heavier per call than a single teaser, so the per-connection ceiling is lower
// than the sheet's. It exists to stop a script, not a person.
const rateLimitOk = createRateLimiter(30);

function bandOf(deceit: number): "low" | "moderate" | "high" {
  if (deceit < 25) return "low";
  if (deceit <= 55) return "moderate";
  return "high";
}

// The same line, said twice. Case, spacing and punctuation are the only things
// ignored: "I'll call you tomorrow." and "i'll call you tomorrow" are the same
// promise, and a promise repeated is the thing worth naming.
function normalise(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9àèéìòóùñü\s]/gi, " ").replace(/\s+/g, " ").trim();
}

// The one sentence the plate shows under the number.
//
// It is built from what was counted, never from what a model guessed: a scam is
// named because the fraud shapes were there, a repeated line because the same
// words were there twice, a recurring marker because the engine flagged it in
// more than one message.
function sentence(
  lang: string,
  messages: number,
  marked: number,
  scams: number,
  repeated: number,
  top: { name: string; count: number } | null
): string {
  if (lang === "it") {
    if (scams > 0) return `${scams} messaggi su ${messages} sembrano una truffa.`;
    if (repeated > 1) return `La stessa frase compare ${repeated} volte in ${messages} messaggi.`;
    if (top) return `«${top.name}» ricorre in ${top.count} messaggi su ${messages}.`;
    if (marked > 0) return `${marked} messaggi su ${messages} portano segnali, nessuno due volte.`;
    return `Nessuno di questi ${messages} messaggi porta segnali.`;
  }
  if (lang === "es") {
    if (scams > 0) return `${scams} de ${messages} mensajes parecen una estafa.`;
    if (repeated > 1) return `La misma frase aparece ${repeated} veces en ${messages} mensajes.`;
    if (top) return `«${top.name}» se repite en ${top.count} de ${messages} mensajes.`;
    if (marked > 0) return `${marked} de ${messages} mensajes llevan señales, ninguno dos veces.`;
    return `Ninguno de estos ${messages} mensajes lleva señales.`;
  }
  if (scams > 0) return `${scams} of ${messages} messages read like a scam.`;
  if (repeated > 1) return `The same line appears ${repeated} times across ${messages} messages.`;
  if (top) return `${top.name} recurs in ${top.count} of ${messages} messages.`;
  if (marked > 0) return `${marked} of ${messages} messages carry markers, none of them twice.`;
  return `None of these ${messages} messages carries a marker.`;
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
  const lang = LANGS.has(body.lang) ? body.lang : "en";
  const raw = Array.isArray(body.messages) ? body.messages : [];
  const list: string[] = [];
  let total = 0;
  for (const item of raw) {
    if (typeof item !== "string") continue;
    const text = item.trim().slice(0, MAX_MESSAGE_CHARS);
    if (!text) continue;
    if (list.length >= MAX_MESSAGES || total + text.length > MAX_TOTAL_CHARS) break;
    list.push(text);
    total += text.length;
  }
  if (list.length < 2) {
    return Response.json({ error: "two messages are needed to read a thread" }, { status: 400 });
  }

  let sum = 0;
  let marked = 0;
  let scams = 0;
  const seen = new Map<string, number>();
  const lines = new Map<string, number>();

  for (const text of list) {
    const analyzed = analyzeText(text, lang);
    const parameters = applyMoves(analyzed.parameters, text, lang);
    const score = scoreAnalysis(parameters, lang);
    const scam = detectScam(text, lang);

    // A fraud message has no self to defend, so its markers read as honest — the
    // same override the single-message teaser applies, so a thread containing one
    // is not averaged down by it.
    let deceit = score.deceit_score;
    if (scam.band === "high") deceit = Math.max(deceit, 80);
    else if (scam.band === "moderate") deceit = Math.max(deceit, 48);
    sum += deceit;

    if (scam.band === "high") scams++;

    // Only a behaviour is counted across messages. "I" in the first six words is
    // a habit of the language, not something a thread does, and a pattern list
    // full of grammar says nothing about the person who wrote it.
    const names = new Set<string>();
    for (const parameter of parameters) {
      if (!parameter || !parameter.triggered) continue;
      if (!isBehavioural(parameter.number)) continue;
      const name = String(parameter.name || "").trim();
      if (name) names.add(name);
    }
    if (names.size > 0) marked++;
    for (const name of names) seen.set(name, (seen.get(name) || 0) + 1);

    const line = normalise(text);
    if (line) lines.set(line, (lines.get(line) || 0) + 1);
  }

  const deceit = Math.round(sum / list.length);
  const recurring = [...seen.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
  // Only a marker that came back is a pattern. One that appeared once is the
  // reading of a single message, which the pill already does better.
  const repeats = recurring.filter((entry) => entry.count >= 2).slice(0, 3);
  const repeated = Math.max(0, ...lines.values());

  return Response.json({
    thread: {
      messages: list.length,
      marked,
      deceit,
      band: scams > 0 ? "high" : bandOf(deceit),
      scams,
      repeated: repeated > 1 ? repeated : 0,
      checks: repeats.map((entry) => `${entry.name} ×${entry.count}`),
      summary: sentence(lang, list.length, marked, scams, repeated, repeats[0] || null),
    },
  });
}