// Druidic interpretations of cross-chart (synastry) karmic aspects.
// planetA is the seeker's point, planetB is the other's point.
// Each interpretation speaks to how the two souls meet across the wheel.

const PLANET_ESSENCE = {
  Sun: "vital flame",
  Moon: "well of feeling",
  Mercury: "voice and messenger",
  Venus: "rose of devotion",
  Mars: "iron will and passion",
  Jupiter: "oak of growth and blessing",
  Saturn: "ancient stone of karmic lesson",
  Pluto: "underworld transformer",
  NorthNode: "soul's forward road of destiny",
  SouthNode: "soul's old path of shared past",
  Vertex: "fateful gate of electric encounter",
  PartOfFortune: "lot of mutual fortune",
  Ascendant: "face shown to the world",
  Midheaven: "calling and standing",
  Descendant: "mirror of partnership",
  ImumCoeli: "hidden root",
  Ceres: "grain mother of nurturing",
  Pallas: "wise owl of counsel",
  Juno: "handfast of fidelity",
  Vesta: "hearth flame of devotion",
  Karma: "karmic ledger of debts and duties",
  Valentino: "rose of romantic destiny",
  Destiny: "spindle of shared fate",
  Amour: "tender arrow of the heart's true longing",
  Psyche: "soul's deep wound and its slow becoming",
  Nessus: "dark tutor of obsession and the wound that must be healed",
  Apollo: "radiant arrow of clarity and the far-seeing mind",
  Zeus: "thunder of sovereign power and the law between you",
  Machiavelli: "cunning strategist — the calculation and the hidden hand",
  Maria: "divine feminine vessel of mercy and devotion",
  Mary: "sorrowing mother of compassion and the sacred heart",
  Eros: "primal arrow of desire that pierces and binds",
  Atlantis: "drowned memory of an ancient shared world",
  Aura: "breath-field — the atmosphere the bond exhales",
};

const ASPECT_FRAME = {
  conjunction: (a, b) =>
    `Where your ${a} conjoins their ${b}, the two currents merge into a single stream. This is a fusion of souls — what one carries, the other receives, and the bond is marked here as fated and inseparable. The meeting was written; now it must be lived.`,
  opposition: (a, b) =>
    `Your ${a} faces their ${b} across the wheel. They mirror one another — two halves of the same truth. The bond is taught through polarity; each holds what the other lacks, and the relationship matures in the meeting of opposites.`,
  trine: (a, b) =>
    `Your ${a} trines their ${b} — a river of grace flowing between you. This is a gift of ease, a harmony the old gods wove into your meeting. What flows here asks nothing; it simply blesses the bond.`,
  square: (a, b) =>
    `Your ${a} squares their ${b}, and the friction is a forge. This is the whetstone of the bond — the edges that catch are the edges that teach. The relationship is tempered here, or it is broken; either way, it is made honest.`,
  sextile: (a, b) =>
    `Your ${a} sextiles their ${b} — a quiet offering at the crossroads. The door is open; the bond need only reach out to walk through. It is an opportunity for connection, not a guarantee — the relationship must choose it.`,
};

// Bodies the seeker especially wishes illuminated.
const KARMIC_PRIORITY = new Set([
  'Valentino', 'Karma', 'Destiny', 'Vesta', 'Juno', 'Vertex',
  'NorthNode', 'SouthNode', 'Saturn', 'Pluto', 'Venus',
  'Ascendant', 'Amour', 'Psyche', 'Nessus',
]);

export function interpretKarmicAspect(aspect) {
  const a = PLANET_ESSENCE[aspect.planetA];
  const b = PLANET_ESSENCE[aspect.planetB];
  const frame = ASPECT_FRAME[aspect.aspect];
  if (!a || !b || !frame) return null;
  return {
    label: `${aspect.planetA} ${aspect.aspect} ${aspect.planetB}`,
    planetA: aspect.planetA,
    planetB: aspect.planetB,
    type: aspect.aspect,
    orb: aspect.orb,
    priority: KARMIC_PRIORITY.has(aspect.planetA) || KARMIC_PRIORITY.has(aspect.planetB),
    text: frame(a, b),
  };
}

export function interpretKarmicAspects(aspects, limit = Infinity) {
  if (!Array.isArray(aspects)) return [];
  return aspects
    .map(interpretKarmicAspect)
    .filter(Boolean)
    .sort((x, y) => (Number(y.priority) - Number(x.priority)) || (x.orb - y.orb))
    .slice(0, limit);
}