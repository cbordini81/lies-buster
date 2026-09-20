// 78-card Rider-Waite tarot deck with upright & reversed keywords.
// Used for drawing spreads; the LLM interprets the cards in context of the question.

const MAJOR = [
  { name: "The Fool", upright: "new beginnings, innocence, spontaneity, leap of faith", reversed: "recklessness, risk-taking, hesitation, naivety" },
  { name: "The Magician", upright: "manifestation, willpower, skill, resourcefulness", reversed: "manipulation, poor planning, untapped talents, deceit" },
  { name: "The High Priestess", upright: "intuition, mystery, subconscious, inner voice", reversed: "secrets, disconnection from intuition, withdrawal, hidden agendas" },
  { name: "The Empress", upright: "abundance, nurturing, fertility, nature", reversed: "dependence, smothering, emptiness, neglect" },
  { name: "The Emperor", upright: "authority, structure, control, fatherhood", reversed: "domination, rigidity, inflexibility, lack of discipline" },
  { name: "The Hierophant", upright: "tradition, convention, spiritual wisdom, guidance", reversed: "rebellion, unconventional, freedom, poor counsel" },
  { name: "The Lovers", upright: "love, harmony, choices, values alignment", reversed: "disharmony, imbalance, misalignment of values, difficult choices" },
  { name: "The Chariot", upright: "determination, willpower, victory, control", reversed: "lack of direction, aggression, scattered energy, defeat" },
  { name: "Strength", upright: "courage, inner strength, patience, compassion", reversed: "self-doubt, weakness, insecurity, raw emotion" },
  { name: "The Hermit", upright: "introspection, solitude, inner guidance, reflection", reversed: "isolation, loneliness, withdrawal, lost direction" },
  { name: "Wheel of Fortune", upright: "cycles, fate, change, turning point", reversed: "bad luck, resistance to change, setbacks, breaking the cycle" },
  { name: "Justice", upright: "fairness, truth, cause and effect, law", reversed: "unfairness, accountability, dishonesty, imbalance" },
  { name: "The Hanged Man", upright: "surrender, letting go, new perspective, pause", reversed: "stalling, resistance, indecision, stagnation" },
  { name: "Death", upright: "transformation, endings, transition, release", reversed: "resistance to change, stagnation, holding on, decay" },
  { name: "Temperance", upright: "balance, moderation, patience, harmony", reversed: "imbalance, excess, impatience, re-alignment needed" },
  { name: "The Devil", upright: "bondage, addiction, materialism, attachment", reversed: "release, freedom, reclaiming power, breaking chains" },
  { name: "The Tower", upright: "sudden change, upheaval, revelation, awakening", reversed: "averting disaster, resisting change, fear of change, delayed destruction" },
  { name: "The Star", upright: "hope, faith, renewal, inspiration", reversed: "despair, discouragement, lack of faith, disconnection" },
  { name: "The Moon", upright: "illusion, intuition, dreams, uncertainty", reversed: "release of fear, clarity, truth revealed, confusion lifting" },
  { name: "The Sun", upright: "joy, success, positivity, vitality", reversed: "temporary depression, lack of success, delayed joy, pessimism" },
  { name: "Judgement", upright: "rebirth, reckoning, awakening, renewal", reversed: "self-doubt, refusal of the call, harsh judgement, regret" },
  { name: "The World", upright: "completion, achievement, fulfilment, wholeness", reversed: "incompletion, delays, loose ends, lack of closure" },
];

const SUITS = {
  Wands: { theme: "passion, energy, action, creativity, willpower", element: "fire" },
  Cups: { theme: "emotion, relationships, love, intuition, connection", element: "water" },
  Swords: { theme: "intellect, conflict, communication, truth, challenge", element: "air" },
  Pentacles: { theme: "material world, work, finances, stability, body", element: "earth" },
};

const RANKS = [
  { rank: "Ace", meaning: "new opportunity, spark, potential" },
  { rank: "Two", meaning: "balance, partnership, decision, duality" },
  { rank: "Three", meaning: "expansion, collaboration, growth, expression" },
  { rank: "Four", meaning: "stability, foundation, pause, consolidation" },
  { rank: "Five", meaning: "conflict, loss, change, challenge" },
  { rank: "Six", meaning: "harmony, reciprocity, support, transition" },
  { rank: "Seven", meaning: "reflection, assessment, strategy, inner work" },
  { rank: "Eight", meaning: "movement, momentum, change, power" },
  { rank: "Nine", meaning: "culmination, near completion, independence, resilience" },
  { rank: "Ten", meaning: "completion, burden, transition, fulfilment" },
  { rank: "Page", meaning: "new beginnings, curiosity, message, learning" },
  { rank: "Knight", meaning: "action, pursuit, questing, movement" },
  { rank: "Queen", meaning: "mastery, nurturing, presence, embodiment" },
  { rank: "King", meaning: "authority, leadership, mastery, command" },
];

function buildDeck() {
  const deck = MAJOR.map((c, i) => ({
    id: i + 1,
    name: c.name,
    arcana: "Major",
    upright: c.upright,
    reversed: c.reversed,
  }));
  let id = 23;
  for (const [suit, info] of Object.entries(SUITS)) {
    for (const r of RANKS) {
      deck.push({
        id: id++,
        name: `${r.rank} of ${suit}`,
        arcana: "Minor",
        suit,
        upright: `${r.meaning} — ${info.theme}`,
        reversed: `blocked or inverted ${r.meaning} — challenges in ${info.theme}`,
      });
    }
  }
  return deck;
}

export const TAROT_DECK = buildDeck();

// Spread definitions: label, count, position names.
export const SPREADS = {
  one: { label: "Single Card", count: 1, positions: ["The Card"] },
  three: {
    label: "Three Card Spread",
    count: 3,
    positions: ["Past", "Present", "Future"],
  },
  celtic: {
    label: "Celtic Cross",
    count: 10,
    positions: [
      "1. The Heart of the Matter",
      "2. The Crossing (what challenges it)",
      "3. The Foundation (unconscious roots)",
      "4. The Recent Past",
      "5. Goals & Conscious Focus",
      "6. The Near Future",
      "7. Your Self / How you see yourself",
      "8. Environment / How others see you",
      "9. Hopes & Fears",
      "10. The Outcome",
    ],
  },
};

// Draws `count` unique cards, each with a random orientation (upright/reversed).
// Deterministic given a seed so the same question+spread yields the same draw.
export function drawCards(count, seed) {
  const rng = mulberry32(seed);
  const deck = [...TAROT_DECK];
  // Fisher-Yates shuffle with rng
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck.slice(0, count).map((card) => {
    const reversed = rng() < 0.5;
    return {
      name: card.name,
      arcana: card.arcana,
      suit: card.suit || null,
      orientation: reversed ? "reversed" : "upright",
      meaning: reversed ? card.reversed : card.upright,
    };
  });
}

// Simple string hash → 32-bit int seed.
export function seedFromString(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) {
    h = Math.imul(h ^ str.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return (h >>> 0) || 1;
}

function mulberry32(a) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}