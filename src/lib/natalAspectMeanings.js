import planets from "@/lib/natalAspects/planets";
import planetsIt from "@/lib/natalAspects/planets.it";
import angles from "@/lib/natalAspects/angles";
import anglesIt from "@/lib/natalAspects/angles.it";
import points from "@/lib/natalAspects/points";
import pointPairs from "@/lib/natalAspects/pointPairs";
import pointAngles from "@/lib/natalAspects/pointAngles";
import lilith from "@/lib/natalAspects/lilith";
import vesta from "@/lib/natalAspects/vesta";
import valentine from "@/lib/natalAspects/valentine";
import ceres from "@/lib/natalAspects/ceres";
import fortuna from "@/lib/natalAspects/fortuna";
import destiny from "@/lib/natalAspects/destiny";
import asteroidAngles from "@/lib/natalAspects/asteroidAngles";
import asteroidPoints from "@/lib/natalAspects/asteroidPoints";
import asteroidPairs from "@/lib/natalAspects/asteroidPairs";
import atlas from "@/lib/natalAspects/atlas";
import southNode from "@/lib/natalAspects/southNode";
import chiron from "@/lib/natalAspects/chiron";
import amor from "@/lib/natalAspects/amor";
import karma from "@/lib/natalAspects/karma";

// Individually written readings for every pairing emitted by the natal chart.
// No assembled geometry templates, shared closings, or runtime AI calls.

export const ASPECT_TYPE_MEANINGS = {
  conjunction: { label: "Conjunction", glyph: "☌" },
  opposition: { label: "Opposition", glyph: "☍" },
  trine: { label: "Trine", glyph: "△" },
  square: { label: "Square", glyph: "□" },
  sextile: { label: "Sextile", glyph: "⚹" },
};

// What each celestial body represents — used to build combination meanings.
export const PLANET_MEANINGS = {
  Sun: "your core self, vitality, and the conscious spark of who you are",
  Moon: "your emotional nature, instincts, and what you need to feel safe and nurtured",
  Mercury: "your mind, communication, and how you take in and share information",
  Venus: "what you value, how you love, and what brings you pleasure and beauty",
  Mars: "your drive, courage, and how you assert yourself and pursue desire",
  Jupiter: "your faith, growth, and where you seek meaning and expansion",
  Saturn: "your discipline, responsibility, and where you build structure through patience",
  Uranus: "your need for freedom, originality, and the sudden changes that wake you up and break old forms",
  Neptune: "your dreams, intuition, and the longing to dissolve boundaries — mysticism, imagination, illusion, and the unseen currents beneath waking life",
  Pluto: "your deepest power, transformation, and the soul stripped to its core — death and rebirth, control, and the buried truths that remake you",
  NorthNode: "your karmic direction — the soul lessons you are growing toward in this life",
  SouthNode: "your karmic past — the familiar patterns and gifts you carry from before",
  Chiron: "your core wound and the healing gift it holds for yourself and others",
  Vertex: "the electric gate of fateful encounter — where destiny tends to arrive unbidden",
  Lilith: "your shadow-self — the wild, instinctual, exiled parts that were shamed or repressed, and the empowerment that comes from reclaiming them",
  Ceres: "how you nurture and are nurtured, and your relationship to loss and return",
  Pallas: "your pattern-seeing wisdom, strategy, and creative intelligence",
  Juno: "your longing for committed partnership and the contracts of the heart",
  Vesta: "where you tend a sacred flame — your devotion, focus, and inner fire",
  Karma: "the threads of cause and consequence woven through your journey",
  Valentino: "the soul's romantic longing and the lessons love brings",
  Destiny: "the larger purpose your soul signed up to walk toward",
  Amor: "the kind of love that sees the soul rather than the surface",
  Eros: "desire, passion, and the creative life force that moves through you",
  Atlas: "the burdens you carry and the strength forged in bearing them",
  Industria: "your capacity for devoted work and the craft you are here to refine",
  Fortuna: "the lot of fortune — where luck and abundance tend to find you",
  // The four angles — the chart's structural cross
  Ascendant: "the Ascendant — your rising sign, the lens through which you meet the world and how others first see you",
  Descendant: "the Descendant — the 7th house cusp, what you seek and attract in partnership and one-to-one bonds",
  Midheaven: "the Midheaven — the 10th house cusp, your calling, public role, and the legacy you build in the world",
  IC: "the IC — the 4th house cusp, your roots, home, ancestry, and the private foundation beneath everything",
};

const ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];
const INTERPRETATIONS = { ...planets, ...angles, ...points, ...pointPairs, ...pointAngles, ...lilith, ...vesta, ...valentine, ...ceres, ...fortuna, ...destiny, ...asteroidAngles, ...asteroidPoints, ...asteroidPairs, ...atlas, ...southNode, ...chiron, ...amor, ...karma };

// Italian translations exist for the core planet pairs and the four angles.
// Everything else (asteroids, nodes, vertex, lilith) falls back to English
// until its Italian library is added in a later batch.
const INTERPRETATIONS_IT = { ...planetsIt, ...anglesIt };

export function explainNatalAspect({ planetA, planetB, aspect }, lang = "en") {
  const index = ASPECT_ORDER.indexOf(aspect);
  if (lang === "it") {
    const itReadings = INTERPRETATIONS_IT[`${planetA}|${planetB}`] || INTERPRETATIONS_IT[`${planetB}|${planetA}`];
    if (itReadings && index >= 0 && itReadings[index]) {
      return itReadings[index];
    }
  }
  const readings = INTERPRETATIONS[`${planetA}|${planetB}`] || INTERPRETATIONS[`${planetB}|${planetA}`];
  if (index < 0 || !readings?.[index]) {
    return `There is no established individual interpretation here for ${planetA} ${aspect} ${planetB}. This combination should not be assigned a generic personality claim.`;
  }
  return readings[index];
}