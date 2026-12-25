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
  Amor: "the tender arrow of the heart's true longing — the love that sees the soul rather than the surface",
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
};

// Display names for bodies whose backend key isn't a clean label.
export const DISPLAY_NAME = {};
export const showName = (n) => DISPLAY_NAME[n] || n;

// The glossary is read in the member's own language: the bodies carry Italian
// and Spanish names, and the essences below are already translated, so the
// panel no longer falls back to English for a reader who chose Italian.
const BODY_NAMES = {
  it: {
    Sun: "Sole", Moon: "Luna", Mercury: "Mercurio", Venus: "Venere", Mars: "Marte",
    Jupiter: "Giove", Saturn: "Saturno", Uranus: "Urano", Neptune: "Nettuno", Pluto: "Plutone",
    NorthNode: "Nodo Nord", SouthNode: "Nodo Sud", Vertex: "Vertice",
    PartOfFortune: "Parte della Fortuna", Ascendant: "Ascendente", Midheaven: "Medio Cielo",
    Descendant: "Discendente", ImumCoeli: "Fondo del Cielo", Ceres: "Cerere", Pallas: "Pallade",
    Juno: "Giunone", Vesta: "Vesta", Karma: "Karma", Valentino: "Valentino", Destiny: "Destino",
    Amor: "Amore", Psyche: "Psiche", Nessus: "Nesso", Apollo: "Apollo", Zeus: "Zeus",
    Machiavelli: "Machiavelli", Maria: "Maria", Mary: "Maria", Eros: "Eros",
    Atlantis: "Atlantide", Aura: "Aura", Chiron: "Chirone", Lust: "Lussuria", Isis: "Iside",
    Destinn: "Destinn",
  },
  es: {
    Sun: "Sol", Moon: "Luna", Mercury: "Mercurio", Venus: "Venus", Mars: "Marte",
    Jupiter: "Júpiter", Saturn: "Saturno", Uranus: "Urano", Neptune: "Neptuno", Pluto: "Plutón",
    NorthNode: "Nodo Norte", SouthNode: "Nodo Sur", Vertex: "Vértice",
    PartOfFortune: "Parte de la Fortuna", Ascendant: "Ascendente", Midheaven: "Medio Cielo",
    Descendant: "Descendente", ImumCoeli: "Fondo del Cielo", Ceres: "Ceres", Pallas: "Palas",
    Juno: "Juno", Vesta: "Vesta", Karma: "Karma", Valentino: "Valentino", Destiny: "Destino",
    Amor: "Amor", Psyche: "Psique", Nessus: "Neso", Apollo: "Apolo", Zeus: "Zeus",
    Machiavelli: "Maquiavelo", Maria: "María", Mary: "María", Eros: "Eros",
    Atlantis: "Atlántida", Aura: "Aura", Chiron: "Quirón", Lust: "Lujuria", Isis: "Isis",
    Destinn: "Destinn",
  },
};

export const planetEssence = (lang) =>
  lang === "es" ? PLANET_ESSENCE_ES : lang === "it" ? PLANET_ESSENCE_IT : PLANET_ESSENCE;

export const bodyLabel = (key, lang) =>
  (lang && BODY_NAMES[lang] && BODY_NAMES[lang][key]) || showName(key);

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
  'Ascendant', 'Amor', 'Psyche', 'Nessus',
]);

import { KARMIC_PAIR_ASPECTS } from "@/lib/karmicPairAspects";
import { KARMIC_POINT_PAIRS } from "@/lib/karmicPointPairs";
import { KARMIC_NODE_PAIRS } from "@/lib/karmicNodePairs";
import { KARMIC_SAME_BODY_PAIRS } from "@/lib/karmicSameBodyPairs";
import { VERTEX_PAIRS } from "@/lib/vertexPairs";
import { getPack } from "@/lib/languagePacks";
import { normalizePairAspects } from "@/lib/pairAspectKeys";

// The planet-to-planet book joined to the written readings for the two angles —
// the contacts that lead a synastry. The translated half of each arrives as its
// own chunk, so a book is only remembered once that chunk has actually landed:
// before then the English detail stands in, and must not be cached as though it
// were the Italian or Spanish one.
const mergedBooks = {};
function pointBook(lang) {
  const key = lang === "es" ? "es" : lang === "it" ? "it" : "en";
  if (mergedBooks[key]) return mergedBooks[key];
  const pack = key === "en" ? null : getPack(key);
  if (key !== "en" && !pack) {
    return normalizePairAspects({
      ...KARMIC_PAIR_ASPECTS,
      ...KARMIC_POINT_PAIRS,
      ...KARMIC_NODE_PAIRS,
      ...KARMIC_SAME_BODY_PAIRS,
      ...VERTEX_PAIRS,
    });
  }
  mergedBooks[key] = normalizePairAspects({
    ...(pack?.karmic || KARMIC_PAIR_ASPECTS),
    ...(pack?.karmicPoints || KARMIC_POINT_PAIRS),
    ...(pack?.karmicNodes || KARMIC_NODE_PAIRS),
    ...(pack?.karmicSameBody || KARMIC_SAME_BODY_PAIRS),
    ...(pack?.karmicVertex || VERTEX_PAIRS),
  });
  return mergedBooks[key];
}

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
  Amor: "la tenera freccia del vero longing del cuore — l'amore che vede l'anima piuttosto che la superficie",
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

// Versiones españolas de la esencia de los cuerpos y las plantillas de aspecto.
const PLANET_ESSENCE_ES = {
  Sun: "la llama vital — el núcleo radiante del yo, identidad, vitalidad y propósito consciente",
  Moon: "el pozo del sentimiento — emoción, instinto, necesidades y el yo subconsciente",
  Mercury: "la voz y el mensajero — mente, pensamiento, comunicación e intercambio de ideas",
  Venus: "la rosa de la devoción — belleza y afecto, lo que se valora, y el modo de dar y recibir amor",
  Mars: "la voluntad de hierro y la pasión — deseo, impulso y cómo se persigue lo que se quiere",
  Jupiter: "el roble del crecimiento y la bendición — generosidad, fe y la expansión del significado",
  Saturn: "la antigua piedra de la lección kármica — estructura, responsabilidad, paciencia, tiempo y compromiso",
  Uranus: "la fragua del cielo del despertar — rebelión, originalidad, cambio repentino y la libertad que rompe las viejas formas",
  Neptune: "el sueño oceánico — ilusión, misticismo y la disolución de las fronteras; el anhelo de lo invisible y la sensibilidad porosa que lo siente todo",
  Pluto: "el transformador del inframundo — muerte y renacimiento, el poder profundo que desnuda hasta el alma",
  NorthNode: "el camino adelante del alma — la dirección kármica y la senda del crecimiento",
  SouthNode: "el viejo camino del alma — los patrones familiares y los dones traídos de antes",
  Vertex: "la puerta fatídica del encuentro eléctrico — el umbral donde el destino llega sin invitación",
  PartOfFortune: "el lote de la fortuna mutua — donde la suerte y la abundancia tienden a encontrar el vínculo",
  Ascendant: "el rostro mostrado al mundo — la máscara de la primera impresión y la lente a través de la cual se encuentra la vida",
  Midheaven: "la vocación y la posición — el rol público, la reputación y el legado que se construye",
  Descendant: "el espejo de la pareja — el umbral de los vínculos uno a uno y lo que se busca en el otro",
  ImumCoeli: "la raíz oculta — las raíces, la ascendencia y la fundación privada bajo todas las cosas",
  Ceres: "la madre del grano del nutrimento — cómo se cuida y se es cuidado, pérdida y retorno",
  Pallas: "el búho sabio del consejo — estrategia, reconocimiento de patrones e inteligencia creativa",
  Juno: "el pacto de la fidelidad — contratos de alma y el vínculo sagrado de la pareja comprometida",
  Vesta: "la llama del hogar de la devoción — fuego sagrado, devoción y el fuego interior que se atiende",
  Karma: "el libro mayor kármico de deudas y deberes — los hilos de causa y consecuencia entre las almas",
  Valentino: "la rosa del destino romántico — el anhelo romántico del alma y las lecciones que el amor trae",
  Destiny: "el huso del destino compartido — el propósito mayor que las dos almas se inscribieron para perseguir",
  Amor: "la tierna flecha del verdadero anhelo del corazón — el amor que ve el alma en lugar de la superficie",
  Psyche: "la herida profunda del alma y su lento devenir — la vulnerabilidad que profundiza el vínculo",
  Nessus: "el tutor oscuro de la obsesión y la herida por sanar — la sombra que pone a prueba el vínculo",
  Apollo: "la flecha radiante de la claridad y la mente que ve lejos — visión, verdad e iluminación",
  Zeus: "el trueno del poder soberano y la ley entre vosotros — autoridad y el orden que el vínculo obedece",
  Machiavelli: "el estratega astuto — el cálculo y la mano oculta en la dinámica",
  Maria: "el vaso de lo femenino divino de misericordia y devoción — compasión hecha forma",
  Mary: "la madre dolorosa de compasión y el corazón sagrado — el dolor que el vínculo transmuta",
  Eros: "la flecha primordial del deseo que atraviesa y ata — deseo del alma y la fuerza vital creativa",
  Atlantis: "la memoria sumergida de un mundo antiguo compartido — la vida vieja que las almas caminaron juntas",
  Aura: "el campo de aliento — la atmósfera que el vínculo exhala, el sentimiento que deja en una habitación",
  Chiron: "el sanador herido — la herida no sanada que cada alma lleva, y la medicina nacida de haberla atravesado",
  Lust: "el apetito crudo — el hambre del cuerpo y el deseo de la voluntad de poseer y consumir",
  Isis: "la sacerdotisa velada — magia tejida en la devoción, el poder que sana y ata a través del amor y el misterio",
  Destinn: "la voz del destino — la canción que el destino canta a través del vínculo, el llamado que estaba escrito antes de que las almas pudieran rechazarlo",
};

const ASPECT_FRAME_ES = {
  conjunction: (a, b, ae, be) =>
    `Donde tu ${a} se conjuga con su ${b}, la energía se funde — ${ae} fusionándose con ${be}. Esta es una fusión de almas: lo que uno lleva, el otro lo recibe, y el vínculo está marcado aquí como fatídico e inseparable. El encuentro estaba escrito; ahora debe ser vivido.`,
  opposition: (a, b, ae, be) =>
    `Tu ${a} enfrenta su ${b} a través de la rueda — ${ae} encontrando ${be}. Se espejan mutuamente, dos mitades de la misma verdad. El vínculo se enseña a través de la polaridad; cada uno sostiene lo que al otro le falta, y la relación madura en el encuentro de opuestos.`,
  trine: (a, b, ae, be) =>
    `Tu ${a} trigona su ${b} — armonía completa, un río de gracia fluyendo entre vosotros. Aquí ${ae} y ${be} fluyen uno en otro sin esfuerzo. Este es un don que los viejos dioses tejieron en vuestro encuentro; lo que fluye aquí no pide nada, simplemente bendice el vínculo.`,
  square: (a, b, ae, be) =>
    `Tu ${a} cuadra su ${b}, y la fricción es una fragua — ${ae} presionando contra ${be}. Esta es la muela del vínculo: los bordes que se enganchan son los bordes que enseñan. La relación se templa aquí, o se quiebra; de cualquier forma, se vuelve honesta.`,
  sextile: (a, b, ae, be) =>
    `Tu ${a} sextila su ${b} — un aspecto gentil de esfuerzo creativo, una oferta tranquila en la encrucijada donde ${ae} roza ${be}. La puerta está abierta; el vínculo solo tiene que tender la mano para cruzarla y construir algo juntos. Es una oportunidad, no una garantía — la relación debe elegirla.`,
};

const KARMIC_ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

// The aspect itself, said in the reader's own language instead of leaving the
// English key ("conjunction") inside an otherwise Italian sentence.
export const ASPECT_WORDS = {
  it: { conjunction: "congiunzione", opposition: "opposizione", trine: "trigono", square: "quadrato", sextile: "sestile" },
  es: { conjunction: "conjunción", opposition: "oposición", trine: "trígono", square: "cuadratura", sextile: "sextil" },
};

export function interpretKarmicAspect(aspect, lang) {
  const isIT = lang === "it";
  const isES = lang === "es";
  const aName = bodyLabel(aspect.planetA, lang);
  const bName = bodyLabel(aspect.planetB, lang);
  const aspectWord = (ASPECT_WORDS[lang] && ASPECT_WORDS[lang][aspect.aspect]) || aspect.aspect;
  const essenceMap = isES ? PLANET_ESSENCE_ES : (isIT ? PLANET_ESSENCE_IT : PLANET_ESSENCE);
  const frameMap = isES ? ASPECT_FRAME_ES : (isIT ? ASPECT_FRAME_IT : ASPECT_FRAME);
  // The translated books arrive as their own chunk; until one lands the English
  // detail stands in rather than the reading losing its depth.
  // The library is keyed in spoken order ("Sun|Moon") while the lookup sorts the
  // names, so the keys are normalised or the written readings never load.
  const pairMap = pointBook(lang);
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
      label: `${aName} ${aspectWord} ${bName}`,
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
    label: `${aName} ${aspectWord} ${bName}`,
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