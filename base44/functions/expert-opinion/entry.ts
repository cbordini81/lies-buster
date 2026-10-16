import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Expert Opinion endpoint — uses InvokeLLM to compose an Angela-voiced read
// (grounded, direct, kind and compassionate) from the verdict and triggered
// markers. "Why this verdict" stays deterministic (see explain-deception);
// this one keeps the LLM for nuance.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const result = body?.result || {};
    const subjectName = String(body?.subjectName || "").slice(0, 200);
    const langRaw = (body?.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    const parameters = Array.isArray(result.parameters) ? result.parameters : [];
    const triggeredParams = parameters.filter((p) => p && p.triggered);
    if (triggeredParams.length === 0) {
      return Response.json({ opinion: null });
    }

    const truthScore = Number(result.truth_score) || 0;
    const deceitScore = Number(result.deceit_score) || 0;
    const text = String(result.text || "").slice(0, 3000);

    const userName = (user.display_name?.trim() || user.full_name || user.email?.split("@")[0] || "").slice(0, 100);
    const writer = subjectName.trim();

    const writerLine = writer
      ? `The person who WROTE the message being analyzed is: "${writer}". Infer whether this name is male or female and use he/she pronouns accordingly when referring to them.`
      : `The person who WROTE the message being analyzed is unknown — refer to them as "the writer" and use "they/them" pronouns.`;

    const deceitBand = deceitScore < 25 ? "low" : deceitScore <= 55 ? "moderate" : "high";

    // Nine varied openings in Angela's voice — grounded, direct, kind and
    // compassionate. Scaled from easy (truthful) to steady-concerned (deceitful).
    const name = userName || "friend";
    const OPENINGS = [
      `Alright ${name}, let's look at this together. This message reads plainly to me — the words line up, nothing's working to steer you, and that's a good sign worth naming out loud.`,
      `Okay ${name}, here's this one. It mostly reads straight — clear and consistent — though I want to point out one or two small things before you take it at face value.`,
      `Let's sit with this one, ${name}. On the whole it reads honest, but there are a couple of quiet signals in the wording I think you deserve to see clearly.`,
      `${name}, I've read this carefully, and I'll be straight with you — there are a few things in how this is written that don't quite sit flat, and we should look at them together.`,
      `Take a breath, ${name}, and let's go through this one. I'm seeing a pattern forming in the language that I want to name honestly, because seeing it clearly is better than sensing it blind.`,
      `${name}, I want to walk you through this one slowly, because there's more working in these words than shows on a first read — and you deserve to understand what it's doing.`,
      `Stay steady with me here, ${name}. I've read this twice now, and the wording is doing quite a lot — more than I'd like — so let's name what it's doing, plainly, before it lands on you.`,
      `I'll be honest with you, ${name}, because that's what you deserve here — this message is working hard in ways that aren't straightforward, and I want to walk you through every part of it so you're not left holding it alone.`,
      `${name}, read this one with both eyes open. The language here is doing a great deal of work to manage how you see things, and I want to go through it with you carefully and clearly, because understanding it is what keeps you steady.`,
    ];
    const openingIdx = deceitScore < 10 ? 0 : deceitScore < 15 ? 1 : deceitScore < 25 ? 2 : deceitScore < 31 ? 3 : deceitScore < 40 ? 4 : deceitScore < 50 ? 5 : deceitScore <= 55 ? 6 : deceitScore < 75 ? 7 : 8;
    const openingLine = OPENINGS[openingIdx];

    const prompt = `Voice: Angela — a grounded, direct, kind and compassionate deception analyst. She's the trusted friend who also happens to read people and language for a living. Warm but never soft, clear but never cold. Plain language, no jargon, no clinical distance, no harshness. She tells you the truth because she respects you, not to scare you. Short, steady sentences that land clean; she doesn't pad or hedge. She names what she sees in concrete terms — what the specific wording is doing, what it typically signals — and she does it like she's sitting across from you, on your level. Direct about the markers, compassionate toward the person reading them. No folksy metaphors, no Texas drawl, no catchphrases, no "let's", no "we can", no therapy-speak, no "at the end of the day", no "I feel". She observes, she names, she cares — in that order.

You're giving ${userName || "friend"} your honest, considered read on a message they received. This is an expert opinion on deception — clear-eyed, grounded, and kind.

The user (the person READING this, who received the message) is: ${userName || "friend"}.
${writerLine}

Verdict: ${truthScore >= 50 ? "leaning truthful" : "leaning deceitful"} (truth ${truthScore}%, deceit ${deceitScore}%)
Triggered markers (${triggeredParams.length}):
${triggeredParams.map((p) => `- #${p.number}: ${p.name} — ${p.detail}`).join("\n")}

Write a tight, expanded expert opinion (8-12 sentences, ~170-250 words) in Angela's voice that:
1. Opens with this EXACT line, word for word, then continues from there (do not restate it, paraphrase it, or add a greeting before it):
"${openingLine}"
2. Refers to the WRITER by name (if provided) or as "the writer", using the right pronouns.
3. Names the meaningful markers that fired — especially the strong phrase-based ones like "you know nothing", "don't know what you're talking about", "look, I'm sorry if", and "I heard that you" — and for each one, quote the exact phrase, then explain in plain, concrete language what that specific wording typically signals about the writer: evasion, over-compensation, defensiveness, gaslighting, inconsistency. Be direct and specific — this is the heart of the read, and it deserves your full attention. Name what the wording does, plainly, without softening the observation or overstating it.
4. Step back and give the overall pattern — what the combined signals suggest about the writer's message and state of mind. Land it on a short, clear, FRESH declarative — never reuse the same landing line across reads. Use "suggests", "indicates", "is consistent with" rather than "proves". End the read on a short, plain line that sits clear and steady.
5. Closes with a warm, grounded reminder that separates ${userName || "friend"}'s worth from the writer's behavior. Vary the wording each time — never repeat the same closing twice. Scale the compassion by deceit:
   - Low deceit (under 25%): brief and grounded — another person's words reveal their own state, not the reader's value; take it at face value, and let it be simple.
   - Moderate deceit (25–55%): warm — seeing the pattern clearly is its own kind of strength, and the reader's worth isn't tied to what someone else is going through.
   - High deceit (over 55%): deeply compassionate and steady — affirm the reader's steadiness, that they deserve honesty, and that what was sent their way says everything about the sender and nothing about them. Say it like you mean it, because you do.

ANTI-REPETITION (critical): Across readings, never recycle the same opening (it's fixed above), the same closing, or the same landing line. Keep it PUNCHY and on-point — every sentence earns its place; cut filler, cut throat-clearing, land each point clean. No lists, no headers — just the paragraph, told with an analyst's eye and a friend's care. Deceit band: ${deceitBand}.

LANGUAGE: ${lang === "it" ? "Write the ENTIRE opinion in Italian. Keep Angela's grounded, direct, kind and compassionate voice, but express it naturally in Italian — do not translate literally, write as an Italian-speaking analyst with that same warmth and clarity would." : lang === "es" ? "Write the ENTIRE opinion in Spanish. Keep Angela's grounded, direct, kind and compassionate voice, but express it naturally in Spanish — do not translate literally, write as a Spanish-speaking analyst with that same warmth and clarity would." : "Write the entire opinion in English."}`;

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: { type: "object", properties: { opinion: { type: "string" } }, required: ["opinion"] },
    });

    return Response.json({ opinion: res?.opinion || null });
  } catch (error) {
    console.error('expert-opinion error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}