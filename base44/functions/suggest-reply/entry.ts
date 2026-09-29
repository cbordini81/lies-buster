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

    const prompt = `You are a sharp, grounded communication coach inside the "Lies Buster" app. The user — ${userName} — has received a message the deterministic engine flagged as "${verdict}" (deceit score ${deceitScore}/90, truth score ${truthScore}/100).

The deception indicators that were triggered:
${triggered.join("\n")}

The message ${userName} received:
"""
${text.slice(0, 4000)}
"""

Write 2 (or 3) reply options ${userName} could send back. Their purpose is to DEFEND ${userName} and EXPOSE the lie — not to soothe the sender. They must ALL be:
- Direct and fact-anchored: name the specific evasion, contradiction, or manipulation tactic the sender just used, in plain words.
- Holding the line: refuse to let the tactic slide. Ask one pointed question or demand one plain answer.
- Calm but unyielding — never matching rage, never name-calling, never abusive. The power is in precision, not volume.
- NEVER open a reply with the word "you" — opening with "you" is itself a deception marker this app flags, and the point is to beat the liar at their own game, not become them. "You" may appear later in a sentence, just never as the first word. When it fits naturally, lead with a present participle or gerund (e.g. "Naming that dodge...", "Calling out the deflection...", "Holding the line here..."); otherwise use any other grammatically correct opening that does not start with "you". Every reply must read as proper, fluent English.
- Short (1-3 sentences each) and ready to send as-is in a text message. No quotation marks around them, no labels like "Option 1".

Also write one short "reminder" sentence (1-2 sentences) addressed to ${userName} by name: remind them that the sender's behaviour is the sender's mask — their fear, habit, or need for control — and is not a reflection of ${userName}'s worth; and that ${userName} owes a lie a clear, hard answer, not a soft one. Firm, not clinical.

Return JSON with "replies" (array of 2-3 strings) and "reminder" (string).`;

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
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