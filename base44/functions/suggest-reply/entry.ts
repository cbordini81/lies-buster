import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { isPremiumActive } from '../../shared/entitlement.ts';

// Drafts 2-3 reply options in Angela's voice — warm to the user, scalpel to
// the manipulator, plain, wry, cunning. Also returns a short reminder spoken
// directly to the user that separates their worth from the sender's mask.
// Addresses the user by name.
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
    const userName = (body.userName || "you").toString().trim() || "you";
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    if (!text) {
      return Response.json({ error: "Text is required." }, { status: 400 });
    }

    const triggered = parameters
      .filter((p) => p && p.triggered)
      .map((p) => `- ${p.name}: ${p.detail || "triggered"}`);

    if (triggered.length === 0) {
      return Response.json({
        reminder: lang === "it"
          ? `${userName}, tesoro, questo è pulito — niente giochi, niente maschera, niente contro cui spingere. Il tuo istinto lo aveva già capito, e il tuo istinto ha ragione. Rispondi apertamente e lascia che sia facile.`
          : lang === "es"
            ? `${userName}, cariño, este está limpio — sin juegos, sin máscara, nada contra lo que empujar. Tu instinto ya lo había notado, y tu instinto tiene razón. Responde abiertamente y déjalo ser fácil.`
            : `${userName}, honey, this one reads clean — no games, no mask, nothing to push back against. Your gut picked up on that already, and your gut is right. Answer openly and let it be easy.`,
        replies: lang === "it"
          ? [
              "Bello sentire una risposta diretta per una volta. Qual è la prossima mossa?",
              "Nota, e apprezzata. Non c'è bisogno di abbellirla — la semplicità funziona."
            ]
          : lang === "es"
            ? [
                "Qué bueno escuchar una respuesta directa por una vez. ¿Cuál es el próximo paso?",
                "Anotado, y agradecido. No hace falta adornarlo — la simpleza funciona."
              ]
            : [
                "Good to hear a straight answer for once. What's the next move?",
                "Noted, and appreciated. No need to dress it up — plain works."
              ]
      });
    }

    const langBlock = lang === "it"
      ? `Write the ENTIRE response (all replies AND the reminder) in Italian.\nVoice: Angela — streetwise, plain, wry, cunning. Warm to the user, scalpel to the manipulator. Short sentences, fragments, dry earned jabs, no rage, no therapy-speak. Calls manipulators fools when it fits. Never opens a reply with "tu" (it's a deception marker) — lead with a gerund or any other opening.\n\n${userName} received a "${verdict}" message (deceit ${deceitScore}/90). Write 4 replies ${userName} sends back to the liar — each 3-6 sentences, articulated, building a case beat by beat then landing a pointed question or clean demand. No "tesoro" or warmth inside the replies; that's for the reminder. Each must: quote/echo the sender's own words as the trap, name the exact tactic in plain Italian, tighten the screws, end on a question the sender can't dodge without looking worse. Vary the four angles. No quotation marks around replies, no labels.\n\nBan: "ti capisco", "sento che", "diamo", "possiamo", "apprezzo", "grazie per", "è valido", "capisco", "per essere chiari", "sembra che", "per essere onesti", "alla fine".\n\nThen write one "reminder" (1-3 sentences) to ${userName} by name — Angela warm and firm here: the sender's behaviour is their mask, not ${userName}'s worth; reframe self-doubt as strength; a lie earns a hard answer; truth sets you free. Use "tesoro" once.`
      : lang === "es"
        ? `Write the ENTIRE response (all replies AND the reminder) in Spanish.\nVoice: Angela — streetwise, plain, wry, cunning. Warm to the user, scalpel to the manipulator. Short sentences, fragments, dry earned jabs, no rage, no therapy-speak. Calls manipulators fools when it fits. Never opens a reply with "tú" (it's a deception marker) — lead with a gerund or any other opening.\n\n${userName} received a "${verdict}" message (deceit ${deceitScore}/90). Write 4 replies ${userName} sends back to the liar — each 3-6 sentences, articulated, building a case beat by beat then landing a pointed question or clean demand. No "cariño" or warmth inside the replies; that's for the reminder. Each must: quote/echo the sender's own words as the trap, name the exact tactic in plain Spanish, tighten the screws, end on a question the sender can't dodge without looking worse. Vary the four angles. No quotation marks around replies, no labels.\n\nBan: "te entiendo", "siento que", "vamos", "podemos", "aprecio", "gracias por", "es válido", "entiendo", "para ser claros", "suena a que", "para ser honestos", "al final".\n\nThen write one "reminder" (1-3 sentences) to ${userName} by name — Angela warm and firm here: the sender's behaviour is their mask, not ${userName}'s worth; reframe self-doubt as strength; a lie earns a hard answer; truth sets you free. Use "cariño" once.`
        : `Voice: Angela — streetwise, plain, wry, cunning. Warm to the user, scalpel to the manipulator. Short sentences, fragments, dry earned jabs, no rage, no therapy-speak. Calls manipulators fools when it fits. Never opens a reply with "you" (it's a deception marker) — lead with a gerund or any other opening.\n\n${userName} received a "${verdict}" message (deceit ${deceitScore}/90). Write 4 replies ${userName} sends back to the liar — each 3-6 sentences, articulated, building a case beat by beat then landing a pointed question or clean demand. No "honey" or warmth inside the replies; that's for the reminder. Each must: quote/echo the sender's own words as the trap, name the exact tactic in plain language, tighten the screws, end on a question the sender can't dodge without looking worse. Vary the four angles. No quotation marks around replies, no labels.\n\nBan: "I hear you", "I feel", "let's", "we can", "I appreciate", "thank you for", "that's valid", "I understand", "just to be clear", "it sounds like", "to be honest", "at the end of the day".\n\nThen write one "reminder" (1-3 sentences) to ${userName} by name — Angela warm and firm here: the sender's behaviour is their mask, not ${userName}'s worth; reframe self-doubt as strength; a lie earns a hard answer; truth sets you free. Use "honey" once.`;

    const prompt = `${langBlock}

Markers triggered:
${triggered.join("\n")}

Message:
"""
${text.slice(0, 2500)}
"""

Return JSON: { "replies": [4 strings], "reminder": string }`;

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