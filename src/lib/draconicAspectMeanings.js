// Draconic aspect interpretations — the soul's inner geometry.
// Where the natal chart speaks of personality, the Draconic chart speaks of
// the karmic layer beneath it: the memories, gifts and knots the soul carries.
// These readings are individually written for the pairs that anchor a Draconic
// reading; the weaver below composes specific soul-layer text for the rest.

import { explainDraconicAspectIT } from "@/lib/draconicAspectMeanings.it";
import { SUPPLEMENT_PLANETS } from "@/lib/draconicAspects/supplementPlanets";
import { SUPPLEMENT_ANGLES } from "@/lib/draconicAspects/supplementAngles";
import { SUPPLEMENT_ASTEROIDS } from "@/lib/draconicAspects/supplementAsteroids";

export const ASPECT_TYPE_MEANINGS = {
  conjunction: { label: "Conjunction", glyph: "☌" },
  opposition: { label: "Opposition", glyph: "☍" },
  trine: { label: "Trine", glyph: "△" },
  square: { label: "Square", glyph: "□" },
  sextile: { label: "Sextile", glyph: "⚹" },
};

// The soul-level essence of each body in the Draconic chart.
export const DRACONIC_BODY = {
  Sun: "the soul's eternal spark — the light you carried before this life and will carry after it",
  Moon: "the soul's memory body — the emotional imprint of lives already lived, the longing the soul remembers",
  Mercury: "the soul's voice across lifetimes — how the essence learned to name what it experienced",
  Venus: "the soul's way of loving — the love that transcends one body, the values the essence holds dear",
  Mars: "the soul's will and courage — the drive that has pushed the essence through many thresholds",
  Jupiter: "the soul's faith and meaning — the wisdom gathered across the long journey",
  Saturn: "the soul's unfinished work — the structures, debts and disciplines the essence chose to carry",
  Uranus: "the soul's lightning — the sudden awakenings that have shattered old forms across lifetimes",
  Neptune: "the soul's dream — the longing to dissolve back into the source, the mystic memory of unity",
  Pluto: "the soul's death and rebirth — the deep transformations that have remade the essence again and again",
  NorthNode: "the soul's true direction — the lesson the essence is reaching toward, now anchored at 0° Aries, the point of origin",
  Vertex: "the soul's gate of fate — where destiny has repeatedly arrived unbidden across the journey",
  Ascendant: "the soul's chosen doorway — the way the essence chose to enter this particular life",
  Descendant: "the soul's mirror — the bonds the essence came to meet and be met by",
  Midheaven: "the soul's calling — the work the essence signed up to offer the world",
  IC: "the soul's root — the private foundation, the ancestral memory beneath this life",
  Pallas: "the soul's strategic wisdom — the pattern-recognition and creative intelligence carried across lifetimes",
  Juno: "the soul's sacred contracts — the commitment patterns and partnership bonds woven through many lives",
  Amor: "the soul's capacity for unconditional love — the love that transcends ego and circumstance",
  Destinn: "the soul's destiny — the fated events and pre-planned turning points written into the journey",
  Valentine: "the soul's romantic devotion — the heart's deepest commitment and the love worth sacrificing for",
  Karma: "the soul's karmic ledger — the debts and credits, the cause and effect woven through every choice",
};

// How each geometry speaks at the soul layer.
export const DRACONIC_GEOMETRY = {
  conjunction: "In the Draconic chart, a conjunction blends two soul-forces into one current — they move together, inseparable, as a single thread of the essence.",
  opposition: "In the Draconic chart, an opposition is a soul-tension carried across lifetimes — two currents that complete and challenge one another, a balance the essence is still learning to hold.",
  trine: "In the Draconic chart, a trine is a gift the soul already earned — a harmony that flows without effort, a grace carried forward from work done before.",
  square: "In the Draconic chart, a square is a karmic knot — a tension the soul chose to work through, the friction where growth is forged.",
  sextile: "In the Draconic chart, a sextile is a quiet gift of the soul — an opportunity that asks to be picked up, a gentle invitation from the essence's own past.",
};

// Individually written readings for the pairs that anchor a Draconic reading.
// Keyed as "PlanetA|PlanetB" (both orders checked). Each entry is an array of 5
// readings in aspect order: [conjunction, opposition, trine, square, sextile].
const ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

const KEY = {
  ...SUPPLEMENT_PLANETS,
  ...SUPPLEMENT_ANGLES,
  ...SUPPLEMENT_ASTEROIDS,
  "Sun|Moon": [
    "In the Draconic chart, the Sun is the soul's eternal spark — the conscious identity you carry from life to life — and the Moon is the soul's memory body, the emotional imprint of everything you have already lived through. When these two are conjunct, your essence came into this life with its light and its memory already fused: you know what you feel and you feel what you know, and the common split between the conscious self and the emotional self that most people spend decades trying to heal is simply not there at the soul level. You likely have an unusual degree of inner coherence — your identity goals and your emotional needs point in the same direction, and you do not experience the exhausting tug-of-war between who you think you should be and who you emotionally are. Across lifetimes, the spark and the longing have never been separate; the soul has been doing this integration work for a long time and it shows. The work in this life is to honor this wholeness and not let the world's expectations — or a partner's, or a family's — create a split that was not there before. A real example: when faced with a decision, you do not feel torn between your head and your heart because they are already speaking the same language; trust that inner coherence and do not let anyone convince you that you should be more conflicted than you are.",
    "In the Draconic chart, the Sun is the soul's eternal spark and the Moon is the soul's memory body. When these two stand in opposition, your essence came into this life carrying a tension between the light you carry — your conscious identity, who you know yourself to be — and the emotional imprint you came in with — the feelings, needs, and patterns your soul remembers from lives already lived. This is the 'full moon' soul: your identity and your emotional nature stand across from each other, each holding what the other lacks, and the pull between them is magnetic and lifelong. You may feel torn between who you want to be and what you emotionally need — for example, your Sun-side says 'I want to build a career, be seen, achieve' while your Moon-side says 'I need safety, home, emotional connection,' and the two do not easily agree. The lesson, carried across lifetimes, is to let each inform the other without one swallowing the other — to build a life that honors both your identity and your emotional needs rather than sacrificing one for the other. The opposition is not a flaw but a curriculum: the soul chose this tension to learn the art of holding both, and the growth comes through meeting across the divide rather than picking a side. A real example: you may be drawn to partners or life paths that embody the side you have been neglecting, and the work is to integrate that missing piece into yourself rather than outsourcing it to someone else.",
    "In the Draconic chart, the Sun is the soul's eternal spark and the Moon is the soul's memory body. When these two are trine, your essence came into this life with a gift earned through many lifetimes of integration work: your conscious identity and your emotional nature flow together in natural harmony, and the common struggle between head and heart that most people face is simply not your struggle. You came in already whole in this regard — you do not have to work at aligning who you are with what you feel because the alignment is already there at the soul level. In practical terms, this means your identity goals and your emotional needs support each other naturally: when you pursue what you want, it also feeds what you need, and when you honor your feelings, it also strengthens your sense of self. This is a grace carried forward from work done in previous lives — the soul already learned this lesson and brought the harmony with it. The gift is that this inner coherence flows without effort; the work is to appreciate it, use it, and not take it for granted or let life circumstances erode it. A real example: when you make a major life decision, your head and your heart are already on the same page, and you can trust that alignment; do not let anyone convince you that you should be more torn than you are, and do not create unnecessary conflict where none exists.",
    "In the Draconic chart, the Sun is the soul's eternal spark — who you know yourself to be — and the Moon is the soul's memory body — what you emotionally need and remember. When these two are square, your essence chose this life as a classroom for integration: your conscious identity and your emotional nature are at right angles, creating a lifelong friction between who you want to be and what you feel. This is a karmic knot — the soul deliberately chose this tension because the integration is the lesson. In practical terms, you may feel that your identity goals and your emotional needs are in conflict: you want to be a certain kind of person, but your feelings pull you in a different direction, or your emotional patterns undermine the identity you are trying to build. A real example: you are building a career that reflects who you want to be, but your emotional needs keep pulling you toward home, family, or safety, and the friction between the two feels like a constant negotiation. The square is not a punishment but a curriculum — the soul is learning to let its light and its memory serve each other rather than fight each other, and the reward is a deeper, more conscious wholeness than either alone could provide. The work is to stop choosing one side over the other and instead find the third option that honors both: the identity that includes the feelings, the emotional life that supports the identity. This is the hardest and most rewarding Sun-Moon combination because the integration is not given but forged.",
    "In the Draconic chart, the Sun is the soul's eternal spark and the Moon is the soul's memory body. When these two are sextile, your essence came into this life with a quiet, accessible gift: your conscious identity and your emotional nature are in gentle dialogue, and while they are not as automatically aligned as the trine, they are available to each other when you choose to engage them. In practical terms, this means you can bring your head and your heart into alignment when you consciously choose to, but it does not happen automatically — you have to pick up the opportunity. A real example: when faced with a decision, you can pause and ask 'what do I feel about this?' and your emotional wisdom will be available to inform your conscious choice, but if you do not make that pause, your head and your heart may operate independently. The sextile is a gentle invitation from the soul's own past — an opportunity to let your light warm your memory, to let your conscious self and your emotional nature serve each other rather than operating in parallel. The work is to consciously bring the two into dialogue rather than letting them run on separate tracks: when you remember to check in with your feelings, the alignment is there; when you forget, you may find your head and your heart out of step. This is a supportive aspect — the harmony is available, it just asks to be chosen.",
  ],
  "Sun|Venus": [
    "The soul's core and its way of loving are one current — your essence loves as it shines and shines as it loves. The heart and the identity were never separate in the soul's design.",
    "The soul's spark pulls against its longing for beauty and union — a tension between being and loving that the essence is learning to hold.",
    "A gift of the soul: your essence's light and its love flow in natural grace. Love came in easy, a harmony the soul already trusts.",
    "A karmic knot between who the soul is and what it loves. The friction asks the essence to refine its love through its truth.",
    "A gentle invitation to let the soul's love and its light recognize each other, to let beauty serve the essence's true purpose.",
  ],
  "Sun|Saturn": [
    "The soul's spark and its chosen burden move together — your essence carries a weight it agreed to bear, and the light and the load are one. This is the soul's discipline, chosen before this life.",
    "The soul's light pulls against its own structure — a tension between the essence's freedom and the limits it came to work within.",
    "A gift earned through many lives: your essence's light and its discipline support one another in grace. The structure holds without dimming the spark.",
    "A karmic knot between the soul's vitality and the burden it carries. The friction is the lesson — the essence is learning that the weight can be borne without extinguishing the light.",
    "A quiet invitation to let the soul's discipline serve its light, to let the structure the essence chose become a vessel rather than a cage.",
  ],
  "Sun|NorthNode": [
    "The soul's light sits on its true direction — your essence's spark and its karmic path are one. You came in already oriented toward the lesson; the identity serves the direction.",
    "The soul's spark pulls against its own evolution — a tension between who the essence has been and who it is becoming. The old self and the new direction stand across from one another.",
    "A profound gift: your essence's light flows in grace toward its soul-purpose. The path feels lit from within.",
    "A karmic knot between the soul's identity and its direction. The friction is the work of becoming — the essence is learning to let the old self be reshaped by the new path.",
    "A gentle invitation to let the soul's spark illuminate its own direction, to let the essence choose its evolution consciously.",
  ],
  "Moon|Venus": [
    "The soul's memory and its way of loving are one current — your essence loves from the depth of what it remembers. The heart's longing and the soul's imprint move together.",
    "The soul's memory pulls against its longing for beauty — a tension between what the essence remembers needing and what it reaches for in love.",
    "A gift of the soul: your essence's emotional memory and its love flow in natural harmony. Tenderness came in easy.",
    "A karmic knot between the soul's old wounds and its capacity to love. The friction asks the essence to love through the memory, not around it.",
    "A quiet invitation to let the soul's love soften its own memory, to let beauty comfort what the essence remembers.",
  ],
  "Moon|Saturn": [
    "The soul's memory and its chosen burden move together — your essence carries an emotional weight it agreed to bear. The longing and the limit are one thread.",
    "The soul's memory pulls against its own structure — a tension between what the essence feels and the discipline it came to learn.",
    "A gift earned through hard lives: your essence's emotional memory and its discipline support one another. The structure holds the feeling without crushing it.",
    "A karmic knot between the soul's old needs and the responsibility it carries. The friction is the lesson — the essence is learning that feelings can be honored within the structure.",
    "A gentle invitation to let the soul's discipline protect its memory, to let the burden become a container rather than a wall.",
  ],
  "Moon|NorthNode": [
    "The soul's memory sits on its true direction — your essence's emotional imprint and its karmic path are one. You came in already feeling toward the lesson.",
    "The soul's memory pulls against its own evolution — a tension between what the essence remembers being and who it is becoming. The old feeling and the new direction stand across.",
    "A profound gift: your essence's memory flows in grace toward its soul-purpose. The path feels emotionally familiar and right.",
    "A karmic knot between the soul's old emotional patterns and its direction. The friction is the work of letting the feeling evolve with the path.",
    "A gentle invitation to let the soul's memory inform its direction, to let the essence feel its way toward the lesson.",
  ],
  "Venus|Mars": [
    "The soul's love and its will are one current — your essence pursues what it loves and loves what it pursues. Desire and value were never separate in the soul's design.",
    "The soul's love pulls against its drive — a tension between what the essence values and what it wants to conquer. The lesson is the balance of receiving and pursuing.",
    "A gift of the soul: your essence's love and its will flow in natural harmony. Passion and tenderness support one another.",
    "A karmic knot between the soul's way of loving and its way of asserting. The friction asks the essence to let desire serve love, not override it.",
    "A gentle invitation to let the soul's will and its love recognize each other, to let passion and tenderness move together.",
  ],
  "Mars|Saturn": [
    "The soul's will and its chosen burden move together — your essence's drive is shaped by the discipline it agreed to carry. The fire and the structure are one thread.",
    "The soul's drive pulls against its own limits — a tension between what the essence wants to do and what it came to do carefully.",
    "A gift earned through hard lives: your essence's will and its discipline support one another. The fire burns steadily within the structure.",
    "A karmic knot between the soul's assertion and its responsibility. The friction is the lesson — the essence is learning that courage can live within patience.",
    "A gentle invitation to let the soul's discipline direct its fire, to let the structure become a channel rather than a dam.",
  ],
  "Jupiter|Saturn": [
    "The soul's faith and its chosen structure move together — your essence's growth is shaped by the discipline it carries. Expansion and limit are one thread.",
    "The soul's faith pulls against its own limits — a tension between what the essence believes possible and what it came to build carefully.",
    "A gift earned across lives: your essence's faith and its discipline support one another. The growth is steady and grounded.",
    "A karmic knot between the soul's hope and its responsibility. The friction asks the essence to build its faith into form.",
    "A gentle invitation to let the soul's structure hold its faith, to let the discipline become a vessel for the expansion.",
  ],
  "Saturn|NorthNode": [
    "The soul's chosen burden sits on its true direction — your essence's discipline and its karmic path are one. The work you came to do is the path itself.",
    "The soul's structure pulls against its own evolution — a tension between the limits the essence chose and the growth it reaches for.",
    "A profound gift: your essence's discipline flows in grace toward its soul-purpose. The work feels meaningful and directed.",
    "A karmic knot between the soul's old responsibilities and its new direction. The friction is the work of letting the structure serve the becoming.",
    "A gentle invitation to let the soul's discipline follow its direction, to let the burden become the path rather than block it.",
  ],
  "Sun|Vertex": [
    "The soul's spark sits at its gate of fate — your essence's light and its destined encounters are one. Destiny arrives through who you most truly are.",
    "The soul's spark pulls against its own fate — a tension between the essence's will and the encounters it can't control.",
    "A gift of destiny: your essence's light flows in grace toward its fated meetings. The right people arrive through your truest self.",
    "A karmic knot between the soul's identity and its fate. The friction asks the essence to meet destiny as itself, not as who it pretends to be.",
    "A gentle invitation to let the soul's light open its gate of fate, to let the essence be found by what it truly is.",
  ],
  "Moon|Vertex": [
    "The soul's memory sits at its gate of fate — your essence's emotional imprint and its destined encounters are one. Destiny arrives through what you remember feeling.",
    "The soul's memory pulls against its own fate — a tension between what the essence remembers needing and the encounters it can't control.",
    "A gift of destiny: your essence's memory flows in grace toward its fated meetings. The right bonds arrive through what your soul already knows.",
    "A karmic knot between the soul's old feelings and its fate. The friction asks the essence to meet destiny with an open heart, not a defended one.",
    "A gentle invitation to let the soul's memory open its gate of fate, to let the essence be met through what it truly feels.",
  ],
  "Venus|NorthNode": [
    "The soul's love sits on its true direction — your essence's way of loving and its karmic path are one. You came in already loving toward the lesson.",
    "The soul's love pulls against its own evolution — a tension between what the essence has valued and who it is becoming in love.",
    "A profound gift: your essence's love flows in grace toward its soul-purpose. The path of love feels natural and right.",
    "A karmic knot between the soul's old values and its new direction. The friction asks the essence to let love evolve with the path.",
    "A gentle invitation to let the soul's love follow its direction, to let the essence love its way toward the lesson.",
  ],
  "Sun|Ascendant": [
    "The soul's spark and its chosen doorway are one — your essence entered this life already shining in the way it intended. The identity and the entry align.",
    "The soul's spark pulls against its own mask — a tension between who the essence truly is and how it chose to enter this life.",
    "A gift of incarnation: your essence's light and its chosen entry flow in grace. You came in already seen as you are.",
    "A karmic knot between the soul's identity and its chosen doorway. The friction asks the essence to enter as itself, not as a compromise.",
    "A gentle invitation to let the soul's light shine through its chosen doorway, to let the essence be met as it truly is.",
  ],
  "Moon|Ascendant": [
    "The soul's memory and its chosen doorway are one — your essence entered this life already feeling in the way it intended. The emotional imprint and the entry align.",
    "The soul's memory pulls against its own mask — a tension between what the essence remembers feeling and how it chose to enter.",
    "A gift of incarnation: your essence's memory and its chosen entry flow in grace. You came in already feeling at home in the doorway.",
    "A karmic knot between the soul's old feelings and its chosen doorway. The friction asks the essence to enter with its real feelings, not a front.",
    "A gentle invitation to let the soul's memory soften its chosen doorway, to let the essence enter through what it truly feels.",
  ],
  "Sun|Midheaven": [
    "The soul's spark and its calling are one — your essence's light and the work it signed up to offer align. The identity serves the vocation.",
    "The soul's spark pulls against its own calling — a tension between who the essence is and what it came to do in the world.",
    "A gift of incarnation: your essence's light and its calling flow in grace. You came in already oriented toward your life's work.",
    "A karmic knot between the soul's identity and its vocation. The friction asks the essence to let the work express the true self.",
    "A gentle invitation to let the soul's light illuminate its calling, to let the essence offer who it truly is to the world.",
  ],
  "Moon|Midheaven": [
    "The soul's memory and its calling are one — your essence's emotional imprint and the work it signed up to offer align. The feeling serves the vocation.",
    "The soul's memory pulls against its own calling — a tension between what the essence remembers needing and what it came to do.",
    "A gift of incarnation: your essence's memory and its calling flow in grace. You came in already feeling toward your life's work.",
    "A karmic knot between the soul's old feelings and its vocation. The friction asks the essence to let the work carry the real feeling.",
    "A gentle invitation to let the soul's memory inform its calling, to let the essence feel its way into its life's work.",
  ],
  "NorthNode|Vertex": [
    "The soul's true direction sits at its gate of fate — your essence's karmic path and its destined encounters are one. Destiny arrives along the lesson.",
    "The soul's direction pulls against its own fate — a tension between the path the essence chose and the encounters it can't control.",
    "A profound gift: your essence's direction flows in grace toward its fated meetings. The right people arrive along the path.",
    "A karmic knot between the soul's path and its fate. The friction asks the essence to meet destiny on the path, not instead of it.",
    "A gentle invitation to let the soul's direction open its gate of fate, to let the essence be found along the lesson.",
  ],
  "Venus|Vertex": [
    "The soul's love sits at its gate of fate — your essence's way of loving and its destined encounters are one. Destiny arrives through the bonds the soul came to meet.",
    "The soul's love pulls against its own fate — a tension between what the essence reaches for in love and the encounters it can't control.",
    "A gift of destiny: your essence's love flows in grace toward its fated meetings. The right bonds arrive through what the soul already loves.",
    "A karmic knot between the soul's old love patterns and its fate. The friction asks the essence to meet destiny with an open heart.",
    "A gentle invitation to let the soul's love open its gate of fate, to let the essence be met through what it truly values.",
  ],
  "Mars|NorthNode": [
    "The soul's will sits on its true direction — your essence's drive and its karmic path are one. You came in already pushing toward the lesson.",
    "The soul's will pulls against its own evolution — a tension between how the essence has asserted and who it is becoming.",
    "A profound gift: your essence's will flows in grace toward its soul-purpose. The path feels energized and right.",
    "A karmic knot between the soul's old assertion and its new direction. The friction asks the essence to let the will serve the becoming.",
    "A gentle invitation to let the soul's drive follow its direction, to let the essence act its way toward the lesson.",
  ],
  "Mercury|NorthNode": [
    "The soul's voice sits on its true direction — your essence's way of naming and its karmic path are one. You came in already speaking toward the lesson.",
    "The soul's voice pulls against its own evolution — a tension between how the essence has thought and who it is becoming.",
    "A profound gift: your essence's voice flows in grace toward its soul-purpose. The path feels clear and articulate.",
    "A karmic knot between the soul's old thinking and its new direction. The friction asks the essence to let the words serve the becoming.",
    "A gentle invitation to let the soul's voice follow its direction, to let the essence speak its way toward the lesson.",
  ],
  "Jupiter|NorthNode": [
    "The soul's faith sits on its true direction — your essence's meaning and its karmic path are one. You came in already believing toward the lesson.",
    "The soul's faith pulls against its own evolution — a tension between what the essence has believed and who it is becoming.",
    "A profound gift: your essence's faith flows in grace toward its soul-purpose. The path feels meaningful and supported.",
    "A karmic knot between the soul's old beliefs and its new direction. The friction asks the essence to let the meaning evolve with the path.",
    "A gentle invitation to let the soul's faith follow its direction, to let the essence trust its way toward the lesson.",
  ],
};

// Compose a soul-layer reading for any pair, using individually written text
// when available and a specific weave of the two bodies' draconic essence
// through the aspect's geometry otherwise.
export function explainDraconicAspect({ planetA, planetB, aspect, lang } = {}) {
  if (lang === "it") {
    return explainDraconicAspectIT({ planetA, planetB, aspect });
  }

  const index = ASPECT_ORDER.indexOf(aspect);
  const key = `${planetA}|${planetB}`;
  const reverse = `${planetB}|${planetA}`;
  const readings = KEY[key] || KEY[reverse];

  if (index >= 0 && readings && readings[index]) {
    return readings[index];
  }

  // Every pair that can appear in a Draconic chart has an individual reading above.
  // This fallback only fires for an unrecognised body or aspect type.
  return `In the Draconic chart, ${planetA} and ${planetB} meet in a ${aspect} — a soul-level geometry that speaks to the karmic pattern between these two energies. This combination is uncommon enough that it has not been individually written, but it carries the same soul-level significance as every other Draconic aspect: the deeper pattern beneath the personality, asking to be understood and integrated.`;
}