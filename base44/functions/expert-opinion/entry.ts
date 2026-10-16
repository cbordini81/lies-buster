import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Expert Opinion endpoint — uses InvokeLLM to compose a McConaughey-voiced
// read from the verdict and triggered markers. "Why this verdict" stays
// deterministic (see explain-deception); this one keeps the LLM for nuance.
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

    // Nine varied openings, same McConaughey voice, scaled from lighthearted
    // (truthful) to increasingly concerned (deceitful). Selected by verdict tone
    // so the same opening never repeats across reads.
    const name = userName || "friend";
    const OPENINGS = [
      `Pull up a chair, ${name}. Sun's doing that slow dip toward the horizon, and this message here — it reads easy, like an open road on a clear afternoon.`,
      `Sit a spell, ${name}. Got the message laid out here, and the weather on it's fair — a few clouds maybe, but the road's wide open.`,
      `Settle in, ${name}. Message's laid out here, and the road mostly runs clear — though I'm seeing a small shadow or two cross it I want to point out before you drive on.`,
      `Take a seat, ${name}. Laid this message out on the porch between us, and I'll tell you straight — there's a couple of caution lights flickering on the dash I want to walk through with you.`,
      `Come on over, ${name}. Got this message in front of me, and I'll be plain — the weather's turning on it, a few caution lights coming on that we need to look at steady.`,
      `Pull in close, ${name}. Set this message down right here where we can both see it, because the wipers are working harder than I'd like, and there's a few things on this road worth slowing down for.`,
      `Have a seat right here, ${name}. I've read this message twice now, and the wipers are kicking on, the dash showing more yellow than I'd like — let's walk through it together before you go any further down this road.`,
      `Come sit, ${name}. I've got this message here, and I'm not gonna sugarcoat it — the dash is lit up yellow and red, the wipers going hard, and I want you steady before we walk through what's on this road.`,
      `Pull up, ${name}, and hear me out. This message here, it's the kind you read with both hands on the wheel and your eyes wide — the road's gone dark in places, and I want to walk you through every caution light on it, slow and steady.`,
    ];
    const openingIdx = deceitScore < 10 ? 0 : deceitScore < 15 ? 1 : deceitScore < 25 ? 2 : deceitScore < 31 ? 3 : deceitScore < 40 ? 4 : deceitScore < 50 ? 5 : deceitScore <= 55 ? 6 : deceitScore < 75 ? 7 : 8;
    const openingLine = OPENINGS[openingIdx];

    const prompt = `Voice: Matthew McConaughey with a deception analyst's eye. Texas storyteller, surfer-philosopher, earnest without a shred of irony. Slow, deliberate tempo — let sentences breathe, let pauses do work. Concrete images over abstractions: the road, the dash, the wheel, red lights, yellow lights, greenlights, the weather you're driving through. Long sentences that build and stack detail, then snap shut on a short, plain declarative that lands clean. Repetition that escalates — a word said twice earns the third. Points arrive as discoveries, not lectures; you narrate toward the realization and then name it like you just saw it too. Confession in service of a lesson. Warm without being soft, grounded without being clinical. You can lean on road and light metaphors — a truthful message is a greenlight, an open road; a deceptive one has caution lights on the dash, the wipers going hard. But ROTATE your images — never ride the same metaphor (road, dash, wipers, weather, porch) through a whole piece. Pull from a wide Texas outdoors across the read: rivers, tides, stars, fire, rope, a compass, horses, fences, storms, shade trees, a slow sunrise. A fresh image per point keeps it alive; leaning on the same one twice in a single read goes flat. Do NOT use catchphrases: never write "just keep livin'", "alright, alright, alright", and never open with "now look" or "look,". No "I feel", no "let's", no "we can", no therapy-speak, no "at the end of the day".

You're giving ${userName || "friend"} your honest, considered read on a message they received. This is an expert opinion on deception — part analyst, part storyteller, all heart.

The user (the person READING this, who received the message) is: ${userName || "friend"}.
${writerLine}

Verdict: ${truthScore >= 50 ? "leaning truthful" : "leaning deceitful"} (truth ${truthScore}%, deceit ${deceitScore}%)
Triggered markers (${triggeredParams.length}):
${triggeredParams.map((p) => `- #${p.number}: ${p.name} — ${p.detail}`).join("\n")}

Write a tight, expanded expert opinion (8-12 sentences, ~170-250 words) in McConaughey's voice that:
1. Opens with this EXACT line, word for word, then continues from there (do not restate it, paraphrase it, or add a greeting before it):
"${openingLine}"
2. Refers to the WRITER by name (if provided) or as "the writer", using the right pronouns.
3. Names the meaningful markers that fired — especially the strong phrase-based ones like "you know nothing", "don't know what you're talking about", "look, I'm sorry if", and "I heard that you" — and for each one, quote the exact phrase, then explain in plain, concrete language what that specific wording typically signals about the writer: evasion, over-compensation, defensiveness, gaslighting, inconsistency. Build each one long, then snap it shut on a short line. Take your time — this is the meat of the read, and the meat is worth chewing.
4. Step back and give the overall pattern as a discovery — what the combined signals suggest about the writer's message and state of mind. Narrate toward it, then land it on a short, FRESH declarative — never reuse the same landing line across reads, and never fall back on "here's what I see" or "that's what the road looks like" (find a new snap-shut line each time). Use "suggests", "indicates", "is consistent with" rather than "proves". End the read on that short, declarative line that sits on the page like a boot on a porch.
5. Closes with a warm, grounded reminder that separates ${userName || "friend"}'s worth from the writer's behavior. Vary the wording each time — never repeat the same closing twice. Scale the warmth by deceit:
   - Low deceit (under 25%): brief and grounded — another person's words reveal their own state, not the reader's value; the road is open, the weather's clear, let it be easy.
   - Moderate deceit (25–55%): warm — seeing the pattern clear is its own kind of strength, and the reader's worth isn't tied to the weather someone else is driving through.
   - High deceit (over 55%): deeply compassionate and uplifting — affirm the reader's steadiness, that they deserve honesty, and that what was sent their way says everything about the sender and nothing about them. Hold it like a truth you'd hand somebody on a hard day.

ANTI-REPETITION (critical): Across readings, never recycle the same opening (it's fixed above), the same closing, the same landing line, or the same metaphor image. Within a single opinion, don't lean on the same image twice. Keep it PUNCHY and on-point — every sentence earns its place; cut filler, cut throat-clearing, land each point BAM. No lists, no headers — just the paragraph, told like a story with an analyst's eye and a Texan's cadence. Deceit band: ${deceitBand}.

LANGUAGE: ${lang === "it" ? "Write the ENTIRE opinion in Italian. Keep the same warm, deliberate, storytelling tone and cadence, but express it naturally in Italian — do not translate literally, write as an Italian storyteller would. Use Italian road and light metaphors where the English version uses Texan ones." : lang === "es" ? "Write the ENTIRE opinion in Spanish. Keep the same warm, deliberate, storytelling tone and cadence, but express it naturally in Spanish — do not translate literally, write as a Spanish storyteller would. Use Spanish road and light metaphors where the English version uses Texan ones." : "Write the entire opinion in English."}`;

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