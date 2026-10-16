// Tarot / oracle decks supported by the Lies Buster Tarot feature.
// Each deck exports a list of cards with name + upright/reversed keywords.
// drawCards(deckKey, count) freshly shuffles unique cards with orientation.
import marcelloArtwork from "@/components/tarot/marcelloArtwork";
import thothArtwork from "@/components/tarot/thothArtwork";
import marseilleArtwork from "@/components/tarot/marseilleArtwork";
import angelArtwork from "@/components/tarot/angelArtwork";
import randomIndex from "@/components/tarot/randomIndex";

// ---------- Rider-Waite (classic) ----------
const RW_MAJOR = [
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

const RW_SUITS = {
  Wands: { theme: "passion, energy, action, creativity, willpower", element: "fire" },
  Cups: { theme: "emotion, relationships, love, intuition, connection", element: "water" },
  Swords: { theme: "intellect, conflict, communication, truth, challenge", element: "air" },
  Pentacles: { theme: "material world, work, finances, stability, body", element: "earth" },
};

const RW_RANKS = [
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

// ---------- Thoth (Aleister Crowley) ----------
const THOTH_MAJOR = [
  { name: "The Fool", upright: "the divine spark, innocence, infinite possibility", reversed: "folly, foolish risk, spiritual negligence" },
  { name: "The Magus", upright: "will, intelligence, skill, communication, mercury", reversed: "manipulation, deceit, misuse of power" },
  { name: "The Priestess", upright: "intuition, mystery, the subconscious, lunar wisdom", reversed: "secrecy, illusion, disconnection from inner voice" },
  { name: "The Empress", upright: "creation, abundance, Venusian love, fertility", reversed: "stagnation, smothering, possessiveness" },
  { name: "The Emperor", upright: "structure, authority, order, Aries power", reversed: "tyranny, rigidity, domination" },
  { name: "The Hierophant", upright: "tradition, teaching, spiritual order, Taurus", reversed: "dogma, rebellion, false guidance" },
  { name: "The Lovers", upright: "union, choice, alchemy of opposites, Gemini", reversed: "disunion, indecision, broken values" },
  { name: "The Chariot", upright: "victory through will, focused force, Cancer", reversed: "defeat, scattered will, loss of control" },
  { name: "Adjustment", upright: "balance, truth, cosmic justice, Libra", reversed: "injustice, imbalance, dishonesty" },
  { name: "The Hermit", upright: "introspection, inner light, solitude, Virgo", reversed: "isolation, withdrawal, stagnation" },
  { name: "Fortune", upright: "cycles, destiny, Jupiter's turning wheel", reversed: "resisting change, bad luck, stagnation" },
  { name: "Lust", upright: "vital strength, passion, creative power, Leo", reversed: "weakness, suppressed desire, shame" },
  { name: "The Hanged Man", upright: "surrender, new perspective, spiritual suspension", reversed: "stalling, martyrdom, resistance" },
  { name: "Death", upright: "transformation, the scythe, necessary ending", reversed: "clinging, decay, fear of change" },
  { name: "Art", upright: "alchemy, synthesis, balance of opposites, Sagittarius", reversed: "discord, imbalance, failed union" },
  { name: "The Devil", upright: "bondage, materialism, the goat of lust, Capricorn", reversed: "liberation, breaking chains, reclaiming power" },
  { name: "The Tower", upright: "sudden disruption, revelation, breaking false structures", reversed: "averting disaster, fear of upheaval" },
  { name: "The Star", upright: "hope, inspiration, Aquarian vision, spiritual renewal", reversed: "despair, disconnection, lost faith" },
  { name: "The Moon", upright: "illusion, the unconscious, shifting tides, Pisces", reversed: "clarity emerging, fear lifting, truth surfacing" },
  { name: "The Sun", upright: "radiance, joy, conscious clarity, the child self", reversed: "clouded joy, delayed success, ego inflation" },
  { name: "The Aeon", upright: "the new age, spiritual rebirth, final judgement", reversed: "refusing the call, regret, spiritual delay" },
  { name: "The Universe", upright: "completion, the dance of creation, wholeness", reversed: "incompletion, loose ends, lack of closure" },
];

const THOTH_SUITS = {
  Wands: { theme: "fire, will, action, passion, creativity" },
  Cups: { theme: "water, emotion, love, receptivity, intuition" },
  Swords: { theme: "air, intellect, conflict, thought, discernment" },
  Disks: { theme: "earth, body, work, money, manifestation" },
};

const THOTH_COURT = [
  { rank: "Knight", meaning: "active force, questing energy of the element" },
  { rank: "Queen", meaning: "receptive power, nurturing embodiment of the element" },
  { rank: "Prince", meaning: "intellectual, airy expression of the element" },
  { rank: "Princess", meaning: "earthy, manifesting throne of the element" },
];

// ---------- Marseille (traditional French pip deck) ----------
const MARSEILLE_MAJOR = RW_MAJOR.map((c) => ({ ...c })); // same archetypal names

const MARSEILLE_SUITS = {
  Bâtons: { theme: "fire, enterprise, vitality, growth, will" },
  Coupes: { theme: "water, emotion, love, relationships, feeling" },
  Épées: { theme: "air, intellect, conflict, justice, the mind" },
  Deniers: { theme: "earth, money, work, the material world, stability" },
};

const MARSEILLE_COURT = [
  { rank: "Valet", meaning: "messenger, youth, new impulse of the suit" },
  { rank: "Cavalier", meaning: "movement, quest, active pursuit of the suit" },
  { rank: "Reine", meaning: "queenly presence, mastery of the suit" },
  { rank: "Roi", meaning: "authority, command, full power of the suit" },
];

// ---------- Angel Cards (oracle deck — no reversals) ----------
const ANGEL_CARDS = [
  { name: "Archangel Michael", upright: "protection, courage, truth, cutting away fear", reversed: "withheld protection, fear blocking courage" },
  { name: "Archangel Raphael", upright: "healing, physical & emotional wellness, guidance", reversed: "neglected healing, blocked recovery" },
  { name: "Archangel Gabriel", upright: "communication, messages, conception, new beginnings", reversed: "silenced voice, blocked expression" },
  { name: "Archangel Uriel", upright: "wisdom, illumination, ideas, peace of mind", reversed: "mental confusion, dimmed insight" },
  { name: "Archangel Chamuel", upright: "love, relationships, finding what is lost, peace", reversed: "discord, separation, feeling unloved" },
  { name: "Archangel Jophiel", upright: "beauty, creativity, positive thoughts, clear space", reversed: "negativity, cluttered mind" },
  { name: "Archangel Zadkiel", upright: "mercy, forgiveness, memory, transmutation", reversed: "resentment, unforgiveness, forgetfulness" },
  { name: "Archangel Metatron", upright: "spiritual growth, children, sacred geometry, alignment", reversed: "misalignment, neglect of inner work" },
  { name: "Archangel Sandalphon", upright: "prayer, music, grounding, earth connection", reversed: "prayers feeling unheard, disconnection" },
  { name: "Archangel Raziel", upright: "secrets, esoteric wisdom, manifesting, magic", reversed: "hidden knowledge withheld, confusion" },
  { name: "Archangel Haniel", upright: "grace, lunar cycles, intuition, joy", reversed: "loss of grace, emotional turbulence" },
  { name: "Archangel Ariel", upright: "nature, courage, abundance, the lion's strength", reversed: "scarcity, fear, disconnection from nature" },
  { name: "Archangel Azrael", upright: "comfort in grief, transitions, angel of death's peace", reversed: "unprocessed grief, fear of endings" },
  { name: "Archangel Jeremiel", upright: "life review, mercy, positive change, reflection", reversed: "stuck in the past, harsh self-judgement" },
  { name: "Archangel Nathaniel", upright: "passion, purification, divine fire, transformation", reversed: "burnout, suppressed passion" },
  { name: "Archangel Raguel", upright: "justice, harmony in relationships, fairness", reversed: "injustice, relational discord" },
  { name: "Archangel Sariel", upright: "guidance, divine order, clarity of purpose", reversed: "aimlessness, confusion of purpose" },
  { name: "Archangel Remiel", upright: "hope, divine visions, awakening, resurrection", reversed: "despair, lost hope" },
  { name: "Guardian Angel", upright: "your personal protector, comfort, safe passage", reversed: "feeling unprotected, fear of the unknown" },
  { name: "Angel of Love", upright: "open heart, self-love, attracting love", reversed: "closed heart, fear of vulnerability" },
  { name: "Angel of Peace", upright: "inner calm, resolution, serenity", reversed: "turmoil, unrest, conflict" },
  { name: "Angel of Hope", upright: "optimism, light ahead, renewed faith", reversed: "despair, loss of faith" },
  { name: "Angel of Joy", upright: "delight, gratitude, lightness of being", reversed: "heaviness, sorrow" },
  { name: "Angel of Healing", upright: "restoration, wholeness, soothing energy", reversed: "wound unhealed, neglect of self-care" },
  { name: "Angel of Abundance", upright: "flow, prosperity, generous giving & receiving", reversed: "scarcity, blocked flow" },
  { name: "Angel of Clarity", upright: "clear seeing, truth, mental light", reversed: "confusion, fog, deception" },
  { name: "Angel of Courage", upright: "brave heart, stepping forward, fearlessness", reversed: "timidity, avoidance" },
  { name: "Angel of Patience", upright: "divine timing, trust, waiting with grace", reversed: "frustration, rushing" },
  { name: "Angel of Forgiveness", upright: "release, mercy, freeing the heart", reversed: "holding on, resentment" },
  { name: "Angel of Protection", upright: "shielded, safe, watched over", reversed: "feeling exposed, fear" },
  { name: "Angel of Wisdom", upright: "deep knowing, discernment, inner teacher", reversed: "doubt, ignoring guidance" },
  { name: "Angel of Truth", upright: "honesty, authenticity, the real revealed", reversed: "deception, self-betrayal" },
  { name: "Angel of New Beginnings", upright: "fresh start, dawn, second chances", reversed: "stuck, fear of starting" },
  { name: "Angel of Release", upright: "letting go, surrender, freedom", reversed: "clinging, burden" },
  { name: "Angel of Surrender", upright: "trusting the divine, letting go of control", reversed: "control, resistance" },
  { name: "Angel of Faith", upright: "trust, belief, walking forward unseen", reversed: "doubt, fear" },
  { name: "Angel of Light", upright: "illumination, divine presence, guidance", reversed: "darkness, feeling lost" },
  { name: "Angel of Mercy", upright: "compassion, grace, gentle relief", reversed: "harshness, judgement" },
  { name: "Angel of Strength", upright: "inner power, endurance, support", reversed: "weakness, depletion" },
  { name: "Angel of Transformation", upright: "change, becoming, alchemy", reversed: "resistance to change" },
  { name: "Angel of Dreams", upright: "messages from the soul, vision, intuition", reversed: "nightmares, ignored messages" },
  { name: "Angel of Miracles", upright: "unexpected grace, the impossible made possible", reversed: "cynicism, blocked wonder" },
  { name: "Angel of Gratitude", upright: "thankfulness, abundance mindset, blessing", reversed: "ingratitude, lack" },
  { name: "Angel of Compassion", upright: "tenderness, empathy, kindness to self & others", reversed: "coldness, self-criticism" },
];

// ---------- Deck registry ----------
function buildTarotDeck(major, suits, court) {
  const deck = major.map((c, i) => ({
    id: i + 1,
    name: c.name,
    arcana: "Major",
    upright: c.upright,
    reversed: c.reversed,
  }));
  let id = major.length + 1;
  const ranks = [
    { rank: "Ace", meaning: "the pure essence of the suit" },
    { rank: "Two", meaning: "duality, partnership, balance" },
    { rank: "Three", meaning: "expansion, first creation" },
    { rank: "Four", meaning: "stability, foundation" },
    { rank: "Five", meaning: "challenge, change" },
    { rank: "Six", meaning: "harmony, flow" },
    { rank: "Seven", meaning: "reflection, assessment" },
    { rank: "Eight", meaning: "movement, power" },
    { rank: "Nine", meaning: "near completion" },
    { rank: "Ten", meaning: "completion, fulfilment" },
    ...court,
  ];
  for (const [suit, info] of Object.entries(suits)) {
    for (const r of ranks) {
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

export const DECKS = {
  riderwaite: {
    label: "Marcello",
    description: "Let my warm, grounded voice guide you for practical insights",
    artwork: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/09452a786_generated_image.png",
    cards: buildTarotDeck(RW_MAJOR, RW_SUITS, RW_RANKS.slice(10)).map((card) => ({
      ...card,
      artwork: marcelloArtwork(card),
    })),
  },
  thoth: {
    label: "Magic Luna",
    description: "My powers are yours, lets look into the deepest secrets of the soul",
    artwork: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/deff76189_davinci_portrait_of_a_mystical_looking_woman_holding_tarot.png",
    cards: buildTarotDeck(THOTH_MAJOR, THOTH_SUITS, THOTH_COURT).map((card) => ({
      ...card,
      artwork: thothArtwork(card),
    })),
  },
  marseille: {
    label: "Aunty Jenny",
    description: "No matter how bad it seems, we'll find the light together",
    artwork: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/7fbac71e1_generated_image.png",
    cards: buildTarotDeck(MARSEILLE_MAJOR, MARSEILLE_SUITS, MARSEILLE_COURT).map((card) => ({
      ...card,
      artwork: marseilleArtwork(card),
    })),
  },
  angel: {
    label: "Orion",
    description: "The angels and the stars will lead you to your true home",
    artwork: "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/71b45f119_generated_image.png",
    cards: ANGEL_CARDS.map((c, i) => ({ id: i + 1, name: c.name, arcana: "Oracle", upright: c.upright, reversed: c.reversed })).map((card) => ({
      ...card,
      artwork: angelArtwork(card),
    })),
  },
};

export const DECK_OPTIONS = Object.entries(DECKS).map(([key, d]) => ({
  key,
  label: d.label,
  description: d.description,
}));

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

// Draws `count` unique cards, each with an orientation.
// Angel deck draws upright only; tarot decks may be reversed.
export function drawCards(deckKey, count) {
  const deck = (DECKS[deckKey] || DECKS.riderwaite).cards;
  const isOracle = deckKey === "angel";
  const shuffled = [...deck];
  // Fisher-Yates: every remaining card has an equal chance at every position.
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = randomIndex(i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled.slice(0, count).map((card) => {
    // Magic Luna (Thoth) leans upright (~68%, capped at ~7 of 10) so her
    // readings favor the constructive, illuminating side. Aunty Jenny
    // (Marseille) draws even more upright (~80%) — her voice is warm and
    // uplifting, so the deck leans toward the light for her.
    const reversed = isOracle
      ? false
      : deckKey === "thoth"
        ? randomIndex(100) < 32
        : deckKey === "marseille"
          ? randomIndex(100) < 20
          : randomIndex(2) === 1;
    return {
      name: card.name,
      arcana: card.arcana,
      suit: card.suit || null,
      artwork: card.artwork,
      orientation: reversed ? "reversed" : "upright",
      meaning: reversed ? card.reversed : card.upright,
    };
  });
}