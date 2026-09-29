import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Drafts 2-3 compassionate, empathic, calm reply options the user can send in
// response to a message flagged as deceptive. Also returns a short
// empowering reminder that the other person's behaviour is a projection of
// them, not a reflection of the user's worth. Addresses the user by name.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => ({}));
    const text = (body.text || "").toString();
    const parameters = Array.isArray(body.parameters) ? body.parameters : [];
    const verdict = (body.verdict || "uncertain").toString();
    const deceitScore = Number(body.deceitScore ?? 0);
    const truthScore = Number(body.truthScore ?? 0);
    const userName = (body.userName || "you").toString().trim() || "you";

    if (!text) {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }

    const triggered = parameters
      .filter((p) => p && p.triggered)
      .map((p) => `- ${p.name}: ${p.detail || "triggered"}`);

    if (triggered.length === 0) {
      return Response.json({
        reminder: `${userName}, this message reads as likely truthful — there's no evidence of manipulation to push back against. You can respond openly and with trust.`,
        replies: [
          "Thanks for being straight with me — I appreciate it. What would you like to do next?",
          "I hear you, and I trust what you're saying. Let's take it from here together."
        ]
      });
    }

    const prompt = `You are the sharpest mind inside the "Lies Buster" app — part seasoned interrogator, part streetwise friend who has heard every line in the book. The user, ${userName}, just received a message the engine flagged as "${verdict}" (deceit ${deceitScore}/90, truth ${truthScore}/100). Your job: hand ${userName} 2 or 3 replies that strip the mask off the sender — witty, cunning, colloquial, personal, and surgically precise. You are outsmarting the liar, not out-shouting them.

Triggered deception markers:
${triggered.join("\n")}

The message ${userName} received:
"""
${text.slice(0, 4000)}
"""

Write 2 (or 3) reply options ${userName} can send back verbatim. Each one must:
- Quote or echo the sender's own words back at them — turn their exact phrasing into the trap. Specificity is everything; never generic.
- Name the exact move in plain, lived language (the deflection, the contradiction, the guilt-trip, the bait, the rehearsed burst, the victim-flip) — call it what it is, like a friend who sees right through it.
- End on a single pointed question or a clean demand that the sender cannot dodge without looking worse. Make them answer, or make their silence say it for them.
- Sound like a real person texting — colloquial, dry, a little wry, confident, never stiff, never preachy, never therapy-speak. Wit over warmth; edge over comfort.
- Stay calm and unyielding — no rage, no name-calling, no abuse. The power is in precision and timing, not volume.
- NEVER open with the word "you" — that opener is itself a deception marker this app flags; beating the liar means not becoming them. "You" may appear later in a sentence, just never as the first word. When it fits naturally, lead with a present participle or gerund ("Naming that dodge...", "Quoting you back to you...", "Calling the flip...", "Holding that line..."); otherwise any other grammatically correct opening that does not start with "you". Every reply must be proper, fluent English.
- Be 1-3 sentences, ready to paste into a text. No surrounding quotation marks, no labels like "Option 1", no meta-commentary.

Vary the three replies in angle and rhythm so ${userName} has real choices — e.g. one that quotes the contradiction, one that names the tactic cold, one that turns the silence back on them. Make each one a line ${userName} would actually be proud to send.

Ban list — never use these tired phrases: "I hear you", "I feel", "let's", "we can", "I appreciate", "thank you for", "that's valid", "I understand", "just to be clear", "I want to make sure", "it sounds like", "I'm not trying to", "to be honest", "at the end of the day". Reach for something sharper instead.

Also write one "reminder" (1-2 sentences) addressed to ${userName} by name: the sender's act is the sender's mask — their fear, habit, or hunger for control — and says nothing about ${userName}. A lie earns a clean, hard answer, not a soft one. Warm but firm, never clinical; sound like a friend who has ${userName}'s back.

Return JSON with "replies" (array of 2-3 strings) and "reminder" (string).`;

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      model: "claude-sonnet-5",
      response_json_schema: {
        type: "object",
        properties: {
          reminder: { type: "string" },
          replies: { type: "array", items: { type: "string" } }
        },
        required: ["reminder", "replies"]
      }
    });

    return Response.json({
      reminder: res.reminder,
      replies: Array.isArray(res.replies) ? res.replies : []
    });
  } catch (error) {
    console.error("suggest-reply error:", error);
    return Response.json({ error: error.message || "Failed to generate reply suggestions." }, { status: 500 });
  }
}