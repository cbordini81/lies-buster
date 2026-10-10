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
import { KARMIC_PAIR_ASPECTS_IT } from "@/lib/karmicPairAspects.it";

// Versioni italiane dell'essenza dei corpi e dei template di aspetto.
const PLANET_ESSENCE_IT = {
  Sun: "la fiamma vitale — il nucleo radiante del sé, identità, vitalità e scopo cosciente",
  Moon: "il pozzo del sentimento — emozione, istinto, bisogni e il sé subconscio",
  Mercury: "la voce e il messaggero — mente, pensiero, comunicazione e scambio di idee",
  Venus: "la rosa della devozione — bellezza e affetto, ciò che è valorizzato, e il modo di dare e ricevere amore",
  Mars: "la volontà di ferro e la passione — desiderio, impulso e come si insegue ciò che si vuole",
  Jupiter: "la quercia della crescita e della benedizione — generosità, fede e l'espansione del significato",
  Saturn: "l'antica pietra della lezione karmica — struttura, responsabilità, pazienza, tempo e impegno",
  Uranus: "la fucina del cielo del risveglio — ribellione, originalità, cambiamento improvviso e la libertà che rompe le vecchie forme",
  Neptune: "il sogno oceanico — illusione, misticismo e lo scioglimento dei confini; il longing per l'invisibile e la sensibilità porosa che sente tutto",
  Pluto: "il trasformatore degli inferi — morte e rinascita, il potere profondo che spoglia fino all'anima",
  NorthNode: "la strada avanti dell'anima — la direzione karmica e il cammino della crescita",
  SouthNode: "il vecchio cammino dell'anima — gli schemi familiari e i doni portati da prima",
  Vertex: "il cancello fatato dell'incontro elettrico — la soglia dove il destino arriva senza invito",
  PartOfFortune: "la sorte della fortuna reciproca — dove fortuna e abbondanza tendono a trovare il legame",
  Ascendant: "il volto mostrato al mondo — la maschera della prima impressione e la lente attraverso cui si incontra la vita",
  Midheaven: "la vocazione e la posizione — il ruolo pubblico, la reputazione e l'eredità che si costruisce",
  Descendant: "lo specchio della partnership — la soglia dei legami uno-a-uno e ciò che si cerca nell'altro",
  ImumCoeli: "la radice nascosta — le radici, l'ascendenza e la fondazione privata sotto tutte le cose",
  Ceres: "la madre del grano del nutrimento — come si tende e si è tenduti, perdita e ritorno",
  Pallas: "il saggio gufo del consiglio — strategia, riconoscimento degli schemi e intelligenza creativa",
  Juno: "la handfast della fedeltà — contratti d'anima e il sacro legame della partnership impegnata",
  Vesta: "la fiamma del focolare della devozione — fuoco sacro, devozione e il fuoco interiore che si tende",
  Karma: "il libro mastro karmico dei debiti e dei doveri — i fili di causa e conseguenza tra le anime",
  Valentino: "la rosa del destino romantico — il longing romantico dell'anima e le lezioni che l'amore porta",
  Destiny: "il fuso del fato condiviso — lo scopo più grande che le due anime si sono iscritte a perseguire",
  Amour: "la tenera freccia del vero longing del cuore — l'amore che vede l'anima piuttosto che la superficie",
  Psyche: "la ferita profonda dell'anima e il suo lento diventare — la vulnerabilità che approfondisce il legame",
  Nessus: "il tutore oscuro dell'ossessione e la ferita da curare — l'ombra che mette alla prova il legame",
  Apollo: "la freccia radiante della chiarezza e la mente che vede lontano — visione, verità e illuminazione",
  Zeus: "il tuono del potere sovrano e la legge tra voi — autorità e l'ordine che il legame obbedisce",
  Machiavelli: "lo stratega astuto — il calcolo e la mano nascosta nella dinamica",
  Maria: "il vaso del femminile divino di misericordia e devozione — compassione fatta forma",
  Mary: "la madre addolorata di compassione e il cuore sacro — il dolore che il legame trasmuta",
  Eros: "la freccia primordiale del desiderio che trafigge e lega — desiderio anima e la forza vitale creativa",
  Atlantis: "la memoria sommersa di un mondo antico condiviso — la vecchia vita che le anime camminarono insieme",
  Aura: "il campo di respiro — l'atmosfera che il legame esala, il sentimento che lascia in una stanza",
  Chiron: "il guaritore ferito — la ferita non guarita che ciascuna anima porta, e la medicina nata dall'averla attraversata",
  Lust: "l'appetito crudo — la fame del corpo e il desiderio della volontà di possedere e consumare",
  Isis: "la sacerdotessa velata — magia tessuta nella devozione, il potere che guarisce e lega attraverso amore e mistero",
  Destinn: "la voce del fato — la canzone che il destino canta attraverso il legame, la chiamata che era scritta prima che le anime potessero rifiutarla",
  A111111: "il cancello singolare — una convergenza a un punto del destino, la soglia maestra dove molti fili del fato si legano in un singolo nodo che il legame deve attraversare",
};

const ASPECT_FRAME_IT = {
  conjunction: (a, b, ae, be) =>
    `Dove il tuo ${a} si congiunge al suo ${b}, l'energia si fonde — ${ae} che si fonde con ${be}. Questa è una fusione di anime: ciò che uno porta, l'altro riceve, e il legame è segnato qui come fatato e inseparabile. L'incontro era scritto; ora deve essere vissuto.`,
  opposition: (a, b, ae, be) =>
    `Il tuo ${a} fronteggia il suo ${b} attraverso la ruota — ${ae} che incontra ${be}. Si specchiano a vicenda, due metà della stessa verità. Il legame è insegnato attraverso la polarità; ciascuno tiene ciò che l'altro manca, e la relazione matura nell'incontro degli opposti.`,
  trine: (a, b, ae, be) =>
    `Il tuo ${a} trigona il suo ${b} — armonia completa, un fiume di grazia che scorre tra voi. Qui ${ae} e ${be} scorrono l'uno nell'altro senza sforzo. Questo è un dono che i vecchi dei hanno tessuto nel vostro incontro; ciò che scorre qui non chiede nulla, semplicemente benedice il legame.`,
  square: (a, b, ae, be) =>
    `Il tuo ${a} quadrata il suo ${b}, e l'attrito è una fucina — ${ae} che preme contro ${be}. Questa è la mola del legame: i bordi che si incatenano sono i bordi che insegnano. La relazione è temprata qui, o è spezzata; in entrambi i casi, è resa onesta.`,
  sextile: (a, b, ae, be) =>
    `Il tuo ${a} sestila il suo ${b} — un aspetto gentile di sforzo creativo, una quieta offerta al crocevia dove ${ae} sfiora ${be}. La porta è aperta; il legame ha solo da tendere la mano per attraversarla e costruire qualcosa insieme. È un'opportunità, non una garanzia — la relazione deve sceglierla.`,
};

const KARMIC_ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

export function interpretKarmicAspect(aspect, lang) {
  const isIT = lang === "it";
  const aName = showName(aspect.planetA);
  const bName = showName(aspect.planetB);
  const essenceMap = isIT ? PLANET_ESSENCE_IT : PLANET_ESSENCE;
  const frameMap = isIT ? ASPECT_FRAME_IT : ASPECT_FRAME;
  const pairMap = isIT ? KARMIC_PAIR_ASPECTS_IT : KARMIC_PAIR_ASPECTS;
  const a = essenceMap[aspect.planetA];
  const b = essenceMap[aspect.planetB];
  const frame = frameMap[aspect.aspect];
  if (!a || !b || !frame) return null;

  // Check for a detailed, aspect-specific professional reading first.
  const aspectIndex = KARMIC_ASPECT_ORDER.indexOf(aspect.aspect);
  const pairKey = [aspect.planetA, aspect.planetB].sort().join("|");
  const readings = pairMap[pairKey];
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

export function interpretKarmicAspects(aspects, limit = Infinity, lang) {
  if (!Array.isArray(aspects)) return [];
  return aspects
    .map((a) => interpretKarmicAspect(a, lang))
    .filter(Boolean)
    .sort((x, y) => (Number(y.priority) - Number(x.priority)) || (x.orb - y.orb))
    .slice(0, limit);
}