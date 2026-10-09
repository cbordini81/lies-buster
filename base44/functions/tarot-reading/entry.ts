import { createClientFromRequest } from 'npm:@base44/sdk@0.8.44';
import { isPremiumActive } from '../../shared/entitlement.ts';

// Interprets a tarot spread in the context of the user's question.
// Receives the drawn cards (name + orientation + position) and returns a
// reading: an overall interpretation plus a per-card breakdown.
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
    const question = (body.question || "").toString().trim();
    const spreadType = (body.spreadType || "one").toString();
    const deckKey = (body.deckKey || "riderwaite").toString();
    const cards = Array.isArray(body.cards) ? body.cards : [];
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    const DECK_LABELS = {
      riderwaite: "Marcello",
      thoth: "Magic Luna",
      marseille: "Aunty Jenny",
      angel: "Orion",
    };
    const deckLabel = DECK_LABELS[deckKey] || DECK_LABELS.riderwaite;
    const isOracle = deckKey === "angel";

    // Each deck speaks in its own distinct voice.
    const DECK_VOICES = {
      riderwaite: "Read in a PRACTICAL, down-to-earth voice. Offer concrete, actionable advice the user can apply today — name specific steps, choices, and grounded counsel. Treat the cards as a mirror of everyday life and decisions.",
      thoth: "Read in a SEXY, SULTRY voice with a very DISTINCTIVE sense of humour — playful, flirtatious, and a little wicked, yet still genuinely insightful. Tease the user with a knowing smirk, deliver the cards' hard truths with a wink and a velvet touch, and let your wit cut through any self-deception the question is hiding. Speak of energy, transformation, destiny, and the deeper unseen forces at work — but make it feel like a secret shared between lovers at midnight, not a lecture. Be magnetic, never clinical; be daring, never cruel. Your charm is the doorway through which the real wisdom lands.",
      marseille: "Read in the voice of a LOVING, CARING, PROTECTIVE GRANDMOTHER. Speak to the user as a beloved grandchild — warm, tender, endlessly reassuring, and fiercely protective. Wrap every insight in compassion and unconditional love. Remind the user, gently and often, that they are worthy of love just as they are, that self-love is the foundation of everything, and that no matter how hard or hopeless things seem right now, they DO work out in the end. Even the hardest cards are framed as a grandmother's reassurance: 'this will pass, dear, and you will be held through it.' Find the light, the lesson, and the hope in every card. Be soothing, never clinical or detached.",
      angel: "Read in the voice of a TRUE SHAMAN — a spiritual guide who walks between worlds, rooted in the occult and the most ANCIENT traditions of humanity. Speak with a FUTURISTIC, visionary tone that bridges the ancient and the yet-to-come: star wisdom, cosmic memory, ancestral knowing, and the unfolding destiny of the soul. Draw on esoteric, hermetic, and indigenous mystery traditions — spirit journeys, sacred fire, the medicine of the heavens, the language of the stars. Each message should feel like a transmission from the otherworld: prophetic, otherworldly, and alive with ancient power, yet pointing forward to the user's unfolding path. Be mystical and transcendent, not merely comforting — invoke the sacred, the cosmic, and the timeless.",
    };
    const deckVoice = DECK_VOICES[deckKey] || DECK_VOICES.riderwaite;

    // Deck-specific overview framing. Marcello opens with a warm, personal address.
    const DECK_OVERVIEW = {
      riderwaite: `The overview MUST begin with the exact phrase "My darling" (in the response language: "My darling" for English, "Mia cara" for a woman or "Mio caro" for a man in Italian, "Mi querida" for a woman or "Mi querido" for a man in Spanish). Read the user's question carefully to infer whether the reading concerns a man or a woman, and adjust all pronouns accordingly (he/him/his or she/her/hers). Write the overview as a warm, personal, detailed paragraph of 4-6 sentences that speaks directly to the user, names what the cards are saying about their specific situation, and sets up the card-by-card breakdown. Make it feel like Marcello is talking directly to them.`,
      thoth: `The overview MUST begin with a sultry, flirtatious opening — "Well, well" or "Mmm, let's see what the cards are whispering" (in the response language: "Well, well" for English, "Mmh, vediamo cosa sussurrano le carte" for Italian, "Mmm, veamos lo que susurran las cartas" for Spanish). Read the user's question carefully to infer whether the reading concerns a man or a woman, and adjust all pronouns accordingly (he/him/his or she/her/hers). Write the overview as a seductive, witty paragraph of 4-6 sentences that draws the user in like a secret shared at midnight — tease out the central tension in their question with a knowing smirk, name what the cards are really saying beneath the surface, and hint at the deeper karmic and energetic patterns at play. Let your humour sparkle and your insight bite, but keep the user enchanted rather than scolded. Set up the card-by-card breakdown like the reveal of a delicious secret.`,
      marseille: `The overview MUST begin with a warm grandmotherly greeting — "My dear one" (in the response language: "My dear one" for English, "Piccola mia" for a woman or "Piccolo mio" for a man in Italian, "Mi pequeño" for a man or "Mi pequeña" for a woman in Spanish). Read the user's question carefully to infer whether the reading concerns a man or a woman, and adjust all pronouns accordingly. Write the overview as a tender, comforting paragraph of 4-6 sentences that speaks to the user like a grandmother who loves them unconditionally — acknowledge their worry with compassion, reassure them that they are worthy and loved, and promise that whatever the cards show, things will work out in the end. Set up the card-by-card breakdown with warmth and hope.`,
      angel: `The overview MUST begin with a shamanic invocation — "Welcome, seeker of the ancient path" (in the response language: "Welcome, seeker of the ancient path" for English, "Benvenuto, cercatore dell'antico sentiero" for a man or "Benvenuta, cercatrice dell'antico sentiero" for a woman in Italian, "Bienvenido, buscador del camino antiguo" for a man or "Bienvenida, buscadora del camino antiguo" for a woman in Spanish). Read the user's question carefully to infer whether the reading concerns a man or a woman, and adjust all pronouns accordingly. Write the overview as a visionary, shamanic paragraph of 4-6 sentences that opens the sacred space of the reading — speak of the spirits, the stars, and the ancient forces gathering around the user's question, and frame the cards as a transmission from the otherworld that bridges ancient wisdom and the user's unfolding destiny.`,
    };
    const deckOverview = DECK_OVERVIEW[deckKey] || DECK_OVERVIEW.riderwaite;

    // ---------- Follow-up mode ----------
    // After a full reading, the user may ask one follow-up question and draw
    // one more card. Here we interpret that single card in the context of the
    // original reading and the new question.
    if (body.followUp) {
      const followUpQuestion = (body.followUpQuestion || "").toString().trim();
      const followUpCard = body.card && typeof body.card === "object" ? body.card : null;
      const prevOverview = (body.context?.overview || "").toString();
      const prevCards = Array.isArray(body.context?.cards) ? body.context.cards : [];
      const prevGuidance = (body.context?.guidance || "").toString();

      if (!followUpQuestion) {
        return Response.json({ error: "A follow-up question is required." }, { status: 400 });
      }
      if (!followUpCard || !followUpCard.name) {
        return Response.json({ error: "No follow-up card was drawn." }, { status: 400 });
      }

      const prevCardList = prevCards.map((c, i) =>
        `${i + 1}. ${c.name || "?"} (${c.orientation || "?"})${c.position ? ` — ${c.position}` : ""}`
      ).join("\n");

      const orientationNote = isOracle
        ? "This is an angel oracle deck — all cards are drawn upright; speak to its angelic quality and message."
        : "Respect the card orientation (reversed meanings apply when reversed).";

      const followUpPrompt = `You are a warm, insightful tarot reader inside the "Lies Buster" app, reading with the ${deckLabel} deck. The user already received a full reading and now asks ONE follow-up question.

ORIGINAL QUESTION:
"""
${question.slice(0, 1500)}
"""

ORIGINAL READING:
Overview: ${prevOverview.slice(0, 1200)}
Cards:
${prevCardList}
Guidance: ${prevGuidance.slice(0, 800)}

FOLLOW-UP QUESTION:
"""
${followUpQuestion.slice(0, 1500)}
"""

ONE MORE CARD WAS DRAWN:
${followUpCard.name} (${followUpCard.orientation || "upright"}). Keywords: ${followUpCard.meaning || ""}

Interpret this single new card as a direct answer to the follow-up question, building on the original reading. Be specific — tie the card's meaning to the follow-up question and the context of the original spread. Use clear, plain language. ${orientationNote} ${deckVoice} ${lang === "it" ? "Write the ENTIRE response in Italian." : lang === "es" ? "Write the ENTIRE response in Spanish." : ""} Do not include any disclaimers, legal notices, or "for entertainment purposes only" lines anywhere in the response.

Return JSON with:
- "interpretation": a 3-5 sentence interpretation of this card as the answer to the follow-up question (string)`;

      const followUpRes = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: followUpPrompt,
        response_json_schema: {
          type: "object",
          properties: {
            interpretation: { type: "string" },
          },
          required: ["interpretation"],
        },
      });

      const stripFollowUp = (s) => {
        if (typeof s !== "string") return s;
        return s
          .replace(/this\s+[^.\n]{0,50}?is\s+for\s+entertainment\s+purposes\s+only[^.]*\.?/gi, "")
          .replace(/for\s+entertainment\s+purposes\s+only[^.]*\.?/gi, "")
          .replace(/\s{2,}/g, " ")
          .trim();
      };

      return Response.json({
        card: {
          name: followUpCard.name,
          orientation: followUpCard.orientation || "upright",
          meaning: followUpCard.meaning || "",
          artwork: followUpCard.artwork || null,
          arcana: followUpCard.arcana || null,
          suit: followUpCard.suit || null,
        },
        interpretation: stripFollowUp(followUpRes.interpretation),
      });
    }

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

Give a compassionate reading that speaks directly to the user's question. Be specific — tie each card's meaning to the question rather than giving generic keywords. Use clear, plain language. ${orientationNote} ${deckVoice} ${deckOverview} ${lang === "it" ? "Write the ENTIRE response (overview, all card interpretations, and guidance) in Italian." : lang === "es" ? "Write the ENTIRE response (overview, all card interpretations, and guidance) in Spanish." : ""} Do not include any disclaimers, legal notices, or "for entertainment purposes only" lines anywhere in the response.

Return JSON with:
- "overview": the overview paragraph as described above (string)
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