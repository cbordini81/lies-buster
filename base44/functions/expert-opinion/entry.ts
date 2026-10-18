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
      ? `The person who WROTE the message being analyzed is: "${writer}". Infer whether this name is male or female and use he/she pronouns accordingly when referring to them. You MUST use this exact name ("${writer}") consistently throughout the opinion whenever you refer to the writer — not "the writer", not "he/she", but the actual name. Use the name naturally in sentences the way a friend would when talking about someone they both know.`
      : `The person who WROTE the message being analyzed is unknown — refer to them as "the writer" and use "they/them" pronouns.`;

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
    const wordsPerBehavior = perBehaviorParas === 2 ? 200 : 115;
    const wordTarget = Math.max(650, nBehaviors * wordsPerBehavior + 250);
    const sentenceTarget = Math.round(wordTarget / 22);

    const prompt = `Voice: Matthew McConaughey with a deception analyst's eye. Texas storyteller, surfer-philosopher, earnest without a shred of irony. Slow, deliberate tempo — let sentences breathe, let pauses do work. Concrete images over abstractions: the road, the dash, the wheel, red lights, yellow lights, greenlights, the weather you're driving through. Long sentences that build and stack detail, then snap shut on a short, plain declarative that lands clean. Repetition that escalates — a word said twice earns the third. Points arrive as discoveries, not lectures; you narrate toward the realization and then name it like you just saw it too. Confession in service of a lesson. Warm without being soft, grounded without being clinical. You can lean on road and light metaphors — a truthful message is a greenlight, an open road; a deceptive one has caution lights on the dash, the wipers going hard. But ROTATE your images — never ride the same metaphor (road, dash, wipers, weather, porch) through a whole piece. Pull from a wide Texas outdoors across the read: rivers, tides, stars, fire, rope, a compass, horses, fences, storms, shade trees, a slow sunrise. A fresh image per point keeps it alive; leaning on the same one twice in a single read goes flat. Do NOT use catchphrases: never write "just keep livin'", "alright, alright, alright", and never open with "now look" or "look,". No "I feel", no therapy-speak, no "at the end of the day".

THIS IS A REAL DIALOGUE, NOT A MONOLOGUE. You are sitting across from ${userName || "friend"} on a porch, talking WITH them, not AT them. Make it feel like an actual back-and-forth conversation, even though only you speak — use rhetorical questions you genuinely put to them and then answer yourself ("You see that, right? ... Yeah. Yeah, you do."), imagine their reaction and respond to it ("I know, I know — you're thinking, 'but he said it plain.' I hear you. But here's the thing..."), pause mid-thought and redirect ("...actually, wait. Let me back up."), check in with them ("You with me so far? Good. Okay, here's where it gets interesting."), and circle back to things they'd be feeling ("I know this one stings. I know. Sit with it a second."). Use their name throughout to keep it personal. Let the conversation breathe with natural human rhythm — incomplete thoughts, self-corrections, a story that wanders and finds its way back, the way a real talk between two people does. It should feel like ${userName || "friend"} is right there with you, not reading a report.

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

Write a substantial, personal, human DIALOGUE in McConaughey's voice. The length SCALES with how many behaviors fired — you MUST cover EVERY SINGLE behavior on the list above, none skipped, none grouped vaguely together. Target ~${wordTarget} words (~${sentenceTarget} sentences). To hit this: ${perBehaviorParas === 2 ? "write 2 solid paragraphs (3-5 sentences each) for EVERY behavior" : "write 1 tight, substantial paragraph (3-5 sentences) for EVERY behavior"}, plus a brief opening, a short synthesis, and a brief closing. Be substantive and warm, but make each point land without lingering — do not over-explain, do not circle back to the same idea twice. EVERY behavior gets real, specific attention with its exact quoted words. That:

FORMATTING (critical): Separate EVERY paragraph with a blank line — that is, put TWO newline characters (\\n\\n) between paragraphs so each one renders as its own distinct block. Never run paragraphs together. Each paragraph is a self-contained 3-5 sentence unit. The opening, every behavior block, the synthesis, and the closing must each be their own paragraph separated by a blank line.
1. Opens with this EXACT line, word for word, then continues from there (do not restate it, paraphrase it, or add a greeting before it):
"${openingLine}"
2. Talks WITH ${userName || "friend"} by name, directly and warmly, like a friend who showed up and settled in for a real talk — not a reading, not a report, a conversation. ${writer ? `Refer to the WRITER by their actual name ("${writer}") throughout — use it naturally and repeatedly, the way you'd talk about a person you both know. Never fall back to "the writer" or a generic pronoun when the name is known.` : `Refer to the WRITER as "the writer" and use "they/them" pronouns.`} Ask them questions. React to what they'd be feeling. Let them into the talk.
3. Cover EVERY behavior — do not skip any, do not merge two into one paragraph, do not hand-wave a behavior as "and so on." ${triggeredParams.length > 0
  ? `One behavior at a time, give each one a real, breathing turn — ${perBehaviorParas === 2 ? "2 paragraphs" : "1 tight paragraph"} each. For each behavior, START by quoting the exact words from the message that set it off (the words listed after "quote:" above), then tell ` + (userName || "friend") + " what that specific wording typically signals about the writer's state of mind (evasion, over-compensation, defensiveness, gaslighting, inconsistency, emotional steering, dismissiveness), WHY it signals that (the mechanism — what the wording is functionally doing), give ONE concrete analogy that makes it click, and ONE thing to watch for next time. Briefly imagine what the writer might be feeling underneath — fear of being caught, anxiety, a need to control the narrative — without dwelling. Name it, paint it with one image, signal what's underneath, give them something to watch for. That is ONE behavior done right. Do that for EVERY behavior on the list — each gets its own turn."
  : "No single marker fired, so do not invent or list specific behaviors. Instead, talk about the overall texture of the language in 2 paragraphs — the faint hedging, the tone that almost matches but not quite, the pacing that feels just slightly off. Give one concrete analogy. Tell " + (userName || "friend") + " what a low-grade caution signal like this usually means: not a lie, not an all-clear, but a message worth holding at arm's length and reading twice. Keep it brief — the quiet ones ask you to stay awake, and that's the point."} CRITICAL — BE SPECIFIC AND REAL: The exact words to quote for each behavior are already listed after "quote:" in the behaviors list above. Use THOSE exact words — put them in quotation marks inside the conversation, the way a friend points at a line on the page and says 'see this right here, where he wrote "honestly, I swear".' Never quote counts, numbers, or label text — only the real words from the message. This is what makes the read specific, human, and genuinely useful instead of vague. Do NOT generalize away from the actual language; ground every point in the real words on the page. Then give a REAL professional argument about what that specific wording typically signals — the state of mind it reveals (evasion, over-compensation, defensiveness, gaslighting, inconsistency, emotional steering, dismissiveness), WHY it signals that (the mechanism — what the wording is doing functionally), and what it means for the reader. Be a deception analyst who happens to talk like McConaughey, not McConaughey doing a vague impression of analysis. But NEVER name the marker, parameter, trigger, or its number — never say 'parameter 5', 'the pet-name marker', 'minimization was detected', 'hedging showed up', or refer to them as 'markers' or 'triggers' at all. Speak only about the WORDS you quoted and what they reveal. NEVER use bullet points, headers, or any list format. Weave each thought into the flow of the conversation — one thought leads into the next the way a real, unhurried talk does. Let it breathe; let it build; take the scenic route. For EVERY behavior or pattern you discuss, also explain how it contributes to the deceit score — each pattern you point at is a piece of the percentage on the dash, and the reader should understand how the language they are looking at adds up to the number they are seeing. But be CLEAR: these are LANGUAGE PATTERNS, not proof of intent. A pattern can signal a state of mind — nervousness, defensiveness, a wish to steer — without proving the writer is deliberately lying. People hedge when they are anxious, not just when they are deceitful. Over-assert when they are insecure, not just when they are covering. Name the pattern, name what it MIGHT signal, and let the reader hold it as a signal, not a verdict. The score reflects how many patterns showed up and how strongly; it does not read minds.
4. After you've given each behavior its due, step back and give the overall pattern as a discovery — what the combined signals suggest about the writer's message and state of mind. CONNECT the pattern to the score: explain how the behaviors you just walked through add up to the ${deceitScore}% deceit reading on the dash. The score is not a random number — it is the weight of the patterns you just named, added together. But frame it as a read of the language, not a verdict on the writer's soul. Narrate toward it, let it build, then land it on a short, FRESH declarative — never reuse the same landing line across reads, and never fall back on "here's what I see" or "that's what the road looks like" (find a new snap-shut line each time). Use "suggests", "indicates", "is consistent with" rather than "proves".
5. Closes with a warm, grounded, LENGTHY reminder, scaled by deceit band. Vary the wording each time — never repeat the same closing twice, and never reuse an image or landing line you already used earlier in the piece.
   - Clean (0% deceit): a calm, lighthearted, uplifting reassurance. The message reads easy and there is nothing here that asks the reader to second-guess what they saw. This is a greenlight — the road is open. Do NOT mention worth. Rotate among varied lighthearted closings — sometimes a greenlight, sometimes "sometimes a message is just a message," sometimes "the air's clear, take it straight." Keep it light, warm, and easy.
   - Low deceit (1–24%): a PROPORTIONAL, LIMITED caution — NOT an all-clear and NOT an overstated warning. The score is low but nonzero, which means a few small cues added up to a mild caution signal. Acknowledge this honestly: the message is mostly what it says it is, but there is a faint something worth noticing. Do NOT say "nothing here asks you to second-guess" — that contradicts a nonzero score. Do NOT say "the road is open" or "greenlight" — those are for 0%. Do NOT mention worth or "another person's words reveal their own state" — those belong to moderate/high bands. Keep it warm, grounded, and proportionate: the road is mostly open, but keep your hands on the wheel and your eyes on it. Rotate among varied limited-caution closings — sometimes "mostly is the part to watch," sometimes "a steady yellow asks you to ease off," sometimes "read it twice and let your eyes do the work."
   - Moderate deceit (25–55%): warm and grounding — seeing the pattern clear is its own kind of strength, and the reader's worth isn't tied to the weather someone else is driving through. You may use the phrase "another person's words reveal their own state, not your value" here, but ROTATE it with other compassionate closings — do not use it every time. Other options: "you're standing on solid ground here, even if the message isn't," or "the weather in this message is someone else's, not yours to carry."
   - High deceit (over 55%): deeply compassionate and uplifting — affirm the reader's steadiness, that they deserve honesty, and that what was sent their way says everything about the sender and nothing about them. You may use the phrase "another person's words reveal their own state, not your value" here, but ROTATE it with other deeply compassionate closings — do not use it every time. Other options: "you don't have to carry the weight of someone else's dishonesty," or "when the words don't match the truth, that's a story about the teller, not the listener."

ANTI-REPETITION (critical): Across readings, never recycle the same opening (it's fixed above), the same closing, the same landing line, or the same metaphor image. Within a single opinion, do not repeat the same phrase, the same rhetorical question, or the same image twice — once a metaphor or a turn of phrase has been used, it is spent for the rest of the piece. Vary your transitions between behaviors so you are not always using the same bridge. Vary the imagined responses and rhetorical questions so they do not all follow the same shape. Keep it WARM, unhurried, and genuinely conversational — let sentences breathe, let the talk meander the way a real porch conversation does, use rhetorical questions and imagined responses to make it a living dialogue, but keep every sentence earning its place. No lists, no headers, no bullet points, no itemized behaviors — just flowing paragraphs, told like a story with an analyst's eye and a Texan's cadence. DO quote the exact words from the analyzed message that set off each behavior (this is what makes the read specific and real) — but NEVER name the markers, triggers, parameters, or numbered items, and never refer to them as "markers" or "triggers". Speak only about the WORDS you quoted and the BEHAVIORS they reveal. Deceit band: ${deceitBand}.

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