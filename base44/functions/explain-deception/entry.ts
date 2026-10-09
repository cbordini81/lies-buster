import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { isPremiumActive } from '../../shared/entitlement.ts';

// Explains WHY a text was flagged as deceptive, based on the triggered
// linguistic/behavioral indicators produced by the deterministic analyzer.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    // Premium feature: require an authenticated, subscribed user.
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await isPremiumActive(base44, user))) {
      return Response.json({ error: 'Premium subscription required' }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const text = (body.text || "").toString();
    const parameters = Array.isArray(body.parameters) ? body.parameters : [];
    const verdict = (body.verdict || "uncertain").toString();
    const deceitScore = Number(body.deceitScore ?? 0);
    const truthScore = Number(body.truthScore ?? 0);
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    if (!text) {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }

    const triggered = parameters
      .filter((p) => p && p.triggered)
      .map((p) => `- Indicator #${p.number} — ${p.name}: ${p.detail || "triggered"}`);

    if (triggered.length === 0) {
      return Response.json({
        explanation: lang === "it"
          ? `Questo testo si legge come probabilmente sincero. Nessuno degli indicatori linguistici o comportamentali di inganno provati è stato attivato, quindi non ci sono prove di evasività, manipolazione o incoerenza nel linguaggio.`
          : lang === "es"
            ? `Este texto se lee como probablemente sincero. Ninguno de los indicadores lingüísticos o conductuales de engaño probados fue activado, por lo que no hay evidencia de evasividad, manipulación o incoherencia en el lenguaje.`
            : `This text reads as likely truthful. None of the proven linguistic or behavioral deception indicators were triggered, so there is no evidence of evasiveness, manipulation, or inconsistency in the wording.`,
        keyReasons: lang === "it"
          ? ["Nessun indicatore di inganno attivato", "Il linguaggio è diretto e coerente"]
          : lang === "es"
            ? ["Ningún indicador de engaño activado", "El lenguaje es directo y coherente"]
            : ["No deception indicators triggered", "Language is direct and consistent"]
      });
    }

    const leaningTruthful = truthScore >= 50;

    const stance = leaningTruthful
      ? `A piece of text was analyzed and the overall verdict is "${verdict}" — leaning TRUTHFUL (truth score ${truthScore}/100, deceit score ${deceitScore}/90). A small number of linguistic/behavioral indicators still fired, and your job is to explain WHY, despite those markers, the overall read lands on the truthful side.

CRITICAL — do NOT contradict the verdict:
- The verdict is TRUTHFUL. Your explanation must be consistent with that from the first sentence to the last.
- Do NOT open by saying "several markers were flagged" and then claim "nothing raises a red flag" — that is self-contradictory. Pick one coherent stance and hold it: a few markers surfaced, but they are mild, explainable, or outweighed by the direct, consistent language around them, so the overall message reads as sincere.
- Acknowledge each triggered marker honestly (do not pretend it did not fire), but frame what it signals in context and why it does not tip the message into deception.`
      : `A piece of text was analyzed and flagged as "${verdict}" — leaning DECEITFUL (deceit score ${deceitScore}/90, truth score ${truthScore}/100). Your job is to explain WHY this text was flagged as deceptive.

Be direct but fair; avoid claiming certainty — use "suggests", "indicates", "is consistent with" rather than "proves".`;

    const langInstruction = lang === "it"
      ? `Write the ENTIRE response in Italian. Use clear, plain Italian. Structure it as 3-5 short paragraphs. Do NOT just repeat the raw indicator list — instead, for EACH triggered indicator:
    1. Name the indicator (by its name, not its number).
    2. Quote the EXACT phrase, sentence, or wording from the analyzed text that triggered it (use quotation marks).
    3. Explain in plain Italian what that specific wording typically signals about the speaker's likely intent (evasion, manipulation, over-compensation, inconsistency, defensiveness, gaslighting, etc.), and why it matters in THIS context.
    Then give an overall read on what the combined pattern suggests about the speaker's message and state of mind, consistent with the verdict above. Then provide 3-6 concise bullet "key reasons" (one short sentence each, in Italian), each tying a specific quoted phrase to what it signals.`
      : lang === "es"
        ? `Write the ENTIRE response in Spanish. Use clear, plain Spanish. Structure it as 3-5 short paragraphs. Do NOT just repeat the raw indicator list — instead, for EACH triggered indicator:
    1. Name the indicator (by its name, not its number).
    2. Quote the EXACT phrase, sentence, or wording from the analyzed text that triggered it (use quotation marks).
    3. Explain in plain Spanish what that specific wording typically signals about the speaker's likely intent (evasion, manipulation, over-compensation, inconsistency, defensiveness, gaslighting, etc.), and why it matters in THIS context.
    Then give an overall read on what the combined pattern suggests about the speaker's message and state of mind, consistent with the verdict above. Then provide 3-6 concise bullet "key reasons" (one short sentence each, in Spanish), each tying a specific quoted phrase to what it signals.`
        : `Write a clear, plain-English explanation. Structure it as 3-5 short paragraphs. Do NOT just repeat the raw indicator list — instead, for EACH triggered indicator:
    1. Name the indicator (by its name, not its number).
    2. Quote the EXACT phrase, sentence, or wording from the analyzed text that triggered it (use quotation marks).
    3. Explain in plain English what that specific wording typically signals about the speaker's likely intent (evasion, manipulation, over-compensation, inconsistency, defensiveness, gaslighting, etc.), and why it matters in THIS context.
    Then give an overall read on what the combined pattern suggests about the speaker's message and state of mind, consistent with the verdict above. Then provide 3-6 concise bullet "key reasons" (one short sentence each), each tying a specific quoted phrase to what it signals.

    ANGELA TONE — "in a vernacular" aside:
    When appropriate (not on every explanation — only when a triggered marker is best understood by translating the manipulator's wording into plain, everyday speech), insert a short aside that opens with the exact phrase "in a vernacular" and then restates what the speaker's words really mean in the warm, maternal, blunt "Angela" voice. The Angela voice is warm and protective toward the reader but scalpel-sharp and witty toward the manipulator: informal, lowercase-leaning, colloquial, with trailing ellipses (.....) and a kiss-signature (xxxx) at the end of the aside. Example shape: "in a vernacular — what they're really sayin' here is [plain translation]..... they think a sweet tone hides the slip, bless 'em. xxxx". Keep the aside to 1-2 sentences, place it naturally right after the indicator it explains, and do not force one where it does not fit.`;

    const prompt = `You are a deception-analysis expert for the "Lies Buster" app. ${stance}

    The deterministic engine flagged these specific linguistic/behavioral indicators:
    ${triggered.join("\n")}

    Analyzed text:
    """
    ${text.slice(0, 4000)}
    """

    ${langInstruction}`;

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