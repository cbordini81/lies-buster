// Druidic interpretations of cross-chart (synastry) karmic aspects.
// planetA is the seeker's point, planetB is the other's point.
// Each interpretation speaks to how the two souls meet across the wheel.

export const PLANET_ESSENCE = {
  Sun: "the vital flame — the radiant core of self, identity, vitality, and conscious purpose",
  Moon: "the well of feeling — emotion, instinct, needs, and the subconscious self",
  Mercury: "the voice and messenger — mind, thought, communication, and the exchange of ideas",
  Venus: "the rose of devotion — beauty and affection, what is valued, and the way one gives and receives love",
  Mars: "the iron will and passion — desire, drive, and how one pursues what it wants",
  Jupiter: "the oak of growth and blessing — generosity, faith, and the expansion of meaning",
  Saturn: "the ancient stone of karmic lesson — structure, responsibility, patience, time, and commitment",
  Uranus: "the sky-forge of awakening — rebellion, originality, sudden change, and the freedom that breaks old forms",
  Neptune: "the oceanic dream — illusion, mysticism, and the dissolving of boundaries; the longing for the unseen and the porous sensitivity that feels everything",
  Pluto: "the underworld transformer — death and rebirth, the deep power that strips to the soul",
  NorthNode: "the soul's forward road of destiny — the karmic direction and the path of growth",
  SouthNode: "the soul's old path of shared past — the familiar patterns and gifts carried from before",
  Vertex: "the fateful gate of electric encounter — the threshold where destiny arrives unbidden",
  PartOfFortune: "the lot of mutual fortune — where luck and abundance tend to find the bond",
  Ascendant: "the face shown to the world — the mask of first impression and the lens through which one meets life",
  Midheaven: "the calling and standing — the public role, reputation, and the legacy one builds",
  Descendant: "the mirror of partnership — the threshold of one-to-one bonds and what one seeks in the other",
  ImumCoeli: "the hidden root — the roots, ancestry, and the private foundation beneath all things",
  Ceres: "the grain mother of nurturing — how one tends and is tended, loss and return",
  Pallas: "the wise owl of counsel — strategy, pattern-recognition, and creative intelligence",
  Juno: "the handfast of fidelity — soul-contracts and the sacred bond of committed partnership",
  Vesta: "the hearth flame of devotion — sacred focus, devotion, and the inner fire one tends",
  Karma: "the karmic ledger of debts and duties — the threads of cause and consequence between the souls",
  Valentino: "the rose of romantic destiny — the soul's romantic longing and the lessons love brings",
  Destiny: "the spindle of shared fate — the larger purpose the two souls signed up to walk toward",
  Amour: "the tender arrow of the heart's true longing — the love that sees the soul rather than the surface",
  Psyche: "the soul's deep wound and its slow becoming — the vulnerability that deepens the bond",
  Nessus: "the dark tutor of obsession and the wound that must be healed — the shadow that tests the bond",
  Apollo: "the radiant arrow of clarity and the far-seeing mind — vision, truth, and illumination",
  Zeus: "the thunder of sovereign power and the law between you — authority and the order the bond obeys",
  Machiavelli: "the cunning strategist — the calculation and the hidden hand within the dynamic",
  Maria: "the divine feminine vessel of mercy and devotion — compassion made form",
  Mary: "the sorrowing mother of compassion and the sacred heart — the grief the bond transmutes",
  Eros: "the primal arrow of desire that pierces and binds — soul-desire and the creative life force",
  Atlantis: "the drowned memory of an ancient shared world — the old life the souls once walked together",
  Aura: "the breath-field — the atmosphere the bond exhales, the feeling it leaves in a room",
  Chiron: "the wounded healer — the unhealed wound each soul carries, and the medicine born of having walked through it",
  Lust: "the raw appetite — the hunger of the body and the will's desire to possess and consume",
  Isis: "the veiled priestess — magic woven in devotion, the power that heals and binds through love and mystery",
  Destinn: "the voice of fate — the song destiny sings through the bond, the call that was written before the souls could refuse it",
  A111111: "the singular gate — a one-point convergence of destiny, the master threshold where many threads of fate tie into a single knot that the bond must pass through",
};

// Display names for bodies whose backend key isn't a clean label.
export const DISPLAY_NAME = {
  A111111: "111111",
};
export const showName = (n) => DISPLAY_NAME[n] || n;

const ASPECT_FRAME = {
  conjunction: (a, b, ae, be) =>
    `Where your ${a} conjoins their ${b}, the energy melts together — ${ae} fusing with ${be}. This is a fusion of souls: what one carries, the other receives, and the bond is marked here as fated and inseparable. The meeting was written; now it must be lived.`,
  opposition: (a, b, ae, be) =>
    `Your ${a} faces their ${b} across the wheel — ${ae} meeting ${be}. They mirror one another, two halves of the same truth. The bond is taught through polarity; each holds what the other lacks, and the relationship matures in the meeting of opposites.`,
  trine: (a, b, ae, be) =>
    `Your ${a} trines their ${b} — complete harmony, a river of grace flowing between you. Here ${ae} and ${be} flow into one another without effort. This is a gift the old gods wove into your meeting; what flows here asks nothing, it simply blesses the bond.`,
  square: (a, b, ae, be) =>
    `Your ${a} squares their ${b}, and the friction is a forge — ${ae} pressing against ${be}. This is the whetstone of the bond: the edges that catch are the edges that teach. The relationship is tempered here, or it is broken; either way, it is made honest.`,
  sextile: (a, b, ae, be) =>
    `Your ${a} sextiles their ${b} — a gentle aspect of creative endeavor, a quiet offering at the crossroads where ${ae} brushes ${be}. The door is open; the bond need only reach out to walk through and build something together. It is an opportunity, not a guarantee — the relationship must choose it.`,
};

// Bodies the seeker especially wishes illuminated.
const KARMIC_PRIORITY = new Set([
  'Valentino', 'Karma', 'Destiny', 'Vesta', 'Juno', 'Vertex',
  'NorthNode', 'SouthNode', 'Saturn', 'Pluto', 'Venus',
  'Ascendant', 'Amour', 'Psyche', 'Nessus',
]);

import { KARMIC_PAIR_ASPECTS } from "@/lib/karmicPairAspects";

const KARMIC_ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

export function interpretKarmicAspect(aspect) {
  const aName = showName(aspect.planetA);
  const bName = showName(aspect.planetB);
  const a = PLANET_ESSENCE[aspect.planetA];
  const b = PLANET_ESSENCE[aspect.planetB];
  const frame = ASPECT_FRAME[aspect.aspect];
  if (!a || !b || !frame) return null;

  // Check for a detailed, aspect-specific professional reading first.
  const aspectIndex = KARMIC_ASPECT_ORDER.indexOf(aspect.aspect);
  const pairKey = [aspect.planetA, aspect.planetB].sort().join("|");
  const readings = KARMIC_PAIR_ASPECTS[pairKey];
  if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
    return {
      label: `${aName} ${aspect.aspect} ${bName}`,
      planetA: aspect.planetA,
      planetB: aspect.planetB,
      type: aspect.aspect,
      orb: aspect.orb,
      priority: KARMIC_PRIORITY.has(aspect.planetA) || KARMIC_PRIORITY.has(aspect.planetB),
      text: readings[aspectIndex],
    };
  }

  // Fallback: use the template-based reading for exotic bodies (asteroids, points, etc.)
  return {
    label: `${aName} ${aspect.aspect} ${bName}`,
    planetA: aspect.planetA,
    planetB: aspect.planetB,
    type: aspect.aspect,
    orb: aspect.orb,
    priority: KARMIC_PRIORITY.has(aspect.planetA) || KARMIC_PRIORITY.has(aspect.planetB),
    text: frame(aName, bName, a, b),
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