// Druidic interpretations of composite-chart aspects — the relationship as a third entity.
// Each interpretation speaks to how the two planets, joined by an aspect, shape the partnership itself.

// The bodies and the aspect words are shared with the karmic book, so a reader
// in Italian or Spanish sees "Sole trigono Luna", never the English keys.
import { bodyLabel, ASPECT_WORDS } from "@/lib/karmicAspects";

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
  Amor: "the tender arrow — the heart's true longing the bond carries",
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
};

// Display names for bodies whose backend key isn't a clean label.
const DISPLAY_NAME = {};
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
import { COMPOSITE_POINT_PAIRS } from "@/lib/compositePointPairs";
import { COMPOSITE_NODE_PAIRS } from "@/lib/compositeNodePairs";
import { VERTEX_PAIRS } from "@/lib/vertexPairs";
import { getPack } from "@/lib/languagePacks";
import { normalizePairAspects } from "@/lib/pairAspectKeys";

// The planet-to-planet book joined to the written readings for the relationship's
// own angles, its nodes and the Vertex. A translated book is only remembered once
// its chunk has landed; until then the English detail stands in rather than being
// cached as translated.
const mergedBooks = {};
function pointBook(lang) {
  const key = lang === "es" ? "es" : lang === "it" ? "it" : "en";
  if (mergedBooks[key]) return mergedBooks[key];
  const pack = key === "en" ? null : getPack(key);
  if (key !== "en" && !pack) {
    return normalizePairAspects({
      ...COMPOSITE_PAIR_ASPECTS,
      ...COMPOSITE_POINT_PAIRS,
      ...COMPOSITE_NODE_PAIRS,
      ...VERTEX_PAIRS,
    });
  }
  mergedBooks[key] = normalizePairAspects({
    ...(pack?.composite || COMPOSITE_PAIR_ASPECTS),
    ...(pack?.compositePoints || COMPOSITE_POINT_PAIRS),
    ...(pack?.compositeNodes || COMPOSITE_NODE_PAIRS),
    ...(pack?.karmicVertex || VERTEX_PAIRS),
  });
  return mergedBooks[key];
}

// Versioni italiane dell'essenza dei corpi e dei template di aspetto.
const PLANET_ESSENCE_IT = {
  Sun: "la fiamma vitale del legame — la sua identità nucleare e scopo cosciente",
  Moon: "il pozzo fluente del legame — la sua corrente emotiva e sentimento condiviso",
  Mercury: "il messaggero veloce — la voce tra voi, le parole che legano o recidono",
  Venus: "la rosa della devozione — l'amore, la bellezza, l'attrazione che vi attira insieme",
  Mars: "la volontà di ferro — la passione, l'impulso, l'attrito che tempra l'unione",
  Jupiter: "la grande quercia — la crescita, la benedizione, la saggezza che espande il legame",
  Saturn: "l'antica pietra — l'impegno, la resistenza, il peso che mette alla prova e regge",
  Uranus: "la fucina del cielo del legame — cambiamento, originalità, e le rotture e i risvegli improvvisi che tengono la relazione onesta e libera",
  Neptune: "il sogno oceanico del legame — le sue illusioni condivise, misticismo, e il longing che scioglie i bordi tra i due",
  Pluto: "il trasformatore degli inferi — la morte e la rinascita, il potere profondo che spoglia il legame alla sua anima",
  NorthNode: "la strada avanti dell'anima — il destino che la partnership è destinata a percorrere",
  SouthNode: "il vecchio cammino dell'anima — il passato condiviso che il legame deve rilasciare",
  Vertex: "il cancello fatato — l'incontro elettrico in cui la relazione era scritta",
  PartOfFortune: "la sorte di fortuna — la mutua benedizione che il legame coltiva",
  Ascendant: "il volto che la relazione mostra al mondo — la sua veste esteriore",
  Midheaven: "la vocazione della relazione — la sua posizione e scopo nel mondo",
  Descendant: "lo specchio del legame — come incontra e si unisce ad altri",
  ImumCoeli: "la radice nascosta — la fondazione privata sotto il legame",
  Ceres: "la madre del grano — il nutrimento che la relazione offre",
  Pallas: "il saggio gufo — il consiglio e la strategia che il legame porta",
  Juno: "la handfast — l'impegno e la fedeltà che il legame onora",
  Vesta: "la fiamma del focolare — la devozione e il fuoco sacro che il legame tende",
  Karma: "il libro mastro karmico — i debiti e i doveri che il legame è venuto a bilanciare",
  Valentino: "la rosa del destino romantico — l'amore che il legame era scritto a incarnare",
  Destiny: "il fuso del fato — lo scopo condiviso che il legame è tessuto per servire",
  Amor: "la tenera freccia — il vero longing del cuore che il legame porta",
  Psyche: "la ferita dell'anima — il profondo diventare che il legame deve sopportare",
  Nessus: "il tutore oscuro — l'ossessione e la ferita che il legame deve curare",
  Apollo: "la freccia radiante — la chiarezza e la visione lungimirante che il legame condivide",
  Zeus: "il tuono — il potere sovrano e la legge che il legame obbedisce",
  Machiavelli: "la mano astuta — il calcolo e la strategia tessuti nel legame",
  Maria: "il vaso di misericordia — la devozione del femminile divino che il legame tiene",
  Mary: "il cuore sacro — la compassione e il dolore che il legame trasmuta",
  Eros: "la freccia primordiale — il desiderio che trafigge e lega il legame",
  Atlantis: "la memoria sommersa — il mondo antico condiviso che il legame ricorda",
  Aura: "il campo di respiro — l'atmosfera che il legame stesso esala",
  Chiron: "il guaritore ferito — la ferita che il legame porta, e la medicina che la partnership offre attraverso l'averla attraversata",
  Lust: "l'appetito crudo — la fame e il desiderio che il legame deve imparare a onorare senza esserne consumato",
  Isis: "la sacerdotessa velata — la magia e la devozione tessute nel legame, il potere che guarisce e lega attraverso mistero",
  Destinn: "la voce del fato — la canzone che il destino canta attraverso il legame, la chiamata che la relazione era scritta a rispondere",
};

const ASPECT_FRAME_IT = {
  conjunction: (a, b, ae, be) =>
    `Dove ${a} e ${b} si congiungono nei cieli compositi, l'energia si fonde — ${ae} che si fonde con ${be} in un'unica corrente. Questa non è più due forze ma una singola fiamma vivente che la partnership deve portare ed esprimere. Ciò che tocca l'uno muove entrambi — il legame è definito qui, per il bene o per l'ombra.`,
  opposition: (a, b, ae, be) =>
    `L'opposizione di ${a} e ${b} sta come due pilastri dello stesso tempio — ${ae} che fronteggia ${be} attraverso la ruota. Non come nemici, ma come le due mani che devono imparare a sollevare lo stesso vaso. Il legame cresce forte nella tensione tra loro, e saggio nella riconciliazione.`,
  trine: (a, b, ae, be) =>
    `Il trigono tra ${a} e ${b} è armonia completa — un dono posto sul legame dai vecchi dei, dove ${ae} e ${be} scorrono l'uno nell'altro senza sforzo. Questa grazia era tessuta nella relazione prima del tempo; chiede solo di essere ricevuta, non guadagnata.`,
  square: (a, b, ae, be) =>
    `Il quadrato di ${a} e ${b} è attrito — la mola del bosco sacro, dove ${ae} grinda contro ${be}. Questa non è una maledizione ma una fucina — i bordi che si incatenano sono i bordi che, col tempo, taglieranno pulito. La partnership è affilata qui, o è spezzata.`,
  sextile: (a, b, ae, be) =>
    `Il sestile di ${a} e ${b} è un aspetto gentile di sforzo creativo — una quieta offerta al crocevia dove ${ae} e ${be} stanno abbastanza vicino da sussurrare. Il legame ha solo da tendere la mano per unirli e costruire qualcosa insieme. È un'opportunità, non un dono — la relazione deve scegliere di percorrere quella strada.`,
};

// Versiones españolas de la esencia de los cuerpos y las plantillas de aspecto.
const PLANET_ESSENCE_ES = {
  Sun: "la llama vital del vínculo — su identidad nuclear y propósito consciente",
  Moon: "el pozo fluido del vínculo — su corriente emocional y sentimiento compartido",
  Mercury: "el mensajero veloz — la voz entre vosotros, las palabras que atan o cortan",
  Venus: "la rosa de la devoción — el amor, la belleza, la atracción que os une",
  Mars: "la voluntad de hierro — la pasión, el impulso, la fricción que templa la unión",
  Jupiter: "el gran roble — el crecimiento, la bendición, la sabiduría que expande el vínculo",
  Saturn: "la antigua piedra — el compromiso, la resistencia, el peso que pone a prueba y sostiene",
  Uranus: "la fragua del cielo del vínculo — cambio, originalidad, y las rupturas y despertares repentinos que mantienen la relación honesta y libre",
  Neptune: "el sueño oceánico del vínculo — sus ilusiones compartidas, misticismo, y el anhelo que disuelve los bordes entre los dos",
  Pluto: "el transformador del inframundo — la muerte y el renacimiento, el poder profundo que desnuda el vínculo hasta su alma",
  NorthNode: "el camino adelante del alma — el destino que la pareja está destinada a recorrer",
  SouthNode: "el viejo camino del alma — el pasado compartido que el vínculo debe soltar",
  Vertex: "la puerta fatídica — el encuentro eléctrico en el que la relación estaba escrita",
  PartOfFortune: "el lote de la fortuna — la mutua bendición que el vínculo cultiva",
  Ascendant: "el rostro que la relación muestra al mundo — su apariencia exterior",
  Midheaven: "la vocación de la relación — su posición y propósito en el mundo",
  Descendant: "el espejo del vínculo — cómo encuentra y se une a otros",
  ImumCoeli: "la raíz oculta — la fundación privada bajo el vínculo",
  Ceres: "la madre del grano — el nutrimento que la relación ofrece",
  Pallas: "el búho sabio — el consejo y la estrategia que el vínculo lleva",
  Juno: "el pacto — el compromiso y la fidelidad que el vínculo honra",
  Vesta: "la llama del hogar — la devoción y el fuego sagrado que el vínculo atiende",
  Karma: "el libro mayor kármico — las deudas y los deberes que el vínculo vino a equilibrar",
  Valentino: "la rosa del destino romántico — el amor que el vínculo estaba escrito para encarnar",
  Destiny: "el huso del destino — el propósito compartido que el vínculo está tejido para servir",
  Amor: "la tierna flecha — el verdadero anhelo del corazón que el vínculo lleva",
  Psyche: "la herida del alma — el profundo devenir que el vínculo debe soportar",
  Nessus: "el tutor oscuro — la obsesión y la herida que el vínculo debe sanar",
  Apollo: "la flecha radiante — la claridad y la visión de largo alcance que el vínculo comparte",
  Zeus: "el trueno — el poder soberano y la ley que el vínculo obedece",
  Machiavelli: "la mano astuta — el cálculo y la estrategia tejidos en el vínculo",
  Maria: "el vaso de misericordia — la devoción de lo femenino divino que el vínculo sostiene",
  Mary: "el corazón sagrado — la compasión y el dolor que el vínculo transmuta",
  Eros: "la flecha primordial — el deseo que atraviesa y ata el vínculo",
  Atlantis: "la memoria sumergida — el mundo antiguo compartido que el vínculo recuerda",
  Aura: "el campo de aliento — la atmósfera que el vínculo mismo exhala",
  Chiron: "el sanador herido — la herida que el vínculo lleva, y la medicina que la pareja ofrece a través de haberla atravesado",
  Lust: "el apetito crudo — el hambre y el deseo que el vínculo debe aprender a honrar sin ser consumido por él",
  Isis: "la sacerdotisa velada — la magia y la devoción tejidas en el vínculo, el poder que sana y ata a través del misterio",
  Destinn: "la voz del destino — la canción que el destino canta a través del vínculo, el llamado que la relación estaba escrita para responder",
};

const ASPECT_FRAME_ES = {
  conjunction: (a, b, ae, be) =>
    `Donde ${a} y ${b} se conjungan en los cielos compuestos, la energía se funde — ${ae} fusionándose con ${be} en una sola corriente. Ya no son dos fuerzas sino una sola llama viviente que la pareja debe llevar y expresar. Lo que toca a uno mueve a ambos — el vínculo está definido aquí, para bien o para sombra.`,
  opposition: (a, b, ae, be) =>
    `La oposición de ${a} y ${b} se yergue como dos pilares del mismo templo — ${ae} enfrentando ${be} a través de la rueda. No como enemigos, sino como las dos manos que deben aprender a levantar la misma vasija. El vínculo crece fuerte en la tensión entre ellos, y sabio en la reconciliación.`,
  trine: (a, b, ae, be) =>
    `El trigono entre ${a} y ${b} es armonía completa — un don puesto sobre el vínculo por los viejos dioses, donde ${ae} y ${be} fluyen uno en otro sin esfuerzo. Esta gracia fue tejida en la relación antes del tiempo; solo pide ser recibida, no ganada.`,
  square: (a, b, ae, be) =>
    `El cuadrado de ${a} y ${b} es fricción — la muela del bosque sagrado, donde ${ae} muele contra ${be}. Esta no es una maldición sino una fragua — los bordes que se enganchan son los bordes que, con el tiempo, cortarán limpio. La pareja se afila aquí, o se quiebra.`,
  sextile: (a, b, ae, be) =>
    `El sextil de ${a} y ${b} es un aspecto gentil de esfuerzo creativo — una oferta tranquila en la encrucijada donde ${ae} y ${be} están lo bastante cerca para susurrar. El vínculo solo tiene que tender la mano para unirlos y construir algo juntos. Es una oportunidad, no un don — la relación debe elegir recorrer ese camino.`,
};

const COMPOSITE_ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

// Produce a professional interpretation for a single composite aspect.
// Uses detailed, aspect-specific readings for the 10 traditional planets;
// falls back to the template-based reading for exotic bodies.
// Returns null if the planets or aspect are not recognised.
export function interpretCompositeAspect(aspect, lang) {
  const isIT = lang === "it";
  const isES = lang === "es";
  const aName = bodyLabel(aspect.planetA, lang);
  const bName = bodyLabel(aspect.planetB, lang);
  const aspectWord = (ASPECT_WORDS[lang] && ASPECT_WORDS[lang][aspect.aspect]) || aspect.aspect;
  const essenceMap = isES ? PLANET_ESSENCE_ES : (isIT ? PLANET_ESSENCE_IT : PLANET_ESSENCE);
  const frameMap = isES ? ASPECT_FRAME_ES : (isIT ? ASPECT_FRAME_IT : ASPECT_FRAME);
  // Spoken-order keys against a sorted lookup: normalise, or the written
  // readings never load and the generic template shows instead.
  const pairMap = pointBook(lang);
  const a = essenceMap[aspect.planetA];
  const b = essenceMap[aspect.planetB];
  const frame = frameMap[aspect.aspect];
  if (!a || !b || !frame) return null;

  // Check for a detailed, aspect-specific professional reading first.
  const aspectIndex = COMPOSITE_ASPECT_ORDER.indexOf(aspect.aspect);
  const pairKey = [aspect.planetA, aspect.planetB].sort().join("|");
  const readings = pairMap[pairKey];
  if (readings && aspectIndex >= 0 && readings[aspectIndex]) {
    return {
      label: `${aName} ${aspectWord} ${bName}`,
      type: aspect.aspect,
      orb: aspect.orb,
      text: readings[aspectIndex],
    };
  }

  // Fallback: use the template-based reading for exotic bodies (asteroids, points, etc.)
  return {
    label: `${aName} ${aspectWord} ${bName}`,
    type: aspect.aspect,
    orb: aspect.orb,
    text: frame(aName, bName, a, b),
  };
}

// Interpret a list of composite aspects, sorted by tightest orb first, capped to a readable count.
export function interpretCompositeAspects(aspects, limit = Infinity, lang) {
  if (!Array.isArray(aspects)) return [];
  return aspects
    .map((a) => interpretCompositeAspect(a, lang))
    .filter(Boolean)
    .sort((x, y) => x.orb - y.orb)
    .slice(0, limit);
}