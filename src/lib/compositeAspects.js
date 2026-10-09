// Druidic interpretations of composite-chart aspects — the relationship as a third entity.
// Each interpretation speaks to how the two planets, joined by an aspect, shape the partnership itself.

const PLANET_ESSENCE = {
  Sun: "the vital flame of the bond — its core identity and conscious purpose",
  Moon: "the flowing well of the bond — its emotional undercurrent and shared feeling",
  Mercury: "the swift messenger — the voice between you, the words that bind or sever",
  Venus: "the rose of devotion — the love, the beauty, the attraction that draws you together",
  Mars: "the iron will — the passion, the drive, the friction that tempers the union",
  Jupiter: "the great oak — the growth, the blessing, the wisdom that expands the bond",
  Saturn: "the ancient stone — the commitment, the endurance, the weight that tests and holds",
  Uranus: "the sky-forge of the bond — change, originality, and the sudden breaks and awakenings that keep the relationship honest and free",
  Neptune: "the oceanic dream of the bond — its shared illusions, mysticism, and the longing that dissolves the edges between the two",
  Pluto: "the underworld transformer — the death and rebirth, the deep power that strips the bond to its soul",
  NorthNode: "the soul's forward road — the destiny the partnership is meant to walk",
  SouthNode: "the soul's old path — the shared past the bond must release",
  Vertex: "the fateful gate — the electric encounter the relationship was written into",
  PartOfFortune: "the lot of fortune — the mutual blessing the bond cultivates",
  Ascendant: "the face the relationship shows the world — its outward guise",
  Midheaven: "the relationship's calling — its standing and purpose in the world",
  Descendant: "the bond's mirror — how it meets and joins with others",
  ImumCoeli: "the hidden root — the private foundation beneath the bond",
  Ceres: "the grain mother — the nurturing the relationship offers",
  Pallas: "the wise owl — the counsel and strategy the bond carries",
  Juno: "the handfast — the commitment and fidelity the bond honours",
  Vesta: "the hearth flame — the devotion and sacred focus the bond tends",
  Karma: "the karmic ledger — the debts and duties the bond has come to balance",
  Valentino: "the rose of romantic destiny — the love the bond was written to embody",
  Destiny: "the spindle of fate — the shared purpose the bond is woven to serve",
  Amour: "the tender arrow — the heart's true longing the bond carries",
  Psyche: "the soul's wound — the deep becoming the bond must endure",
  Nessus: "the dark tutor — the obsession and the wound the bond must heal",
  Apollo: "the radiant arrow — the clarity and far-seeing vision the bond shares",
  Zeus: "the thunder — the sovereign power and the law the bond obeys",
  Machiavelli: "the cunning hand — the calculation and strategy woven into the bond",
  Maria: "the vessel of mercy — the divine feminine devotion the bond holds",
  Mary: "the sacred heart — the compassion and sorrow the bond transmutes",
  Eros: "the primal arrow — the desire that pierces and binds the bond",
  Atlantis: "the drowned memory — the ancient shared world the bond remembers",
  Aura: "the breath-field — the atmosphere the bond itself exhales",
  Chiron: "the wounded healer — the wound the bond carries, and the medicine the partnership offers through having walked through it",
  Lust: "the raw appetite — the hunger and desire the bond must learn to honour without being consumed by",
  Isis: "the veiled priestess — the magic and devotion woven into the bond, the power that heals and binds through mystery",
  Destinn: "the voice of fate — the song destiny sings through the bond, the call the relationship was written to answer",
  A111111: "the singular gate — a one-point convergence of destiny, the master threshold where many threads of fate tie into a single knot the bond must pass through",
};

// Display names for bodies whose backend key isn't a clean label.
const DISPLAY_NAME = {
  A111111: "111111",
};
const showName = (n) => DISPLAY_NAME[n] || n;

const ASPECT_FRAME = {
  conjunction: (a, b, ae, be) =>
    `Where ${a} and ${b} conjoin in the composite heavens, the energy melts together — ${ae} fusing with ${be} into one current. This is no longer two forces but a single living flame the partnership must carry and express. What touches one moves both — the bond is defined here, for good or for shadow.`,
  opposition: (a, b, ae, be) =>
    `The opposition of ${a} and ${b} stands as two pillars of the same temple — ${ae} facing ${be} across the wheel. Not as enemies, but as the two hands that must learn to lift the same vessel. The bond grows strong in the tension between them, and wise in the reconciliation.`,
  trine: (a, b, ae, be) =>
    `The trine between ${a} and ${b} is complete harmony — a gift laid upon the bond by the old gods, where ${ae} and ${be} flow into one another without effort. This grace was woven into the relationship before time; it asks only to be received, not earned.`,
  square: (a, b, ae, be) =>
    `The square of ${a} and ${b} is friction — the whetstone of the grove, where ${ae} grinds against ${be}. This is not a curse but a forge — the edges that catch are the edges that will, in time, cut clean. The partnership is sharpened here, or it is broken.`,
  sextile: (a, b, ae, be) =>
    `The sextile of ${a} and ${b} is a gentle aspect of creative endeavor — a quiet offering at the crossroads where ${ae} and ${be} stand near enough to whisper. The bond need only reach out to join them and build something together. It is an opportunity, not a gift — the relationship must choose to walk that road.`,
};

function cap(s) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

import { COMPOSITE_PAIR_ASPECTS } from "@/lib/compositePairAspects";

const COMPOSITE_ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

// Produce a professional interpretation for a single composite aspect.
// Uses detailed, aspect-specific readings for the 10 traditional planets;
// falls back to the template-based reading for exotic bodies.
// Returns null if the planets or aspect are not recognised.
export function interpretCompositeAspect(aspect) {
  const aName = showName(aspect.planetA);
  const bName = showName(aspect.planetB);
  const a = PLANET_ESSENCE[aspect.planetA];
  const b = PLANET_ESSENCE[aspect.planetB];
  const frame = ASPECT_FRAME[aspect.aspect];
  if (!a || !b || !frame) return null;

  // Check for a detailed, aspect-specific professional reading first.
  const aspectIndex = COMPOSITE_ASPECT_ORDER.indexOf(aspect.aspect);
  const pairKey = [aspect.planetA, aspect.planetB].sort().join("|");
  const readings = COMPOSITE_PAIR_ASPECTS[pairKey];
  if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
    return {
      label: `${aName} ${aspect.aspect} ${bName}`,
      type: aspect.aspect,
      orb: aspect.orb,
      text: readings[aspectIndex],
    };
  }

  // Fallback: use the template-based reading for exotic bodies (asteroids, points, etc.)
  return {
    label: `${aName} ${aspect.aspect} ${bName}`,
    type: aspect.aspect,
    orb: aspect.orb,
    text: frame(aName, bName, a, b),
  };
}

// Interpret a list of composite aspects, sorted by tightest orb first, capped to a readable count.
export function interpretCompositeAspects(aspects, limit = Infinity) {
  if (!Array.isArray(aspects)) return [];
  return aspects
    .map(interpretCompositeAspect)
    .filter(Boolean)
    .sort((x, y) => x.orb - y.orb)
    .slice(0, limit);
}