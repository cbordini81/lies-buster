import { bodyName } from "@/lib/astroLabels";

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
  Lilith:    { verb: "shadows",      gift: "Thy Black Moon falls upon this realm — the exiled self surfaces here, the wild instinct that asks to be reclaimed rather than hidden." },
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
  Lilith:     "the Black Moon — the shadow-self, the wild and repressed instinct that surfaces through intimacy and desire",
  Pallas:     "the asteroid of wisdom — strategy, pattern-recognition, and creative intelligence",
  Eros:       "the asteroid of soul-desire — erotic love and the longing that draws one toward what it most wants",
  Juno:       "the asteroid of commitment — soul-contracts and the sacred bond of partnership",
  Industria:  "the asteroid of vocation — devoted work and the craft one is meant to build in the world",
  Ascendant:  "the Ascendant — the mask of first impression and the lens through which one meets the world",
  Descendant: "the Descendant — the threshold of partnership and what one seeks in the other",
  Midheaven:  "the Midheaven — the crown of calling, public role, and the legacy one is building",
  IC:         "the IC — the roots, the ancestral ground, and the private foundation beneath all things",
};

const display = (n) => {
  if (n === 'NorthNode') return 'North Node';
  if (n === 'Lilith') return 'Black Moon Lilith';
  return n;
};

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
  "Pallas-Sun":      "the pattern-seer meets the radiant core — strategic intelligence that illuminates the essence, the wisdom that helps the other see themselves more clearly; one brings the vision and the other the life, and together they read the design within the living",
  "Pallas-Moon":     "the strategist meets the inner tide — emotional intelligence and the wisdom that reads patterns in feeling; one sees the design beneath the other's depths, and the heart learns to trust the pattern-seer's counsel",
  "Pallas-Mercury":  "the pattern-seer meets the messenger — thought given strategic depth, words that see the larger design; conversations between them reveal the pattern hiding in the details, and the mind is sharpened by wisdom",
  "Pallas-Venus":    "the wisdom-keeper meets beauty — affection given strategic grace, love that sees the pattern within the beloved; one brings the vision and the other the warmth, and the bond is both beautiful and wise",
  "Pallas-Mars":     "the strategist meets the forge — drive given direction and design, will that serves a larger pattern; one sees where the other's energy truly belongs, and the forge is tempered by foresight",
  "Pallas-Jupiter":  "the wisdom-keeper meets the seeker — growth through strategic vision, faith that sees the larger design; one expands the other's understanding of the pattern, and meaning is found in the architecture of things",
  "Pallas-Saturn":   "the pattern-seer meets the keeper — wisdom given structure and endurance, the design held to the test of time; one brings the vision and the other the patience, and what they build is both far-seeing and lasting",
  "Pallas-Uranus":   "the strategist meets the awakener — original thought that sees the pattern in the new, wisdom that breaks old forms with foresight; one reads the design in the other's revolution, and change is given intelligent direction",
  "Pallas-Neptune":  "the wisdom-keeper meets the oceanic — the pattern-seer meets the dream, strategic intelligence that reads the currents beneath the surface; one sees the design in the other's visions, and the dream is given a wise frame",
  "Pallas-Pluto":    "the strategist meets the underworld — wisdom that reads the deep design, the pattern-seer who sees the structure within transformation; one reads the design in the other's power, and the deep is given intelligent purpose",
  "Eros-Sun":        "soul-desire meets the radiant core — the longing that draws toward what it most wants meets the essence; one's erotic pull illuminates the other's self, and the attraction is to the very core of who they are",
  "Eros-Moon":       "soul-desire meets the inner tide — the erotic longing meets the emotional depths; one's desire stirs the other's feeling, and the bond is both passionate and deeply tender, the body and the heart drawn together",
  "Eros-Mercury":    "soul-desire meets the messenger — words that carry the erotic charge, thoughts drawn toward what they most want; conversations between them are charged with desire, and the mind is pulled by the longing",
  "Eros-Venus":      "soul-desire meets beauty — the deepest longing meets affection and love; the attraction here is soul-deep, erotic and romantic at once, and the chemistry is both passionate and tender",
  "Eros-Mars":       "soul-desire meets the forge — the erotic pull meets the drive, desire and will intertwined; the passion between them is total, the longing and the pursuit fused into a single force",
  "Eros-Jupiter":    "soul-desire meets the seeker — the longing that expands toward meaning, desire blessed by growth and faith; one's erotic pull opens the other's horizons, and the attraction feels like an adventure of the soul",
  "Eros-Saturn":     "soul-desire meets the keeper — the longing tested by time, desire given endurance and commitment; the attraction is no passing spark but a slow-burning devotion, and the bond asks for patience to feel its full depth",
  "Eros-Uranus":     "soul-desire meets the awakener — the erotic pull that arrives in sudden flashes, desire that breaks old forms; one ignites the other's longing unpredictably, and the attraction is electric and liberating",
  "Eros-Neptune":    "soul-desire meets the oceanic — the longing that dissolves boundaries, desire touched with the divine and the dream; the attraction is idealistic and all-encompassing, and the bond asks for both the dream and the truth to stay whole",
  "Eros-Pluto":      "soul-desire meets the underworld — the erotic pull that goes all the way to the soul, desire and deep power intertwined; the attraction is total and uncompromising, and the bond asks for both passion and the willingness to be transformed",
  "Juno-Sun":        "the bond-keeper meets the radiant core — commitment that honours the essence, the sacred contract that recognises the self; one brings the devotion and the other the life, and the bond is lasting because it is taken seriously",
  "Juno-Moon":       "the bond-keeper meets the inner tide — commitment that honours the feeling, the sacred contract of the heart; one offers the devotion and the other the depth, and the emotional bond is both committed and nurturing",
  "Juno-Mercury":    "the bond-keeper meets the messenger — commitment in communication, the sacred contract spoken and understood; one brings the devotion and the other the words, and the bond is built on promises kept and understood",
  "Juno-Venus":      "the bond-keeper meets beauty — commitment in love, the sacred contract of affection; one brings the devotion and the other the warmth, and the love here is both passionate and committed, the kind that endures",
  "Juno-Mars":       "the bond-keeper meets the forge — commitment that honours the drive, the sacred contract of shared will; one brings the devotion and the other the passion, and the bond is both committed and dynamic",
  "Juno-Jupiter":    "the bond-keeper meets the seeker — commitment blessed by growth, the sacred contract that expands; one brings the devotion and the other the faith, and the bond grows wider and more generous over time",
  "Juno-Saturn":     "the bond-keeper meets the keeper — commitment upon commitment, the sacred contract tested and proven by time; both bring endurance and devotion, and the bond is a fortress of the soul, lasting because both take it seriously",
  "Juno-Uranus":     "the bond-keeper meets the awakener — commitment that breaks the mould, the sacred contract reinvented; one brings the devotion and the other the freedom, and the bond stays alive by redefining what commitment can be",
  "Juno-Neptune":    "the bond-keeper meets the oceanic — commitment touched with the divine, the sacred contract as a soul-bond; one brings the devotion and the other the dream, and the bond feels both destined and ideal, asking for both the vision and the truth",
  "Juno-Pluto":      "the bond-keeper meets the underworld — commitment that goes to the soul, the sacred contract as a bond of deep power; one brings the devotion and the other the transformation, and the bond is total, uncompromising, and remaking",
  "Industria-Sun":   "the craft meets the radiant core — vocation that honours the essence, the work that serves the self; one brings the devoted work and the other the life, and the calling is both personal and purposeful",
  "Industria-Moon":  "the craft meets the inner tide — vocation that honours the feeling, the work that serves the heart; one brings the devoted work and the other the depth, and the calling is both nurturing and purposeful",
  "Industria-Mercury":"the craft meets the messenger — vocation in communication, the work of words and ideas; one brings the devoted work and the other the words, and the calling is both articulate and purposeful",
  "Industria-Venus": "the craft meets beauty — vocation that serves love and beauty, the work of art and affection; one brings the devoted work and the other the warmth, and the calling is both beautiful and purposeful",
  "Industria-Mars":  "the craft meets the forge — vocation that serves the drive, the work of will and passion; one brings the devoted work and the other the energy, and the calling is both dynamic and purposeful",
  "Industria-Jupiter":"the craft meets the seeker — vocation blessed by growth, the work that expands; one brings the devoted work and the other the faith, and the calling grows wider and more meaningful over time",
  "Industria-Saturn": "the craft meets the keeper — vocation given structure and endurance, the work that lasts; one brings the devoted work and the other the patience, and the calling is both far-seeing and lasting",
  "Industria-Uranus": "the craft meets the awakener — vocation that breaks the mould, the work of originality and change; one brings the devoted work and the other the revolution, and the calling is reinvented by the new",
  "Industria-Neptune":"the craft meets the oceanic — vocation touched with the dream, the work of imagination and the unseen; one brings the devoted work and the other the vision, and the calling is both inspired and purposeful",
  "Industria-Pluto": "the craft meets the underworld — vocation that goes to the deep, the work of transformation and power; one brings the devoted work and the other the transformation, and the calling is total, uncompromising, and remaking",
  "Eros-Juno":       "soul-desire meets the bond-keeper — the erotic longing meets the sacred contract, passion and commitment intertwined; one brings the desire and the other the devotion, and the bond is both passionate and lasting",
  "Eros-Pallas":     "soul-desire meets the strategist — the erotic pull given intelligent design, desire that sees the pattern; one brings the longing and the other the wisdom, and the attraction is both passionate and far-seeing",
  "Eros-Industria":  "soul-desire meets the craft — the erotic longing in service of vocation, desire that drives the work; one brings the passion and the other the devotion, and the calling is fueled by soul-desire",
  "Juno-Pallas":     "the bond-keeper meets the strategist — commitment given intelligent design, the sacred contract seen with wisdom; one brings the devotion and the other the foresight, and the bond is both committed and far-seeing",
  "Juno-Industria":  "the bond-keeper meets the craft — commitment in service of vocation, the sacred contract of shared work; one brings the devotion and the other the calling, and the bond is built through shared purpose",
  "Industria-Pallas":"the craft meets the strategist — vocation given intelligent design, the work that sees the pattern; one brings the devoted work and the other the wisdom, and the calling is both purposeful and far-seeing",
};

function pairKey(a, b) {
  return [a, b].sort().join("-");
}

import { NODE_ASPECTS, VERTEX_ASPECTS } from "@/lib/synastryNodeAspects";
import { PAIR_ASPECTS } from "@/lib/synastryPairAspects";
import { PAIR_ASPECTS_OUTER } from "@/lib/synastryPairAspectsOuter";
import { getItalian } from "@/lib/italianInterpretations";
import { LILITH_ASPECTS } from "@/lib/synastryLilithAspects";
import { CHIRON_ASPECTS } from "@/lib/synastryChironAspects";
import { VESTA_ASPECTS } from "@/lib/synastryVestaAspects";
import { CERES_ASPECTS } from "@/lib/synastryCeresAspects";
import { KARMA_ASPECTS } from "@/lib/synastryKarmaAspects";
import { DESTINY_ASPECTS } from "@/lib/synastryDestinyAspects";
import { INDUSTRIA_ASPECTS } from "@/lib/synastryIndustriaAspects";
import { FORTUNA_ASPECTS } from "@/lib/synastryFortunaAspects";
import { VALENTINE_ASPECTS } from "@/lib/synastryValentineAspects";
import { ASTEROID_NODE_ASPECTS, ASTEROID_VERTEX_ASPECTS, ASTEROID_LILITH_ASPECTS } from "@/lib/synastryAsteroidPoints";
import { VESTA_MINOR, CERES_MINOR, DESTINY_MINOR, FORTUNA_MINOR, VALENTINE_MINOR } from "@/lib/synastryAsteroidBodies";
import { interpretBodyOverlay } from "@/lib/synastryAsteroidOverlays";
import { normalizePairAspects } from "@/lib/pairAspectKeys";
import { ASTEROID_PAIR_LINES } from "@/lib/synastryAsteroidPairReadings";
import { aspectClause, composeLivedReading } from "@/lib/synastryLivedFallback";

const ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

// Merge both pair-aspect libraries into a single lookup. Their keys are written
// in the order an astrologer says the pair ("Sun|Moon", "Venus|Pluto") while the
// lookup sorts the names, so the keys are normalised here or the written
// readings never load and a vague template stands in for them.
const ALL_PAIR_ASPECTS = normalizePairAspects({ ...PAIR_ASPECTS, ...PAIR_ASPECTS_OUTER });

// Merge the 5 core asteroids into the node, vertex, and lilith lookups.
const NODE_ASPECTS_ALL = { ...NODE_ASPECTS, ...ASTEROID_NODE_ASPECTS };
const VERTEX_ASPECTS_ALL = { ...VERTEX_ASPECTS, ...ASTEROID_VERTEX_ASPECTS };
const LILITH_ASPECTS_ALL = { ...LILITH_ASPECTS, ...ASTEROID_LILITH_ASPECTS };

// Merge minor-body aspects into each asteroid's synastry library.
const VESTA_ASPECTS_ALL = { ...VESTA_ASPECTS, ...VESTA_MINOR };
const CERES_ASPECTS_ALL = { ...CERES_ASPECTS, ...CERES_MINOR };
const DESTINY_ASPECTS_ALL = { ...DESTINY_ASPECTS, ...DESTINY_MINOR };
const FORTUNA_ASPECTS_ALL = { ...FORTUNA_ASPECTS, ...FORTUNA_MINOR };
const VALENTINE_ASPECTS_ALL = { ...VALENTINE_ASPECTS, ...VALENTINE_MINOR };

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
  Pallas:    "the pattern-seeing wisdom called toward the soul's evolutionary path — the strategic mind becomes a compass for the karmic road, recognising the deeper design in what unfolds between them",
  Eros:      "soul-desire aimed at destiny — the erotic longing that draws one toward what it most wants becomes the compass of karmic growth, the pull pointing toward what the soul came here to learn through the other",
  Juno:      "the sacred bond woven into the karmic path — the soul-contracts formed here are part of the destiny, partnerships that serve the soul's evolution and feel written into the reason they met",
  Industria: "the vocation aligned with destiny — the craft one is meant to build becomes the vehicle of karmic growth, the devoted work that serves the soul's purpose through this connection",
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
  Pallas:    "strategic wisdom arriving through fateful encounter — the pattern-seeing mind awakened at destiny's gate, and the meetings here carry a design the intelligence can read, as if the encounter itself were a puzzle meant for them",
  Eros:      "soul-desire ignited by fate — the erotic longing arrives unbidden through the vertex, desire that feels written in the stars, the pull toward the other surfacing as if the meeting were always meant",
  Juno:      "commitment forged by fateful encounter — the sacred bond of partnership arrives through destiny's gate, a soul-contract that feels pre-written, as though the promise between them was drafted before they ever met",
  Industria: "vocation activated at destiny's threshold — the craft one is meant to build is awakened through fateful meeting, the work that arrives as if called forth by the encounter itself",
};

const LILITH_MEANINGS = {
  Sun:     "the shadow meeting the essence — the exiled self drawn out by the other's light, a wildness activated through being seen",
  Moon:    "the shadow meeting the inner tide — repressed depths stirring the other's emotional currents, a rawness surfaced through intimacy",
  Mercury: "the shadow meeting the messenger — the unsayable finding words, hidden truths drawn out through the other's voice",
  Venus:   "the shadow meeting beauty — repressed desire activated by the other's affection, a hunger surfaced through love and attraction",
  Mars:    "the shadow meeting the forge — suppressed wildness igniting the other's drive, a combustive intensity between instinct and will",
  Jupiter: "the shadow meeting the seeker — repressed excess awakened by the other's faith, a hunger enlarged through shared meaning",
  Saturn:  "the shadow meeting the keeper — the wild self contained or confined by the other's structure, a gravity between instinct and control",
  Uranus:  "the shadow meeting the awakener — the exiled self liberated by the other's freedom, an electric break with what was repressed",
  Neptune: "the shadow meeting the oceanic — repressed longing dissolved into the other's dream, a seductive blurring of desire and illusion",
  Pluto:   "the shadow meeting the underworld — the deep instinct meeting the other's power, a consuming transformation between two depths",
  NorthNode: "the shadow meeting the path of growth — the exiled self drawn forward by the other's karmic direction, a wildness asked to come along rather than be left behind",
  Vertex:    "the shadow meeting the fateful gate — the exiled self surfaced through the other's threshold of encounter, a wildness activated by destiny's electric pull",
};

export function interpretAspect(aspect, lang = "en") {
  const { planetA, planetB } = aspect;
  const a = ASPECTS[aspect.aspect];
  const geom = a?.geom || `a ${aspect.aspect} between them`;
  const meet = ASPECT_MEET[aspect.aspect] || "meet across the wheel";

  const dA = display(planetA);
  const dB = display(planetB);
  const mA = BODY_MEANINGS[planetA];
  const mB = BODY_MEANINGS[planetB];
  const pair = `The energy of ${energy(dA, mA)} and ${energy(dB, mB)} ${meet}`;

  // North Node aspects — points of destiny and karmic direction.
  // Each planet-to-node pair has its own detailed, aspect-specific reading
  // (written like a professional astrologer, with practical examples) rather
  // than a single vague phrase reused for every aspect type.
  if (planetA === 'NorthNode' || planetB === 'NorthNode') {
    const other = planetA === 'NorthNode' ? planetB : planetA;
    const aspectIndex = ASPECT_ORDER.indexOf(aspect.aspect);
    const readings = NODE_ASPECTS_ALL[other];
    if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
      return readings[aspectIndex];
    }
    // Fallback only for an unrecognised body or aspect type
    const meaning = NODE_MEANINGS[other] || `the karmic path stirred by this encounter`;
    return `${pair}. ${geom}. ${meaning}.`;
  }
  // Vertex aspects — the electric gate of fateful encounter
  if (planetA === 'Vertex' || planetB === 'Vertex') {
    const other = planetA === 'Vertex' ? planetB : planetA;
    const aspectIndex = ASPECT_ORDER.indexOf(aspect.aspect);
    const readings = VERTEX_ASPECTS_ALL[other];
    if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
      return readings[aspectIndex];
    }
    const meaning = VERTEX_MEANINGS[other] || `a fateful thread surfacing through this encounter`;
    return `${pair}. ${geom}. ${meaning}.`;
  }

  // Lilith aspects — the shadow-self activated through the bond
  if (planetA === 'Lilith' || planetB === 'Lilith') {
    const other = planetA === 'Lilith' ? planetB : planetA;
    const aspectIndex = ASPECT_ORDER.indexOf(aspect.aspect);
    const readings = LILITH_ASPECTS_ALL[other];
    if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
      return readings[aspectIndex];
    }
    const meaning = LILITH_MEANINGS[other] || `the shadow-self stirred by this encounter`;
    return `${pair}. ${geom}. ${meaning}.`;
  }

  // Dedicated asteroid aspect libraries — each asteroid has its own file
  // with detailed, aspect-specific readings for every planet contact.
  const ASTEROID_LIBS = [
    { names: ['Vesta'],      lib: VESTA_ASPECTS_ALL,      fallback: 'the sacred flame tended through this encounter' },
    { names: ['Ceres'],      lib: CERES_ASPECTS_ALL,      fallback: 'the nurturing cycle stirred by this encounter' },
    { names: ['Karma'],      lib: KARMA_ASPECTS,          fallback: 'the threads of cause and consequence woven through this encounter' },
    { names: ['Destiny'],    lib: DESTINY_ASPECTS_ALL,    fallback: 'the sense of purpose activated through this encounter' },
    { names: ['Industria'],  lib: INDUSTRIA_ASPECTS,      fallback: 'the devoted craft awakened through this encounter' },
    { names: ['Fortuna'],    lib: FORTUNA_ASPECTS_ALL,    fallback: 'the wheel of fortune turning through this encounter' },
    { names: ['Valentine'],  lib: VALENTINE_ASPECTS_ALL,  fallback: 'the sacrificial love awakened through this encounter' },
    { names: ['Chiron'],     lib: CHIRON_ASPECTS,         fallback: 'the wound and its gift stirred through this encounter' },
  ];
  for (const { names, lib, fallback } of ASTEROID_LIBS) {
    if (names.includes(planetA) || names.includes(planetB)) {
      const other = names.includes(planetA) ? planetB : planetA;
      const aspectIndex = ASPECT_ORDER.indexOf(aspect.aspect);
      const readings = lib[other];
      if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
        return readings[aspectIndex];
      }
      return `${pair}. ${geom}. ${fallback}.`;
    }
  }

  // Detailed, aspect-specific professional readings for each planet pair.
  // Each pair has five readings (one per aspect type) written with warmth,
  // real-life examples, and professional depth — drawing on the approaches
  // of Discepolo, Ambelain, Albanese, and des Lonchamps.
  const aspectIndex = ASPECT_ORDER.indexOf(aspect.aspect);
  const pairKeyDetailed = [planetA, planetB].sort().join("|");

  // Italian translations are loaded on demand — see italianInterpretations.js.
  if (lang === "it") {
    const it = getItalian();
    if (it?.synastryPairs) {
      const itReadings = normalizePairAspects(it.synastryPairs)[pairKeyDetailed];
      if (itReadings && aspectIndex >= 0 && itReadings[aspectIndex]) {
        return itReadings[aspectIndex];
      }
    }
  }

  const readings = ALL_PAIR_ASPECTS[pairKeyDetailed];
  if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
    return readings[aspectIndex];
  }

  // The asteroids that carry no book of their own — Amor, Eros, Juno, Pallas,
  // Atlas — have a written line for every planet they touch.
  const written = ASTEROID_PAIR_LINES[pairKeyDetailed];
  if (written) return `${written} ${aspectClause(aspect.aspect, planetA, planetB)}`;

  // Anything else — two asteroids, an asteroid against a point — is composed
  // from what each body actually does between two people. The old abstract
  // refrains ("two energies in flowing accord") are gone: they said nothing a
  // reader could recognise in their own week.
  const theme = PAIR_THEMES[pairKey(planetA, planetB)];
  if (theme) return `${theme[0].toUpperCase()}${theme.slice(1)}. ${aspectClause(aspect.aspect, planetA, planetB)}`;
  return composeLivedReading(planetA, planetB, aspect.aspect);
}

export function interpretOverlay(overlay, direction = "youToThem", lang = "en") {
  // The Sun, the Moon and the asteroids carry full house readings of their own.
  const bodyReading = interpretBodyOverlay(overlay, direction, lang);
  if (bodyReading) return bodyReading;
  if (lang === "it") {
    const houseIt = HOUSES_IT[overlay.house] || `la ${overlay.house}ª casa`;
    const pIt = PLANET_OVERLAY_IT[overlay.planet];
    // The partner is one person, so Italian takes the singular "suo"/"sua",
    // never the plural "loro". The planet is named in Italian too, and the
    // house is carried by its own article so a verb like "si posa dentro"
    // never collides with it.
    const planetIt = bodyName(overlay.planet, "it");
    if (!pIt) return `Il tuo ${planetIt} entra nella sua ${overlay.house}ª casa, ${houseIt}.`;
    const subject = direction === "youToThem" ? "Il tuo" : "Il suo";
    const possessor = direction === "youToThem" ? "la sua" : "la tua";
    return `${subject} ${planetIt} ${pIt.verb} ${possessor} ${overlay.house}ª casa, ${houseIt}. ${pIt.gift}`;
  }
  const p = PLANET_OVERLAY[overlay.planet];
  const house = HOUSES[overlay.house] || `the ${overlay.house}th realm`;
  if (!p) return `Thy ${overlay.planet} enters their ${overlay.house}${ordinal(overlay.house)} house, the realm of ${house}.`;

  const subject = direction === "youToThem" ? "Thy" : "Their";
  const possessor = direction === "youToThem" ? "their" : "thy";
  return `${subject} ${overlay.planet} ${p.verb} ${possessor} ${overlay.house}${ordinal(overlay.house)} house, the realm of ${house}. ${p.gift}`;
}

// Italian versions of the overlay descriptions and house meanings.
const HOUSES_IT = {
  1:  "il sé e la prima impressione, la soglia dell'identità",
  2:  "i valori e ciò che è custodito, il tesoro dell'anima",
  3:  "la comunicazione e la via vicina, le parole tra vicini",
  4:  "la casa, le radici e il focolare, il suolo ancestrale",
  5:  "la gioia, la creazione e il gioco del cuore, il campo dell'amore",
  6:  "il servizio, la salute e il ritmo quotidiano, la devozione del quotidiano",
  7:  "la coppia e lo specchio dell'altro, il legame a due",
  8:  "la trasformazione e le profondità condivise, le acque profonde del destino",
  9:  "il significato, il viaggio e la via lontana, la ricerca della verità",
  10: "la vocazione, la carriera e la vetta pubblica, la corona dello scopo",
  11: "le speranze, i sogni e gli spiriti affini, il cerchio delle stelle",
  12: "l'invisibile e il tempio nascosto, le correnti sotto tutte le cose",
};

const PLANET_OVERLAY_IT = {
  Sun:     { verb: "illumina",   gift: "La tua luce brilla ovunque questo regno tocchi — la tua essenza diventa una lampada per la sua casa." },
  Moon:    { verb: "si posa dentro", gift: "La tua marea interiore plasma le acque di questa casa — le correnti emotive scorrono sotto il suo pavimento." },
  Mercury: { verb: "sussurra attraverso", gift: "Le tue parole e i tuoi pensieri colorano questa parte del suo mondo — il messaggero cammina libero in queste sale." },
  Venus:   { verb: "adorna",     gift: "Il tuo affetto e la tua bellezza portano grazia in questo regno — l'amore addolcisce tutto ciò che vi dimora." },
  Mars:    { verb: "accende",    gift: "La tua passione e il tuo impulso risvegliano i fuochi di questa casa — il desiderio smuove le braci di questo regno." },
  Jupiter: { verb: "benedice",   gift: "La tua generosità e la tua crescita espandono quest'area della sua vita — la fortuna spalanca le porte." },
  Saturn:  { verb: "ancora",     gift: "La tua pazienza e la tua saggezza portano struttura in questo regno — il guardiano pianta il suo bastone su questo suolo." },
  Uranus:  { verb: "elettrizza",  gift: "La tua libertà e la tua originalità risvegliano questo regno — cambi improvvisi e visioni fresche spezzano le vecchie forme di questa casa." },
  Neptune: { verb: "sogna attraverso", gift: "I tuoi sogni e il tuo anelito colorano questo regno — le correnti invisibili scorrono sotto il suo pavimento, e l'immaginazione addolcisce tutto ciò che vi dimora." },
  Pluto:   { verb: "trasforma",   gift: "Il tuo potere profondo ridefinisce questo regno — ciò che era sepolto qui risorge, e la casa è rifatta dal fuoco della trasformazione." },
  NorthNode: { verb: "indica verso", gift: "Il tuo Nodo Nord si volge verso questo regno — il destino chiama attraverso questa casa, il cammino della crescita passa di qui." },
  Vertex:    { verb: "elettrizza",  gift: "Il tuo vertice illumina questo regno — incontri fatidici arrivano attraverso questa casa, la porta del destino si trova qui." },
  Lilith:    { verb: "adombra",     gift: "La tua Luna Nera cade su questo regno — il sé esiliato affiora qui, l'istinto selvaggio che chiede di essere riconquistato anziché nascosto." },
};

export function generateMysticalSummary(chartData, lang = "en") {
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
    // The raw names, so a reader's language can name the pair itself.
    bodyA: a.planetA,
    bodyB: a.planetB,
    aspect: a.aspect,
    interpretation: interpretAspect(a, lang),
  }));

  const nodeVertexLines = allNodeVertex.map((a) => ({
    label: `${display(a.planetA)} ${a.aspect} ${display(a.planetB)}`,
    planetA: display(a.planetA),
    planetB: display(a.planetB),
    bodyA: a.planetA,
    bodyB: a.planetB,
    aspect: a.aspect,
    interpretation: interpretAspect(a, lang),
  }));

  // Overlays: planets first, node/vertex appended after — all included
  const yourOverlays = [
    ...overlaysYouToThem.filter(o => !sensitive.has(o.planet)),
    ...overlaysYouToThem.filter(o => sensitive.has(o.planet))
  ].map((o) => ({
    label: `${display(o.planet)} in their ${o.house}${ordinal(o.house)}`,
    planet: o.planet,
    house: o.house,
    interpretation: interpretOverlay(o, "youToThem", lang),
  }));

  const theirOverlays = [
    ...overlaysThemToYou.filter(o => !sensitive.has(o.planet)),
    ...overlaysThemToYou.filter(o => sensitive.has(o.planet))
  ].map((o) => ({
    label: `${display(o.planet)} in thy ${o.house}${ordinal(o.house)}`,
    planet: o.planet,
    house: o.house,
    interpretation: interpretOverlay(o, "themToYou", lang),
  }));

  return { aspectLines, nodeVertexLines, yourOverlays, theirOverlays };
}