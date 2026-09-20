import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Explains WHY a text was flagged as deceptive, based on the triggered
// linguistic/behavioral indicators produced by the deterministic analyzer.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => ({}));
    const text = (body.text || "").toString();
    const parameters = Array.isArray(body.parameters) ? body.parameters : [];
    const verdict = (body.verdict || "uncertain").toString();
    const deceitScore = Number(body.deceitScore ?? 0);
    const truthScore = Number(body.truthScore ?? 0);

    if (!text) {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }

    const triggered = parameters
      .filter((p) => p && p.triggered)
      .map((p) => `- ${p.name}: ${p.detail || "triggered"}`);

    if (triggered.length === 0) {
      return Response.json({
        explanation: `This text reads as likely truthful. None of the proven linguistic or behavioral deception indicators were triggered, so there is no evidence of evasiveness, manipulation, or inconsistency in the wording.`,
        keyReasons: ["No deception indicators triggered", "Language is direct and consistent"]
      });
    }

    const prompt = `You are a deception-analysis expert for the "Lies Buster" app. A piece of text was analyzed and flagged as "${verdict}" with a deceit score of ${deceitScore}/90 (truth score ${truthScore}/100).

The deterministic engine flagged these specific linguistic/behavioral indicators:
${triggered.join("\n")}

Analyzed text:
"""
${text.slice(0, 4000)}
"""

Write a clear, plain-English explanation of WHY this text was flagged as deceptive. Do NOT repeat the raw indicator list — instead explain in 2-4 short paragraphs what these patterns reveal about the speaker's likely intent (evasion, manipulation, over-compensation, inconsistency, etc.), referencing concrete examples from the text. Be direct but fair; avoid claiming certainty. Then provide 2-4 concise bullet "key reasons" (one short sentence each).`;

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          explanation: { type: "string" },
          keyReasons: { type: "array", items: { type: "string" } }
        },
        required: ["explanation", "keyReasons"]
      }
    });

    return Response.json({
      explanation: res.explanation,
      keyReasons: Array.isArray(res.keyReasons) ? res.keyReasons : []
    });
  } catch (error) {
    console.error("explain-deception error:", error);
    return Response.json({ error: error.message || "Failed to generate explanation." }, { status: 500 });
  }
}