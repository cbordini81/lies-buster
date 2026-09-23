const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

const PLANET_OVERLAY = {
  Sun:     { verb: "illuminates",  gift: "They see thy light wherever this realm touches — thy essence becomes a lamp unto their house." },
  Moon:    { verb: "settles into", gift: "Thy inner tide shapes the waters of this house — emotional currents flow beneath its floor." },
  Mercury: { verb: "whispers through", gift: "Thy words and thoughts colour this part of their world — the messenger walks these halls freely." },
  Venus:   { verb: "adorns",       gift: "Thy affection and beauty bring grace to this realm — love softens whatever dwells here." },
  Mars:    { verb: "kindles",     gift: "Thy passion and drive awaken the fires of this house — desire stirs the embers of this realm." },
  Jupiter: { verb: "blesses",     gift: "Thy generosity and growth expand this area of their life — fortune opens wide the gates." },
  Saturn:  { verb: "anchors",      gift: "Thy patience and wisdom bring structure to this realm — the keeper plants his staff upon this ground." },
};

const HOUSES = {
  1:  "self and first impressions, the threshold of identity",
  2:  "values and what is treasured, the treasury of the soul",
  3:  "communication and the near road, words between neighbors",
  4:  "home, roots, and the hearth, the ancestral ground",
  5:  "joy, creation, and the heart's play, the playground of love",
  6:  "service, health, and daily rhythm, the devotion of the everyday",
  7:  "partnership and the mirror of the other, the bond of two",
  8:  "transformation and shared depths, the deep waters of fate",
  9:  "meaning, travel, and the far road, the seeking of truth",
  10: "calling, vocation, and the public summit, the crown of purpose",
  11: "hopes, dreams, and kindred spirits, the circle of stars",
  12: "the unseen and the hidden temple, the currents beneath all things",
};

const ASPECTS = {
  conjunction: "two flames fused as one — a single fire with two wicks",
  opposition:  "a mirror across the wheel — tension that teaches balance",
  trine:      "a flowing gift — waters that move without resistance",
  square:     "the forge that tempers — friction that strengthens",
  sextile:    "hands reaching across the wheel — a gentle opportunity",
};

const PAIR_THEMES = {
  "Jupiter-Mercury": "the seeker of meaning meets the messenger — words that reach toward horizons, thoughts blessed by fortune",
  "Jupiter-Moon":    "expansion meets the inner tide — emotional abundance, a heart that overflows with generosity",
  "Jupiter-Mars":    "expansion meets the forge — drive blessed with vision, passion that finds its higher purpose",
  "Jupiter-Saturn":  "expansion meets the keeper — the generous hand learns the weight of time, growth tempered by patience",
  "Jupiter-Sun":     "the seeker meets the radiant core — growth and optimism bless the essence, a light that grows wider",
  "Jupiter-Venus":   "the generous hand meets beauty — affection that grows without measure, love blessed by fortune",
  "Mars-Mercury":    "the forge meets the messenger — words with edge, thought that drives and cuts",
  "Mars-Moon":       "the forge meets the inner tide — passion upon emotion, heat that stirs the waters",
  "Mars-Saturn":     "the forge meets the keeper — drive tempered by patience, or frustration held in check by duty",
  "Mars-Sun":        "the drive meets the radiant core — vitality and will intertwined, two fires that feed each other",
  "Mars-Venus":      "desire meets beauty — the oldest dance of attraction, the magnet and the flame",
  "Mercury-Saturn":  "the keeper meets the messenger — words measured and weighed, thought given structure and endurance",
  "Mercury-Venus":   "beauty meets the messenger — words of affection, the language of love spoken with grace",
  "Moon-Mercury":    "the inner tide meets the messenger — feeling put into words, the heart that learns to speak",
  "Moon-Saturn":     "the keeper meets the inner tide — emotional restraint, or the wisdom of patient feeling",
  "Moon-Sun":        "the radiant core meets the inner tide — essence and heart, the most fundamental dialogue of all",
  "Moon-Venus":      "the inner tide meets beauty — emotional harmony, affection that flows from the deepest well",
  "Saturn-Sun":      "the keeper meets the radiant core — weight upon the essence, commitment that endures all seasons",
  "Saturn-Venus":    "the keeper meets beauty — commitment in love, affection tested and proven by the weight of time",
  "Sun-Venus":       "the radiant core meets beauty — affection that mirrors the essence, love that recognises the self",
  "Sun-Mercury":     "the radiant core meets the messenger — self and thought woven close, the mind that knows the heart",
};

function pairKey(a, b) {
  return [a, b].sort().join("-");
}

export function interpretAspect(aspect) {
  const theme = PAIR_THEMES[pairKey(aspect.planetA, aspect.planetB)] ||
    `the energies of ${aspect.planetA} and ${aspect.planetB} meet across the wheel`;
  const aspectMeaning = ASPECTS[aspect.aspect] || `a ${aspect.aspect} between them`;
  return `${aspectMeaning}. ${theme}.`;
}

export function interpretOverlay(overlay, direction = "youToThem") {
  const p = PLANET_OVERLAY[overlay.planet];
  const house = HOUSES[overlay.house] || `the ${overlay.house}th realm`;
  if (!p) return `Thy ${overlay.planet} enters their ${overlay.house}${ordinal(overlay.house)} house, the realm of ${house}.`;

  const subject = direction === "youToThem" ? "Thy" : "Their";
  const possessor = direction === "youToThem" ? "their" : "thy";
  return `${subject} ${overlay.planet} ${p.verb} ${possessor} ${overlay.house}${ordinal(overlay.house)} house, the realm of ${house}. ${p.gift}`;
}

export function generateMysticalSummary(chartData) {
  if (!chartData) return null;

  const { aspects, overlaysYouToThem, overlaysThemToYou } = chartData;
  const topAspects = [...aspects].sort((a, b) => a.orb - b.orb).slice(0, 5);

  const aspectLines = topAspects.map((a) => ({
    label: `${a.planetA} ${a.aspect} ${a.planetB}`,
    interpretation: interpretAspect(a),
  }));

  const yourOverlays = overlaysYouToThem.slice(0, 5).map((o) => ({
    label: `${o.planet} in their ${o.house}${ordinal(o.house)}`,
    interpretation: interpretOverlay(o, "youToThem"),
  }));

  const theirOverlays = overlaysThemToYou.slice(0, 5).map((o) => ({
    label: `${o.planet} in thy ${o.house}${ordinal(o.house)}`,
    interpretation: interpretOverlay(o, "themToYou"),
  }));

  return { aspectLines, yourOverlays, theirOverlays };
}