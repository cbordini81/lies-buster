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

    const prompt = `You are a compassionate communication guide inside the "Lies Buster" app. The user — ${userName} — has received a message that the deterministic engine flagged as "${verdict}" (deceit score ${deceitScore}/90, truth score ${truthScore}/100).

The deception indicators that were triggered:
${triggered.join("\n")}

The message ${userName} received:
"""
${text.slice(0, 4000)}
"""

Write 2 (or 3) reply options ${userName} could send back. They must ALL be:
- Compassionate, empathic, and calm — never cold, never accusatory, never matching the other person's tone.
- Grounded: ${userName} stays in their own calm centre rather than reacting to the other person's storm.
- Honest and boundary-holding: kind is not the same as compliant. ${userName} can be warm AND ask for clarity, name a feeling, or hold a line.
- Short (1-3 sentences each) and ready to send as-is in a text message. No quotation marks around them, no labels like "Option 1".

Also write one short "reminder" sentence (1-2 sentences) addressed to ${userName} by name, reminding them that the other person's behaviour is a projection of the other person — their fear, habits, or need for control — and has zero reflection on ${userName}'s worth. Warm, not clinical.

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