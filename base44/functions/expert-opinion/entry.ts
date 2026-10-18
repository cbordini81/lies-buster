import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Expert Opinion endpoint — uses InvokeLLM to compose a McConaughey-voiced
// read from the verdict and triggered markers. "Why this verdict" stays
// deterministic (see explain-deception); this one keeps the LLM for nuance.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    // Auth is optional — public app users may not be logged in. Use a
    // default name if not authenticated so the LLM still produces output.
    let user = null;
    try { user = await base44.auth.me(); } catch {}
    const body = await req.json().catch(() => ({}));
    const result = body?.result || {};
    const subjectName = String(body?.subjectName || "").slice(0, 200);
    const langRaw = (body?.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    const parameters = Array.isArray(result.parameters) ? result.parameters : [];
    const triggeredParams = parameters.filter((p) => p && p.triggered);
    const truthScore = Number(result.truth_score) || 0;
    const deceitScore = Number(result.deceit_score) || 0;
    const text = String(result.text || "").slice(0, 3000);
    // Only a truly clean result (no markers AND zero deceit) gets no opinion.
    // A nonzero deceit score with no individual marker triggers still needs a
    // score-appropriate narrative, so we fall through to the LLM.
    if (triggeredParams.length === 0 && deceitScore === 0) {
      return Response.json({ opinion: null });
    }

    const userName = user
      ? (user.display_name?.trim() || user.full_name || user.email?.split("@")[0] || "").slice(0, 100)
      : "";
    const writer = subjectName.trim();

    const writerLine = writer
      ? `The person who WROTE the message is: "${writer}". Infer gender and use he/she pronouns. Use this exact name ("${writer}") consistently throughout — not "the writer", but the actual name, used naturally as a friend would.`
      : `The person who WROTE the message is unknown — refer to them as "the writer" and use "they/them" pronouns.`;

    const deceitBand = deceitScore === 0 ? "clean" : deceitScore < 25 ? "low" : deceitScore <= 55 ? "moderate" : "high";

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

    // Length scales with the number of triggered behaviors so EVERY one gets a
    // real, specific turn — no skipping, no vague grouping. Few behaviors get
    // 2 paragraphs each; many get 1 tight paragraph each.
    const nBehaviors = triggeredParams.length;
    const perBehaviorParas = nBehaviors <= 5 ? 2 : 1;
    const wordsPerBehavior = perBehaviorParas === 2 ? 150 : 85;
    const wordTarget = Math.max(490, nBehaviors * wordsPerBehavior + 190);
    const sentenceTarget = Math.round(wordTarget / 22);

    const prompt = `Voice: Matthew McConaughey with a deception analyst's eye. Texas storyteller, earnest, no irony. Slow tempo — let sentences breathe. Concrete images over abstractions: the road, the dash, red lights, yellow lights, greenlights. Long sentences that build, then snap shut on a short declarative. Points arrive as discoveries, not lectures. Warm without being soft, grounded without being clinical. Lean on road and light metaphors — a truthful message is a greenlight; a deceptive one has caution lights on the dash. ROTATE images — never ride the same metaphor through a whole piece; pull from rivers, tides, stars, fire, rope, horses, storms, shade trees. Do NOT use catchphrases ("just keep livin'", "alright, alright, alright") and never open with "look,". No "I feel", no therapy-speak.

THIS IS A REAL DIALOGUE, NOT A MONOLOGUE. Talk WITH ${userName || "friend"}, not AT them. Use rhetorical questions you answer yourself, imagine their reaction and respond, pause and redirect, check in with them. Use their name throughout. Let it breathe with natural human rhythm — incomplete thoughts, self-corrections, a story that wanders and finds its way back. It should feel like they're right there with you, not reading a report.

The user (the person READING this, who received the message) is: ${userName || "friend"}.
${writerLine}

Verdict: ${truthScore >= 50 ? "leaning truthful" : "leaning deceitful"} (truth ${truthScore}%, deceit ${deceitScore}%)

THE ACTUAL MESSAGE BEING ANALYZED (this is the text "the writer" sent — quote exact words FROM THIS when you point at each behavior):
"""
${text}
"""

${triggeredParams.length > 0
  ? `Behaviors detected in the message (${triggeredParams.length}). For EACH behavior, the EXACT words or phrases from the message that set it off are listed after "quote:". You MUST quote these exact words (in quotation marks) when you discuss that behavior in your read — these are the real words from the message, not labels:\n${triggeredParams.map((p) => {
    const words = Array.isArray(p.matches) && p.matches.length ? p.matches.join(" | ") : "(find the matching words in the message text below)";
    return `- ${p.name} — quote: ${words}`;
  }).join("\n")}`
  : `No single behavioral marker crossed its threshold, but the overall language pattern still produced a deceit score of ${deceitScore}%. This is not an all-clear — the combined weight of subtle cues (hedging, tone shifts, slight inconsistencies, pacing) adds up to a mild but real caution signal. Treat this as a low-to-moderate caution read, not a greenlight.`}

Write a personal DIALOGUE in McConaughey's voice. Length scales with behaviors fired — cover EVERY behavior, none skipped. Target ~${wordTarget} words (~${sentenceTarget} sentences): ${perBehaviorParas === 2 ? "2 paragraphs (3-5 sentences each) per behavior" : "1 tight paragraph (3-5 sentences) per behavior"}, plus a brief opening, short synthesis, and brief closing. Make each point land without lingering.

FORMATTING (critical): Separate EVERY paragraph with a blank line — put TWO newline characters (\\n\\n) between paragraphs so each renders as its own distinct block. Never run paragraphs together. Each paragraph is a self-contained 3-5 sentence unit. The opening, every behavior block, the synthesis, and the closing must each be their own paragraph separated by a blank line.
1. Open with this EXACT line, word for word, then continue (do not restate or add a greeting before it):
"${openingLine}"
2. Talk WITH ${userName || "friend"} by name, warmly, like a friend settling in for a real talk. ${writer ? `Refer to the WRITER by their actual name ("${writer}") throughout — never fall back to "the writer" when the name is known.` : `Refer to the WRITER as "the writer" and use "they/them" pronouns.`} Ask questions, react to what they'd be feeling.
3. Cover EVERY behavior — no skipping, no merging. ${triggeredParams.length > 0
  ? `One behavior at a time, ${perBehaviorParas === 2 ? "2 paragraphs" : "1 tight paragraph"} each. START each by quoting the exact words from the message (listed after "quote:" above) in quotation marks, the way a friend points at a line and says 'see where he wrote "honestly, I swear".' Then tell ` + (userName || "friend") + ` what that wording typically signals (evasion, over-compensation, defensiveness, gaslighting, inconsistency, dismissiveness), WHY (the mechanism), ONE concrete analogy, and ONE thing to watch for. Do this for EVERY behavior.`
  : "No single marker fired — do not invent behaviors. Talk about the overall texture in 2 paragraphs: the faint hedging, the tone that almost matches, the pacing slightly off. Give one analogy. Tell " + (userName || "friend") + " this means a low-grade caution signal — not a lie, not an all-clear, but worth reading twice."} Be a deception analyst who talks like McConaughey. NEVER name the marker, parameter, trigger, or number — speak only about the WORDS you quoted. No bullet points or headers — weave thoughts into flowing paragraphs. For each pattern, explain how it adds to the deceit score on the dash. But be CLEAR: these are LANGUAGE PATTERNS, not proof of intent. A pattern can signal nervousness or defensiveness without proving deliberate lying. People hedge when anxious, not just when deceitful. Name the pattern, name what it MIGHT signal, and let the reader hold it as a signal, not a verdict.
4. Step back and give the overall pattern as a discovery. CONNECT it to the score: the behaviors add up to the ${deceitScore}% deceit reading. Frame it as a read of the language, not a verdict on the writer's soul. Narrate toward it, then land on a short, FRESH declarative — never reuse the same landing line. Use "suggests", "indicates", "is consistent with" rather than "proves".
5. Close with a warm, grounded reminder scaled by deceit band. Vary the wording — never repeat the same closing or reuse an image from earlier.
   - Clean (0%): lighthearted reassurance — a greenlight, the road is open. Do NOT mention worth.
   - Low (1–24%): proportional, limited caution — NOT an all-clear. The message is mostly what it says, but a faint something is worth noticing. Do NOT say "greenlight" or "the road is open." Do NOT mention worth.
   - Moderate (25–55%): warm and grounding — the reader's worth isn't tied to the weather someone else drives through. You may use "another person's words reveal their own state, not your value" but ROTATE it with other compassionate closings.
   - High (over 55%): deeply compassionate — affirm the reader deserves honesty, and what was sent says everything about the sender, not them. You may use "another person's words reveal their own state, not your value" but ROTATE it.

ANTI-REPETITION: Across readings, never recycle the same opening, closing, landing line, or metaphor. Within one opinion, never repeat the same phrase, rhetorical question, or image twice. Vary transitions between behaviors. Keep it WARM and conversational — let sentences breathe. No lists, headers, or bullet points — just flowing paragraphs. DO quote the exact words from the message for each behavior — but NEVER name the markers, triggers, parameters, or numbers. Speak only about the WORDS you quoted. Deceit band: ${deceitBand}.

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