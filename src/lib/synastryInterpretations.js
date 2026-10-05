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
  Uranus:  { verb: "electrifies",   gift: "Thy freedom and originality wake this realm — sudden change and fresh vision break the old shapes of this house." },
  Neptune: { verb: "dreams through", gift: "Thy dreams and longing color this realm — the unseen currents flow beneath its floor, and imagination softens whatever dwells here." },
  Pluto:   { verb: "transforms",    gift: "Thy deep power reshapes this realm — what was buried here rises, and the house is remade by the fire of transformation." },
  NorthNode: { verb: "points toward", gift: "Thy dragon's head turns toward this realm — destiny calls through this house, the path of growth runs here." },
  Vertex:    { verb: "electrifies",  gift: "Thy vertex lights this realm — fateful encounters arrive through this house, destiny's gate stands here." },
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
  conjunction: {
    geom: "the energy melts together — two forces fuse into one, blending and amplifying what each represents",
    rel:  "the energies merge so completely they become inseparable, for better or for worse — what touches one, touches both",
  },
  opposition: {
    geom: "a mirror across the wheel — tension that teaches balance",
    rel:  "each holds what the other lacks, and the pull between them is magnetic — growth comes through meeting across the divide rather than resisting it",
  },
  trine: {
    geom: "complete harmony — two energies in flowing accord, a natural gift of ease",
    rel:  "an ease that feels fated and natural, where the two energies support one another without effort — a grace that asks only to be noticed, not earned",
  },
  square: {
    geom: "friction — two energies at right angles, rubbing against each other",
    rel:  "a productive tension that demands conscious work — the friction is the teacher, and what is forged through it is stronger than either alone",
  },
  sextile: {
    geom: "a gentle aspect of creative endeavor — two energies reaching toward each other in opportunity",
    rel:  "a quiet invitation rather than a demand — the creative potential is real but must be chosen; left unattended it sleeps, but tended it opens a gentle door to build something together",
  },
};

// How each aspect's two energies come together — the verb of their meeting.
const ASPECT_MEET = {
  conjunction: "melt together into one fused energy",
  opposition:  "face each other across the wheel in a mirror of complement and tension",
  trine:      "flow together in complete harmony",
  square:     "meet in friction that demands growth",
  sextile:    "reach toward each other in gentle creative endeavor",
};

// What each body signifies — stated in every aspect so the reader learns the
// meaning of the planet, angle, or asteroid as they read.
const BODY_MEANINGS = {
  Sun:        "the radiant core of self — identity, vitality, and conscious purpose",
  Moon:       "the inner tide — emotion, instinct, needs, and the subconscious self",
  Mercury:    "the messenger — mind, thought, communication, and the exchange of ideas",
  Venus:      "beauty and affection — what is valued, and the way one gives and receives love",
  Mars:       "the forge — desire, drive, will, and how one pursues what it wants",
  Jupiter:    "the seeker — growth, generosity, faith, and the expansion of meaning",
  Saturn:     "the keeper — structure, responsibility, patience, time, and commitment",
  Uranus:     "the awakener — freedom, originality, sudden change, and the break with what has always been",
  Neptune:    "the oceanic — dreams, illusion, mysticism, and the dissolving of boundaries; the longing for the unseen and the porous sensitivity that feels everything",
  Pluto:       "the underworld transformer — death and rebirth, deep power, and the soul stripped to its core; the buried truths and the hunger for control",
  NorthNode:  "the dragon's head — the soul's karmic direction and the path of growth",
  Vertex:     "the electric gate — the threshold where fateful encounters arrive",
  Pallas:     "the asteroid of wisdom — strategy, pattern-recognition, and creative intelligence",
  Eros:       "the asteroid of soul-desire — erotic love and the longing that draws one toward what it most wants",
  Juno:       "the asteroid of commitment — soul-contracts and the sacred bond of partnership",
  Industria:  "the asteroid of vocation — devoted work and the craft one is meant to build in the world",
  Ascendant:  "the Ascendant — the mask of first impression and the lens through which one meets the world",
  Descendant: "the Descendant — the threshold of partnership and what one seeks in the other",
  Midheaven:  "the Midheaven — the crown of calling, public role, and the legacy one is building",
  IC:         "the IC — the roots, the ancestral ground, and the private foundation beneath all things",
};

const display = (n) => (n === 'NorthNode' ? 'North Node' : n);

const energy = (name, meaning) => meaning ? `${name} (${meaning})` : name;

const PAIR_THEMES = {
  "Jupiter-Mercury": "the seeker of meaning meets the messenger — words that reach toward horizons, thoughts blessed by fortune; together they speak of big ideas and shared beliefs, each conversation opening a wider view of what is possible",
  "Jupiter-Moon":    "expansion meets the inner tide — emotional abundance, a heart that overflows with generosity; one partner's optimism lifts the other's moods, and together they make a home that feels vast and warm",
  "Jupiter-Mars":    "expansion meets the forge — drive blessed with vision, passion that finds its higher purpose; ambition is fuelled by faith, and shared adventures become the way they grow together",
  "Jupiter-Saturn":  "expansion meets the keeper — the generous hand learns the weight of time, growth tempered by patience; one reaches for more while the other asks for steadiness, and the balance they strike is the gift",
  "Jupiter-Sun":     "the seeker meets the radiant core — growth and optimism bless the essence, a light that grows wider; each feels more themselves in the other's presence, confidence and joy feeding one another",
  "Jupiter-Venus":   "the generous hand meets beauty — affection that grows without measure, love blessed by fortune; pleasure and appreciation multiply between them, and the relationship feels abundant and generous-spirited",
  "Mars-Mercury":    "the forge meets the messenger — words with edge, thought that drives and cuts; debates spark quickly and words carry heat, but the same friction can sharpen both minds when met with respect",
  "Mars-Moon":       "the forge meets the inner tide — passion upon emotion, heat that stirs the waters; feeling and desire run close together, so tenderness and tempers rise in the same breath and ask for care",
  "Mars-Saturn":     "the forge meets the keeper — drive tempered by patience, or frustration held in check by duty; one pushes forward while the other holds the line, and the tension either builds slowly or matures into endurance",
  "Mars-Sun":        "the drive meets the radiant core — vitality and will intertwined, two fires that feed each other; ego and action align, so they can accomplish a great deal together if they remember to share the spotlight",
  "Mars-Venus":      "desire meets beauty — the oldest dance of attraction, the magnet and the flame; the chemistry between them is palpable, passion and affection drawing each other out in a dynamic that is rarely lukewarm",
  "Mercury-Saturn":  "the keeper meets the messenger — words measured and weighed, thought given structure and endurance; one brings depth and the other brings words, and together they build ideas that last, though one may sometimes feel the other is heavy",
  "Mercury-Venus":   "beauty meets the messenger — words of affection, the language of love spoken with grace; sweet talk and shared tastes make communication feel easy and pleasing, and they often simply enjoy talking with each other",
  "Moon-Mercury":    "the inner tide meets the messenger — feeling put into words, the heart that learns to speak; one names what the other feels, and being understood on that level is deeply soothing — or, when out of step, deeply wounding",
  "Moon-Saturn":     "the keeper meets the inner tide — emotional restraint, or the wisdom of patient feeling; one offers structure and the other offers depth, but care is needed that the structure does not become a wall around the heart",
  "Moon-Sun":        "the radiant core meets the inner tide — essence and heart, the most fundamental dialogue of all; the core of who each person is meets the emotional core of the other, and this single thread often shapes the whole feeling of the bond",
  "Moon-Venus":      "the inner tide meets beauty — emotional harmony, affection that flows from the deepest well; tenderness and love arrive together, and the relationship tends to feel gentle, affectionate, and mutually caring",
  "Saturn-Sun":      "the keeper meets the radiant core — weight upon the essence, commitment that endures all seasons; one brings responsibility and the other brings life, and the bond is lasting precisely because it is taken seriously",
  "Saturn-Venus":    "the keeper meets beauty — commitment in love, affection tested and proven by the weight of time; love here is not a passing spark but a slow-built devotion, and the relationship asks for patience to feel its full worth",
  "Sun-Venus":       "the radiant core meets beauty — affection that mirrors the essence, love that recognises the self; each sees in the other something they value in themselves, and the admiration is mutual and warm",
  "Sun-Mercury":     "the radiant core meets the messenger — self and thought woven close, the mind that knows the heart; they understand each other with rare ease, and the sharing of ideas feels like sharing of self",
  "Uranus-Sun":      "the awakener meets the radiant core — sudden flashes of self, the freedom to be utterly oneself; one ignites the other's individuality, and together they break old shapes of identity to live more authentically",
  "Uranus-Moon":     "the awakener meets the inner tide — emotional lightning, feeling that arrives in sudden surges; one stirs the other's depths unpredictably, and the bond asks for both freedom and tenderness",
  "Uranus-Mercury":  "the awakener meets the messenger — electric thought, ideas that strike like lightning; conversations spark and surprise, and together they think in ways neither would alone",
  "Uranus-Venus":    "the awakener meets beauty — love that breaks the mould, attraction to the unusual and the free; affection here resists possession, and the bond stays alive by reinventing itself",
  "Uranus-Mars":     "the awakener meets the forge — drive that surges and breaks, passion for the new; one electrifies the other's will, and together they pursue change with restless energy",
  "Uranus-Jupiter":  "the awakener meets the seeker — expansion through revolution, faith in the future; one opens horizons the other never imagined, and growth arrives in sudden leaps of understanding",
  "Uranus-Saturn":   "the awakener meets the keeper — freedom against structure, the old order challenged by the new; one reaches for change while the other holds the line, and the tension either fractures or forges a wiser, freer form",
  "Neptune-Mercury": "the oceanic meets the messenger — words that dissolve boundaries, thoughts that drift toward the unseen; one speaks in dreams and the other listens with the heart, and together they reach toward what words can barely hold",
  "Neptune-Moon":    "the oceanic meets the inner tide — feeling without edges, a tenderness that floods every shore; one's sensitivity meets the other's depths, and the bond can be a sanctuary or a sea with no bottom, asking for both compassion and clear ground",
  "Neptune-Venus":   "the oceanic meets beauty — love that longs to dissolve into the beloved, romance touched with the divine; affection here is idealistic and all-encompassing, and the bond asks for both the dream and the truth to stay whole",
  "Neptune-Mars":    "the oceanic meets the forge — desire that dreams, drive that flows toward the unseen; one softens the other's edges and the other gives the dream a direction, and together they pursue a vision neither could reach alone",
  "Neptune-Jupiter": "the oceanic meets the seeker — faith that floods every horizon, meaning drawn from the deep; one expands the other's dreams and the other gives the visions wings, and growth arrives in waves of inspiration",
  "Neptune-Saturn":  "the oceanic meets the keeper — the dream held to the stone, the vision given a frame; one reaches for the boundless and the other asks for structure, and the balance either grounds the dream or freezes the waters",
  "Neptune-Sun":     "the oceanic meets the radiant core — the self that longs to dissolve and be more, identity touched with the infinite; one softens the other's edges and the other gives the dream a face, and together they reach for a self that's both real and more than real",
  "Neptune-Uranus":  "the oceanic meets the awakener — revelation through the dream, change that flows from the unseen; one dissolves the old and the other breaks it open, and together they wake in waves of vision",
  "Pluto-Mercury":   "the underworld meets the messenger — words that cut to the bone, thoughts that refuse the surface; one speaks the buried truth and the other hears what was never meant to be said, and the conversations between them remake everything",
  "Pluto-Moon":      "the underworld meets the inner tide — feeling that goes all the way down, the deep that meets the deep; one's depths meet the other's, and the bond can be a crucible of healing or a sea with no floor, asking for both courage and care",
  "Pluto-Venus":     "the underworld meets beauty — love that consumes and is consumed, attraction that goes all the way to the soul; the chemistry here is total and uncompromising, and the bond asks for both passion and the willingness to be transformed",
  "Pluto-Mars":      "the underworld meets the forge — will that goes to the bone, drive that refuses the surface; one's power meets the other's, and together they pursue what neither could alone, though the heat asks for both courage and restraint",
  "Pluto-Jupiter":   "the underworld meets the seeker — growth through transformation, meaning forged in the deep; one expands the other's power and the other gives the growth its depth, and together they reach for horizons that remake everything",
  "Pluto-Saturn":    "the underworld meets the keeper — power held to the stone, the deep given a structure; one reaches for transformation and the other asks for endurance, and the bond is either a fortress of the soul or a weight that must be faced",
  "Pluto-Sun":       "the underworld meets the radiant core — the self stripped to the bone and remade, identity forged in the deep; one's power meets the other's essence, and together they reach for a self that has died and been reborn",
  "Pluto-Uranus":    "the underworld meets the awakener — transformation through revolution, the deep broken open by the new; one reaches for the death and the other for the rebirth, and together they remake everything at once",
  "Pluto-Neptune":   "the underworld meets the oceanic — the deep that meets the boundless, transformation through the dream; one strips to the soul and the other dissolves the edges, and together they reach for what neither could touch alone, the bond a sea with a living floor",
};

function pairKey(a, b) {
  return [a, b].sort().join("-");
}

const NODE_MEANINGS = {
  Sun:     "purpose illuminated, the path forward lit by essence",
  Moon:    "emotional growth toward destiny, the heart drawn toward its karmic north",
  Mercury: "thoughts aligned with purpose, words that point toward destiny",
  Venus:   "love drawn toward growth, affection that serves the soul's evolution",
  Mars:    "drive aimed at destiny, passion harnessed to the karmic path",
  Jupiter: "fortune and growth bless the path of purpose",
  Saturn:  "structure upon destiny, the weight of karma made conscious",
  Uranus:  "freedom on the karmic road, the old path broken open toward a new destiny",
  Neptune: "the dream drawn toward destiny, the soul's longing aligned with its karmic north",
  Pluto:   "the deep power harnessed to the path of purpose, transformation in service of destiny",
  NorthNode: "shared destiny — two souls walking the same karmic road north",
  Vertex:    "fate's calling meets the vertex of encounter, destiny activated through meeting",
};

const VERTEX_MEANINGS = {
  Sun:     "fateful encounter, essence activated by destiny's threshold",
  Moon:    "emotional fate, the heart drawn through the vertex of encounter",
  Mercury: "words of fate, messages that arrive as if destined",
  Venus:   "fateful attraction, love that arrives unbidden through the vertex",
  Mars:    "passion ignited by fate, desire that feels written in the stars",
  Jupiter: "fortune through fateful encounter, growth at destiny's gate",
  Saturn:  "commitment forged by fate, endurance at the threshold of destiny",
  Uranus:  "sudden awakening at destiny's gate, the old form broken by the new",
  Neptune: "fateful dream, the vision that arrives as if written in the unseen",
  Pluto:   "fateful transformation, the deep power activated at destiny's gate",
  NorthNode: "fate's calling meets the vertex of encounter, destiny activated through meeting",
  Vertex:    "a double threshold of fate, encounters that reshape both souls",
};

export function interpretAspect(aspect) {
  const { planetA, planetB } = aspect;
  const a = ASPECTS[aspect.aspect];
  const geom = a?.geom || `a ${aspect.aspect} between them`;
  const rel = a?.rel || "";
  const meet = ASPECT_MEET[aspect.aspect] || "meet across the wheel";

  const dA = display(planetA);
  const dB = display(planetB);
  const mA = BODY_MEANINGS[planetA];
  const mB = BODY_MEANINGS[planetB];
  const pair = `The energy of ${energy(dA, mA)} and ${energy(dB, mB)} ${meet}`;

  // North Node aspects — points of destiny and karmic direction
  if (planetA === 'NorthNode' || planetB === 'NorthNode') {
    const other = planetA === 'NorthNode' ? planetB : planetA;
    const meaning = NODE_MEANINGS[other] || `destiny woven into this energy`;
    return `${pair}. ${geom}. ${meaning}.`;
  }
  // Vertex aspects — the electric gate of fateful encounter
  if (planetA === 'Vertex' || planetB === 'Vertex') {
    const other = planetA === 'Vertex' ? planetB : planetA;
    const meaning = VERTEX_MEANINGS[other] || `fate activated through this energy`;
    return `${pair}. ${geom}. ${meaning}.`;
  }

  const theme = PAIR_THEMES[pairKey(planetA, planetB)];
  if (theme) {
    return `${pair}. ${geom}. ${rel}. ${theme}.`;
  }
  return `${pair}. ${geom}. ${rel}.`;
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
  const sensitive = new Set(['NorthNode', 'Vertex']);

  // Keep planet aspects separate from node/vertex — the nodes & vertex are
  // added alongside the rest, never in place of the planet aspects.
  const planetAspects = aspects.filter(a => !sensitive.has(a.planetA) && !sensitive.has(a.planetB));
  const nodeVertexAspects = aspects.filter(a => sensitive.has(a.planetA) || sensitive.has(a.planetB));

  const PLANET_ORDER = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
  const planetRank = (name) => {
    const idx = PLANET_ORDER.indexOf(name);
    return idx === -1 ? PLANET_ORDER.length : idx;
  };
  const sortByPlanet = (a, b) => {
    const rankA = Math.min(planetRank(a.planetA), planetRank(a.planetB));
    const rankB = Math.min(planetRank(b.planetA), planetRank(b.planetB));
    if (rankA !== rankB) return rankA - rankB;
    return a.orb - b.orb;
  };

  const allPlanetAspects = [...planetAspects].sort(sortByPlanet);
  const allNodeVertex = [...nodeVertexAspects].sort(sortByPlanet);

  const aspectLines = allPlanetAspects.map((a) => ({
    label: `${display(a.planetA)} ${a.aspect} ${display(a.planetB)}`,
    planetA: display(a.planetA),
    planetB: display(a.planetB),
    interpretation: interpretAspect(a),
  }));

  const nodeVertexLines = allNodeVertex.map((a) => ({
    label: `${display(a.planetA)} ${a.aspect} ${display(a.planetB)}`,
    planetA: display(a.planetA),
    planetB: display(a.planetB),
    interpretation: interpretAspect(a),
  }));

  // Overlays: planets first, node/vertex appended after — all included
  const yourOverlays = [
    ...overlaysYouToThem.filter(o => !sensitive.has(o.planet)),
    ...overlaysYouToThem.filter(o => sensitive.has(o.planet))
  ].map((o) => ({
    label: `${display(o.planet)} in their ${o.house}${ordinal(o.house)}`,
    interpretation: interpretOverlay(o, "youToThem"),
  }));

  const theirOverlays = [
    ...overlaysThemToYou.filter(o => !sensitive.has(o.planet)),
    ...overlaysThemToYou.filter(o => sensitive.has(o.planet))
  ].map((o) => ({
    label: `${display(o.planet)} in thy ${o.house}${ordinal(o.house)}`,
    interpretation: interpretOverlay(o, "themToYou"),
  }));

  return { aspectLines, nodeVertexLines, yourOverlays, theirOverlays };
}