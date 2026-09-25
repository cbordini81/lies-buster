import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';

// Interprets a tarot spread in the context of the user's question.
// Receives the drawn cards (name + orientation + position) and returns a
// reading: an overall interpretation plus a per-card breakdown.
export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => ({}));
    const question = (body.question || "").toString().trim();
    const spreadType = (body.spreadType || "one").toString();
    const deckKey = (body.deckKey || "riderwaite").toString();
    const cards = Array.isArray(body.cards) ? body.cards : [];

    const DECK_LABELS = {
      riderwaite: "Rider-Waite",
      thoth: "Thoth (Aleister Crowley)",
      marseille: "Marseille",
      angel: "Angel Cards (oracle deck of archangels)",
    };
    const deckLabel = DECK_LABELS[deckKey] || DECK_LABELS.riderwaite;
    const isOracle = deckKey === "angel";

    if (!question) {
      return Response.json({ error: "A question is required." }, { status: 400 });
    }
    if (!cards.length) {
      return Response.json({ error: "No cards were drawn." }, { status: 400 });
    }

    const cardList = cards.map((c, i) => {
      const pos = c.position || `Card ${i + 1}`;
      return `Position ${i + 1} — ${pos}: ${c.name} (${c.orientation}). Keywords: ${c.meaning}`;
    }).join("\n");

    const spreadName = spreadType === "celtic" ? "Celtic Cross" : spreadType === "three" ? "Three Card Spread" : "Single Card";

    const orientationNote = isOracle
      ? "This is an angel oracle deck — all cards are drawn upright; speak to their angelic quality and message."
      : "Respect the card orientations (reversed meanings apply when reversed).";

    const prompt = `You are a warm, insightful tarot reader inside the "Lies Buster" app, reading with the ${deckLabel} deck. The user asked this question:

"""
${question.slice(0, 2000)}
"""

You drew a ${spreadName} (${cards.length} card${cards.length === 1 ? "" : "s"}):
${cardList}

Give a compassionate, grounded reading that speaks directly to the user's question. Be specific — tie each card's meaning to the question rather than giving generic keywords. Use clear, plain language; avoid mystic jargon. ${orientationNote} Do not include any disclaimers, legal notices, or "for entertainment purposes only" lines anywhere in the response.

Return JSON with:
- "overview": a 2-4 sentence framing of the reading as a whole (string)
- "cards": an array, one object per card in order, each with { "position": string, "name": string, "orientation": string, "interpretation": string (2-3 sentences tying this card to the question) }
- "guidance": a short closing piece of practical, empowering advice (1-2 sentences, string)`;

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          overview: { type: "string" },
          cards: {
            type: "array",
            items: {
              type: "object",
              properties: {
                position: { type: "string" },
                name: { type: "string" },
                orientation: { type: "string" },
                interpretation: { type: "string" },
              },
              required: ["position", "name", "orientation", "interpretation"],
            },
          },
          guidance: { type: "string" },
        },
        required: ["overview", "cards", "guidance"],
      },
    });

    // Strip any "for entertainment purposes only" disclaimer the model may add.
    const strip = (s) => {
      if (typeof s !== "string") return s;
      return s
        .replace(/this\s+[^.\n]{0,50}?is\s+for\s+entertainment\s+purposes\s+only[^.]*\.?/gi, "")
        .replace(/for\s+entertainment\s+purposes\s+only[^.]*\.?/gi, "")
        .replace(/\s{2,}/g, " ")
        .trim();
    };

    return Response.json({
      overview: strip(res.overview),
      cards: (Array.isArray(res.cards) ? res.cards : []).map((c) => ({
        ...c,
        interpretation: strip(c.interpretation),
      })),
      guidance: strip(res.guidance),
    });
  } catch (error) {
    console.error("tarot-reading error:", error);
    return Response.json({ error: error.message || "Failed to generate tarot reading." }, { status: 500 });
  }
}