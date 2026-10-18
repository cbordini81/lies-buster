// Composes a warm, mystical Astro reading (natal + synastry) from pre-written
// interpretation libraries — no LLM call, no integration-credit cost. Weaves
// the most significant aspects (planets, angles, asteroids, and points) into
// a flowing narrative passage, addressing the seeker by name.
//
// Every aspect explanation is drawn from the SAME libraries the summary
// components use (natalAspectMeanings, synastryInterpretations), so the
// narrative and the breakdown always agree.

import { explainNatalAspect, PLANET_MEANINGS } from "@/lib/natalAspectMeanings";
import { interpretAspect, interpretOverlay } from "@/lib/synastryInterpretations";
import { risingSignMeaning } from "@/lib/risingSignMeanings";

const ASPECT_QUALITY = {
  conjunction: "fuses with",
  opposition: "faces across the wheel",
  trine: "flows in harmony with",
  square: "meets in the forge of friction with",
  sextile: "reaches toward",
};

const PLANET_ORDER = [
  "Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
  "Uranus", "Neptune", "Pluto", "NorthNode", "Lilith", "Vertex",
  "Pallas", "Eros", "Juno", "Industria",
];

const SENSITIVE = new Set(["NorthNode", "Vertex", "SouthNode", "Lilith"]);

function planetRank(name) {
  const idx = PLANET_ORDER.indexOf(name);
  return idx === -1 ? PLANET_ORDER.length : idx;
}

function sortBySignificance(aspects) {
  return [...aspects].sort((a, b) => {
    const rankA = Math.min(planetRank(a.planetA), planetRank(a.planetB));
    const rankB = Math.min(planetRank(b.planetA), planetRank(b.planetB));
    if (rankA !== rankB) return rankA - rankB;
    return a.orb - b.orb;
  });
}

// Extract the first 1-2 sentences of a detailed interpretation to keep the
// narrative flowing and concise.
function shorten(text, maxSentences = 2) {
  if (!text) return "";
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  return sentences.slice(0, maxSentences).join(" ").trim();
}

function display(n) {
  if (n === "NorthNode") return "North Node";
  if (n === "Lilith") return "Black Moon Lilith";
  return n;
}

// --- Natal ---------------------------------------------------------------

function composeNatal(chartData, lang, youName) {
  const { you, natalAspects, angleAspects } = chartData;
  const seeker = youName || you?.name || "the seeker";

  const sun = you?.planets?.Sun;
  const moon = you?.planets?.Moon;
  const rising = you?.risingSign;

  const lines = [];

  // Opening — identity, rising, moon
  lines.push(
    `${seeker}, the stars were aligned in a singular pattern the moment you arrived, and that pattern is the map of a single soul. ` +
    `Your Sun in ${sun?.sign || "the heavens"} is the radiant core of who you are — the conscious spark, the vitality, the essence you came here to express. ` +
    (rising
      ? `Your Ascendant in ${rising} is the lens through which you meet the world — the first impression you give and the approach you take to every new chapter. `
      : "") +
    (moon
      ? `Beneath both, your Moon in ${moon.sign} carries your emotional nature — the inner tide of feeling, instinct, and what you need to feel safe and nurtured.`
      : "")
  );

  // Rising sign explanation (shortened)
  if (rising) {
    const risingText = risingSignMeaning(rising, lang);
    if (risingText) {
      lines.push(shorten(risingText, 2));
    }
  }

  // Inner aspects — planets, asteroids, and points (same library as the summary)
  const planetAspects = sortBySignificance((natalAspects || []).filter(
    (a) => !SENSITIVE.has(a.planetA) && !SENSITIVE.has(a.planetB)
  )).slice(0, 6);
  const nodeVertex = sortBySignificance((natalAspects || []).filter(
    (a) => SENSITIVE.has(a.planetA) || SENSITIVE.has(a.planetB)
  )).slice(0, 3);

  if (planetAspects.length > 0) {
    lines.push("Within your own chart, these are the conversations the planets are having with each other:");
    for (const a of planetAspects) {
      const text = explainNatalAspect(a);
      lines.push(shorten(text, 2));
    }
  }

  if (nodeVertex.length > 0) {
    lines.push("The points of destiny weave through your chart as well:");
    for (const a of nodeVertex) {
      const text = explainNatalAspect(a);
      lines.push(shorten(text, 2));
    }
  }

  // Aspects to the four angles — the chart's structural cross
  const angles = sortBySignificance(angleAspects || []).slice(0, 5);
  if (angles.length > 0) {
    lines.push("The planets speak to the four angles of your chart — the structural cross upon which your whole sky is built:");
    for (const a of angles) {
      const text = explainNatalAspect(a);
      lines.push(shorten(text, 2));
    }
  }

  // Closing blessing
  lines.push(
    `This is the portrait the stars drew of you, ${seeker} — not a prediction but a mirror, ` +
    `a map of the gifts you carry and the edges that shape your becoming. ` +
    `Walk it gently, stay honest with yourself, and let the chart illuminate what your own discernment has already begun to see. ` +
    `The stars show the terrain; you are the one who walks it.`
  );

  return lines.filter(Boolean).join("\n\n");
}

// --- Synastry ------------------------------------------------------------

function composeSynastry(chartData, lang, youName, themName) {
  const { you, them, aspects, overlaysYouToThem, overlaysThemToYou } = chartData;
  const seeker = youName || you?.name || "the seeker";
  const other = themName || them?.name || "the other";

  const youSun = you?.planets?.Sun;
  const themSun = them?.planets?.Sun;
  const youMoon = you?.planets?.Moon;
  const themMoon = them?.planets?.Moon;
  const youRising = you?.risingSign;
  const themRising = them?.risingSign;

  const lines = [];

  // Opening — two suns, two risings
  lines.push(
    `${seeker}, two charts meet across the wheel, and the stars remember what the mind has forgotten. ` +
    `Your Sun in ${youSun?.sign || "the heavens"} and ${other}'s Sun in ${themSun?.sign || "the heavens"} ` +
    `are the first lights the old astrologers read — the essence each soul chose to wear in this life. ` +
    (youRising && themRising
      ? `Your Ascendant in ${youRising} meets their Ascendant in ${themRising} — the two lenses through which you each enter the world, and the first impression each leaves upon the other. `
      : "") +
    (youMoon && themMoon
      ? `Beneath those lights, your Moon in ${youMoon.sign} and their Moon in ${themMoon.sign} carry the emotional memory of every shore your souls have washed against before.`
      : "")
  );

  // Cross-chart aspects — planets and asteroids (same library as the summary)
  const planetAspects = sortBySignificance((aspects || []).filter(
    (a) => !SENSITIVE.has(a.planetA) && !SENSITIVE.has(a.planetB)
  )).slice(0, 6);
  const nodeVertex = sortBySignificance((aspects || []).filter(
    (a) => SENSITIVE.has(a.planetA) || SENSITIVE.has(a.planetB)
  )).slice(0, 3);

  if (planetAspects.length > 0) {
    lines.push("The threads between you are woven from these encounters:");
    for (const a of planetAspects) {
      const text = interpretAspect(a);
      lines.push(shorten(text, 2));
    }
  }

  if (nodeVertex.length > 0) {
    lines.push("Destiny's threads run between you as well — the nodes and the vertex of fateful encounter:");
    for (const a of nodeVertex) {
      const text = interpretAspect(a);
      lines.push(shorten(text, 2));
    }
  }

  // House overlays — each planet in the other's houses
  const yourOverlays = (overlaysYouToThem || []).slice(0, 4);
  const theirOverlays = (overlaysThemToYou || []).slice(0, 4);

  if (yourOverlays.length > 0) {
    lines.push("Your light falls into their houses in these ways:");
    for (const o of yourOverlays) {
      lines.push(interpretOverlay(o, "youToThem"));
    }
  }
  if (theirOverlays.length > 0) {
    lines.push("And their light falls into yours:");
    for (const o of theirOverlays) {
      lines.push(interpretOverlay(o, "themToYou"));
    }
  }

  // Closing blessing
  lines.push(
    `This is the celestial dialogue between you, ${seeker} — not a verdict but a portrait of how your two energies meet, clash, and complement. ` +
    `Walk the bond gently, stay honest, and let the stars illuminate what your own discernment has already begun to see. ` +
    `The chart shows the terrain of the connection; the two of you are the ones who walk it.`
  );

  return lines.filter(Boolean).join("\n\n");
}

export function composeAstroReading(chartData, mode, lang, youName, themName) {
  if (!chartData) return "";
  try {
    if (mode === "natal") {
      return composeNatal(chartData, lang, youName);
    }
    return composeSynastry(chartData, lang, youName, themName);
  } catch {
    return "";
  }
}