// A reading about someone else.
//
// "What is Jaz feeling right now" is a question about Jaz. The main library
// (tarotReading + the reader catalogues) is written in the second person from
// first line to last — "a new chapter opens before you", "what you're feeling
// now" — so it can only ever describe the person asking. Asked about a third
// person it answered about the querent instead, which is the one thing a
// reading must not do.
//
// So a question that names someone else is answered from this module instead:
// the neutral part of every card (its essence, which describes an archetype
// rather than a person) framed explicitly around the person asked about.
//
// Each answer carries the whole of what the card says, not just its essence.
// The card's upright/reversed paragraphs are written in the second person, so
// they are quoted in the card's own voice and the reading states once, up front,
// that "you" in those words means the person asked about. Rewriting them into
// the third person would mean rewriting the entire library, and paraphrasing
// them would hand back a fragment again.

// Words that can never be the person a question is about. Without this,
// "what is going on" or "how is the situation looking" would read as names.
const STOP = new Set([
  "a", "an", "the", "i", "me", "my", "mine", "myself", "you", "your", "yours",
  "we", "us", "our", "ours", "he", "him", "his", "she", "her", "hers", "they",
  "them", "their", "theirs", "it", "its", "this", "that", "these", "those",
  "there", "here", "what", "which", "who", "whom", "why", "how", "when", "where",
  "something", "anything", "nothing", "everything", "someone", "anyone",
  "going", "gonna", "happening", "wrong", "right", "real", "actually", "still",
  "now", "then", "so", "and", "but", "if", "or", "not", "no", "yes", "ever",
  "love", "life", "time", "today", "tomorrow", "future", "next", "true",
  "up", "on", "in", "out", "about", "with", "for", "from", "of", "to", "at",
  "feel", "feels", "feeling", "think", "thinks", "thinking", "want", "wants",
  "plan", "plans", "planning", "do", "does", "did", "doing", "is", "are", "was",
  "were", "be", "been", "being", "will", "would", "can", "could", "should",
  "might", "must", "have", "has", "had", "get", "got", "make", "makes", "made",
  "relationship", "situation", "energy", "vibe", "vibes", "chance", "future",
]);

// People a question can be about without naming them.
const PERSON_NOUNS = new Set([
  "ex", "partner", "boyfriend", "girlfriend", "husband", "wife", "crush",
  "friend", "best friend", "boss", "manager", "colleague", "coworker",
  "mother", "father", "mom", "mum", "dad", "brother", "sister", "son",
  "daughter", "date", "landlord", "client", "neighbour", "neighbor",
]);

// The question shapes that mean "tell me about this other person". Each one
// captures the words in front of the verb that belongs to them.
const PATTERNS = [
  /(?:what|how)\s+(?:is|are|was|does|did|do)\s+([^?,.;!]{1,40}?)\s+(?:feeling|feel|feels|think|thinking|want|wanting|plan|planning|doing|do|see|seeing|love|like|likes|miss|care|hate|mean|intend|coming|going|saying)\b/i,
  /does\s+([^?,.;!]{1,40}?)\s+(?:love|like|miss|want|think|feel|care|hate|remember|still)\b/i,
  /is\s+([^?,.;!]{1,40}?)\s+(?:cheating|lying|seeing|talking|hiding|interested|serious)\b/i,
  /([^?,.;!]{1,30}?)['’]s\s+(?:feelings|thoughts|intentions|heart|energy|vibes|vibe)\b/i,

  // Italian: cosa prova Jaz / come si sente Jaz / Jaz prova qualcosa per me
  /(?:cosa|che cosa|come)\s+(?:prova|sente|pensa|vuole|farà|sta facendo|si sente)\s+([^?,.;!]{1,40}?)\s*(?:[?,.;!]|$|\s+(?:per|di|adesso|ora|davvero|veramente)\b)/i,
  /([^?,.;!]{1,30}?)\s+(?:prova|sente|pensa)\s+qualcosa\s+(?:per|di)\s+me\b/i,
  /([^?,.;!]{1,30}?)\s+(?:mi ama|mi pensa|mi vuole|mi cerca|tiene a me)\b/i,

  // Spanish: qué siente Jaz / cómo se siente Jaz / Jaz siente algo por mí
  // No trailing \b after an accented letter: without the u flag a word
  // boundary never falls between "í" and the end of the sentence.
  /(?:qué|que|cómo|como)\s+(?:se\s+)?(?:siente|piensa|quiere|hará|está haciendo)\s+([^?,.;!]{1,40}?)\s*(?:[?,.;!]|$|\s+(?:por|de|ahora|de verdad)\b)/i,
  /([^?,.;!]{1,30}?)\s+(?:siente|piensa)\s+algo\s+por\s+m[ií]/i,
  /([^?,.;!]{1,30}?)\s+(?:me ama|me quiere|me piensa|me extraña)/i,
];

// "my ex" is the reader's own ex, so it is said back to them as "your ex".
function labelOf(raw) {
  let s = String(raw || "").trim().replace(/[.,!?;:]+$/, "");
  if (!s) return null;
  const words = s.split(/\s+/);
  if (words.length > 3) return null;

  // my ex / your boss / her partner
  const possessive = /^(my|your|his|her|their|our|the)\s+(.+)$/i.exec(s);
  if (possessive) {
    const noun = possessive[2].toLowerCase().replace(/\s+/g, " ");
    if (!PERSON_NOUNS.has(noun)) return null;
    const owner = possessive[1].toLowerCase();
    return `${owner === "my" || owner === "our" ? "your" : owner} ${noun}`;
  }

  // A name. One or two words, never a word the question is built from.
  const name = words.map((w) => w.replace(/['’]s$/i, "")).join(" ");
  if (!/^[\p{L}][\p{L}'’-]*$/u.test(name.split(" ")[0])) return null;
  if (STOP.has(name.toLowerCase())) return null;
  return name;
}

// The person a question is about, or null when it is about the reader.
export function detectSubject(question) {
  const q = String(question || "").trim();
  if (!q) return null;
  for (const pattern of PATTERNS) {
    const m = pattern.exec(q);
    if (!m) continue;
    const label = labelOf(m[1]);
    if (label) return label;
  }
  return null;
}

const FRAMES = {
  en: {
    opener: (n) => `You asked about ${n}, so these cards are read for ${n} alone: what is moving in their world, not in yours.`,
    spread: (names) => `The spread gives ${names}.`,
    heart: (e, last, eLast) => (last ? `The heart of it is ${e}, and ${last} shows where it leans: ${eLast}.` : `The heart of it is ${e}.`),
    bridge: (n) =>
      `Read every line below as a portrait of ${n}: their weather, not yours. ` +
      `Where a card speaks in its own voice, "you" means ${n}.`,
    card: (pos, card, state, essence, passage, n) =>
      `${pos ? `In the position of "${pos}", ` : "Here, "}${card} stands ${state} — ${essence}. ` +
      (passage ? `The card, in its own words: "${passage}" ` : "") +
      (state === "reversed"
        ? `For ${n}, that is what is held back, or turned inward, right now.`
        : `For ${n}, that is what is present and moving right now.`),
    guidance: (n) =>
      `None of this decides anything about ${n}. A reading describes what is moving, it does not pass a verdict, ` +
      `and it says as much about the space between you as about ${n} alone. Take what is useful, leave the rest, ` +
      `and let ${n}'s own words carry the difference.`,
    followUp: (n, card, state, essence, passage, q) =>
      `For ${n}, ${card} stands ${state} — ${essence}. ` +
      (passage ? `The card, in its own words (where it says "you", it means ${n}): "${passage}" ` : "") +
      `Your question was "${q}": the card does not answer yes or no, ` +
      `it shows what is moving in ${n} and where to look next.`,
  },
  it: {
    opener: (n) => `Hai chiesto di ${n}, quindi le carte parlano di ${n}: quello che si muove nel suo mondo, non nel tuo.`,
    spread: (names) => `Il giro dà ${names}.`,
    heart: (e, last, eLast) => (last ? `Il cuore è ${e}, e ${last} mostra dove pende: ${eLast}.` : `Il cuore è ${e}.`),
    bridge: (n) =>
      `Leggi ogni riga qui sotto come un ritratto di ${n}: il suo clima, non il tuo. ` +
      `Dove una carta parla con le sue parole, «tu» significa ${n}.`,
    card: (pos, card, state, essence, passage, n) =>
      `${pos ? `Nella posizione «${pos}», ` : "Qui, "}${card} è ${state === "reversed" ? "rovesciata" : "dritta"}: ${essence}. ` +
      (passage ? `La carta, con le sue parole: «${passage}» ` : "") +
      (state === "reversed"
        ? `Per ${n}, questo è ciò che è trattenuto o rivolto verso l'interno, adesso.`
        : `Per ${n}, questo è ciò che è presente e in movimento, adesso.`),
    guidance: (n) =>
      `Niente di tutto questo decide qualcosa su ${n}. Una lettura descrive ciò che si muove, non emette un verdetto, ` +
      `e dice tanto dello spazio tra voi quanto di ${n}. Prendi ciò che serve, lascia il resto, ` +
      `e lascia che siano le parole di ${n} a completare il quadro.`,
    followUp: (n, card, state, essence, passage, q) =>
      `Per ${n}, ${card} è ${state === "reversed" ? "rovesciata" : "dritta"}: ${essence}. ` +
      (passage ? `La carta, con le sue parole (dove dice «tu», intende ${n}): «${passage}» ` : "") +
      `La tua domanda era «${q}»: la carta non risponde sì o no, mostra cosa si muove in ${n} e dove guardare adesso.`,
  },
  es: {
    opener: (n) => `Preguntaste por ${n}, así que las cartas hablan de ${n}: lo que se mueve en su mundo, no en el tuyo.`,
    spread: (names) => `La tirada da ${names}.`,
    heart: (e, last, eLast) => (last ? `El corazón es ${e}, y ${last} muestra hacia dónde se inclina: ${eLast}.` : `El corazón es ${e}.`),
    bridge: (n) =>
      `Lee cada línea de abajo como un retrato de ${n}: su clima, no el tuyo. ` +
      `Donde una carta habla con sus propias palabras, «tú» significa ${n}.`,
    card: (pos, card, state, essence, passage, n) =>
      `${pos ? `En la posición «${pos}», ` : "Aquí, "}${card} está ${state === "reversed" ? "invertida" : "derecha"}: ${essence}. ` +
      (passage ? `La carta, con sus propias palabras: «${passage}» ` : "") +
      (state === "reversed"
        ? `Para ${n}, eso es lo que está contenido, o vuelto hacia dentro, ahora mismo.`
        : `Para ${n}, eso es lo que está presente y en movimiento, ahora mismo.`),
    guidance: (n) =>
      `Nada de esto decide nada sobre ${n}. Una lectura describe lo que se mueve, no emite un veredicto, ` +
      `y dice tanto del espacio entre ustedes como de ${n}. Toma lo que sirva, deja lo demás, ` +
      `y que las propias palabras de ${n} completen el cuadro.`,
    followUp: (n, card, state, essence, passage, q) =>
      `Para ${n}, ${card} está ${state === "reversed" ? "invertida" : "derecha"}: ${essence}. ` +
      (passage ? `La carta, con sus propias palabras (donde dice «tú», se refiere a ${n}): «${passage}» ` : "") +
      `Tu pregunta era «${q}»: la carta no responde sí o no, muestra lo que se mueve en ${n} y hacia dónde mirar ahora.`,
  },
};

const frames = (lang) => FRAMES[lang] || FRAMES.en;

const clean = (s) => String(s || "").replace(/\s*\.+$/, "").trim();

// An essence is written as a sentence of its own ("The soul at the threshold…").
// Dropped into the middle of one it keeps its capital, which reads as a new
// sentence starting mid-line — "the heart of it is The soul…". Its opening
// article is the only thing lowercased: a name is never touched.
const ARTICLES = new Set([
  "the", "a", "an", "il", "lo", "la", "l", "i", "gli", "le", "un", "uno", "una",
  "el", "los", "las",
]);

function embed(text) {
  const t = clean(text);
  const first = /^([\p{L}]+)/u.exec(t);
  if (!first || !ARTICLES.has(first[1].toLowerCase())) return t;
  return t.charAt(0).toLowerCase() + t.slice(1);
}

// cards: [{ name, position, orientation, essence }] — the essence is the card's
// neutral description, already in the reading's language.
export function composeThirdPartyReading({ name, cards, lang }) {
  const f = frames(lang);
  const list = cards || [];
  const essences = list.map((c) => embed(c.essence) || "the heart of the matter");
  const names = list.map((c) => c.name || "this card");

  // With one card there is no second card to show where it leans, so the
  // sentence is not built around a comparison with itself.
  const last = names.length > 1 ? names[names.length - 1] : null;
  const overview = [
    f.opener(name),
    f.spread(names.join(", ")),
    f.heart(essences[0], last, essences[essences.length - 1]),
    f.bridge(name),
  ].join(" ");

  return {
    overview,
    cards: list.map((c, i) => ({
      // The position stays the canonical English key, as every other reading
      // stores it, so the screen can label it again in any language.
      position: c.position || "",
      name: c.name,
      orientation: c.orientation || "upright",
      interpretation: f.card(
        c.positionLabel || c.position || "",
        c.name,
        c.orientation === "reversed" ? "reversed" : "upright",
        essences[i],
        // The whole of the card's meaning as it fell — its essence is the
        // opening line, not the answer.
        (c.orientation === "reversed" && c.reversed ? c.reversed : c.upright) || "",
        name
      ),
    })),
    guidance: f.guidance(name),
  };
}

// One card, asked as a follow-up about the same person.
export function composeThirdPartyFollowUp({ name, card, essence, passage, followUpQuestion, lang }) {
  const f = frames(lang);
  return {
    interpretation: f.followUp(
      name,
      card.name,
      card.orientation === "reversed" ? "reversed" : "upright",
      embed(essence) || "the heart of the matter",
      passage || "",
      String(followUpQuestion || "").slice(0, 200)
    ),
  };
}