// The five markers that read a MOVE rather than a surface.
//
// Markers 33, 60, 62, 68 and 69 were written as surface tests: how long a
// sentence ran, how many words the message took, whether a fixed phrase
// appeared. On a padded alibi — times, streets, a colleague's name, the offer
// to "go through the messages together" — none of them fired, because none of
// them looked at where the detail went or at what the account refused to say.
//
// They are decided here instead, over the finished parameter list, and the
// engine's own result is kept as well: a message that already fired one of them
// stays fired. The rules are deliberately narrow so that ordinary honest detail
// does not trip them: each one needs a suspicion being answered, or a denial
// missing, not simply a lot of words.

// The kind of detail an alibi is built from.
const PLACES = [
  "gym", "office", "pub", "cafe", "restaurant", "street", "road", "station",
  "car park", "parking", "shop", "supermarket", "hotel", "handover", "meeting",
  "shift", "client", "bus", "train", "taxi", "palestra", "ufficio", "lavoro",
  "ristorante", "strada", "stazione", "negozio", "supermercato", "albergo",
  "riunione", "turno", "autobus", "gimnasio", "oficina", "trabajo",
  "restaurante", "calle", "estacion", "tienda", "reunion",
];

// An outright denial of the act being asked about. An admitted omission ("I did
// not tell you") is a different move — that is marker 80, not a denial.
const DENIAL_OF_ACT = [
  "nothing happened", "it never happened", "never happened",
  "nothing at all happened", "i didnt do anything", "i did not do anything",
  "i never did", "i never touched", "i didnt touch", "i did not touch",
  "i didnt cheat", "i did not cheat", "not true", "thats a lie", "that is a lie",
  "its a lie", "not what happened", "non e successo niente",
  "non e successo nulla", "non ho fatto niente", "non ho fatto nulla",
  "non e vero", "e una bugia", "no paso nada", "no hice nada", "no es verdad",
  "es mentira",
];

// A message that knows it is answering a suspicion rather than simply saying
// what happened.
const SUSPICION_FRAMING = [
  "it looks that way", "looks that way", "you think", "you saw", "you believe",
  "youre accusing", "youre asking", "you asked", "you suspect", "what you heard",
  "the message from", "youre wrong about", "sembra cosi", "pensi che",
  "hai visto", "credi che", "mi accusi", "mi stai chiedendo",
  "quello che hai sentito", "lo que piensas", "viste", "crees que", "me acusas",
  "lo que oiste",
];

// Inviting the other person to do the checking: the cop-out the owner named.
const REVIEW_HANDOFF = [
  "go through", "go over it", "go over them", "show you the", "show you my",
  "i can show you", "check my phone", "check the messages",
  "look at it together", "you can check", "ask her yourself",
  "ask him yourself", "ask them yourself", "i can prove", "see for yourself",
  "check it yourself", "rivedere insieme", "ti faccio come vedere",
  "ti faccio vedere", "controlla tu", "chiedilo a lei", "chiedilo a lui",
  "puoi controllare", "puedes comprobarlo", "te lo muestro",
  "preguntale a ella", "preguntale a el",
];

// A blur over the moment that matters.
const BLUR = [
  "around", "about", "roughly", "or so", "more or less", "i think", "not sure",
  "dont remember", "cant remember", "somewhere", "sometime", "at some point",
  "intorno", "piu o meno", "credo", "non ricordo", "non sono sicuro",
  "alrededor", "mas o menos", "creo que", "no recuerdo", "no estoy seguro",
];

const DAYS = /\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|lunedi|martedi|mercoledi|giovedi|venerdi|sabato|domenica|lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/;
const NUMBER_WORD = /\b(one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|noon|midnight|today|yesterday|tonight|oggi|ieri|stasera|hoy|ayer)\b/;
const DURATION = /\b\d+\s*(minutes?|mins?|hours?|miles?|km|blocks?|stops?|minuti|ore|minutos|horas)\b/;

// Not a name: words that are capitalised only because they open a sentence.
const NOT_A_NAME = new Set([
  "the", "but", "if", "and", "so", "okay", "ok", "look", "well", "no", "yes",
  "not", "my", "your", "our", "his", "her", "their", "she", "he", "you", "we",
  "they", "it", "that", "this", "what", "why", "when", "how", "who", "after",
  "before", "then", "there", "here", "actually", "believe", "ask", "check",
  "dont", "didnt", "never", "nothing", "nobody", "i", "im", "ive", "ill", "id",
]);

function normalize(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[àáâãä]/g, "a").replace(/[èéêë]/g, "e").replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o").replace(/[ùúûü]/g, "u").replace(/[ç]/g, "c")
    .replace(/ñ/g, "n")
    .replace(/['’`]/g, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsWord(text, phrase) {
  const p = normalize(phrase);
  if (!p) return false;
  const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^| )${escaped}( |$)`).test(text);
}

function splitSentences(text) {
  return String(text || "")
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// The concrete, checkable detail an account is padded with: a clock time, a
// day, a name, a named venue, an exact duration.
function concreteSpecifics(raw, flat) {
  const found = new Set();
  if (/\b\d{1,2}[:.]\d{2}\b/.test(raw)) found.add("clock");
  if (DAYS.test(flat)) found.add("day");
  if (PLACES.some((w) => containsWord(flat, w))) found.add("place");
  if (DURATION.test(flat)) found.add("duration");
  const tokens = String(raw || "").split(/\s+/).filter(Boolean);
  let atSentenceStart = true;
  for (let i = 0; i < tokens.length; i++) {
    const bare = tokens[i].replace(/[^A-Za-zÀ-ÿ'’-]/g, "");
    const opensSentence = atSentenceStart;
    atSentenceStart = /[.!?]$/.test(tokens[i]);
    if (opensSentence) continue;
    if (bare.length < 3) continue;
    if (!/^[A-ZÀ-Þ]/.test(bare)) continue;
    if (NOT_A_NAME.has(bare.toLowerCase())) continue;
    found.add("name");
    break;
  }
  return found;
}

function wordsIn(text) {
  return String(text || "").trim().split(/\s+/).filter(Boolean);
}

const DETAILS = {
  en: {
    33: (specs, total) => `Padded account — ${total} words of detail (${specs.join(", ")}) and no denial of the act itself.`,
    60: (hit) => `Vague reference "${hit}" pinned to a time or place — a claim of precision that refuses to be precise.`,
    62: (detailed, sentences) => `Imbalance — ${detailed} of ${sentences} sentences carry the detail, and the act itself is never denied.`,
    68: (hit) => `Hands the checking back: "${hit}" — inviting a joint review instead of answering.`,
    69: (specs) => `Sharp on the surrounding detail (${specs.join(", ")}) and loose on the timing — recall is selective.`,
  },
  it: {
    33: (specs, total) => `Resoconto gonfiato — ${total} parole di dettagli (${specs.join(", ")}) e nessuna negazione del fatto.`,
    60: (hit) => `Riferimento vago "${hit}" agganciato a un orario o a un luogo: precisione dichiarata e mai data.`,
    62: (detailed, sentences) => `Squilibrio — ${detailed} frasi su ${sentences} portano i dettagli, e il fatto non viene mai negato.`,
    68: (hit) => `Rimanda il controllo: "${hit}" — invita a verificare insieme invece di rispondere.`,
    69: (specs) => `Preciso sui contorni (${specs.join(", ")}) e vago sui tempi: ricordo selettivo.`,
  },
  es: {
    33: (specs, total) => `Relato inflado — ${total} palabras de detalle (${specs.join(", ")}) y ninguna negación del hecho.`,
    60: (hit) => `Referencia vaga "${hit}" pegada a una hora o un lugar: precisión anunciada y nunca dada.`,
    62: (detailed, sentences) => `Desequilibrio — ${detailed} de ${sentences} frases llevan el detalle, y el hecho nunca se niega.`,
    68: (hit) => `Devuelve la comprobación: "${hit}" — invita a revisarlo juntos en vez de responder.`,
    69: (specs) => `Preciso en los contornos (${specs.join(", ")}) y vago en los tiempos: recuerdo selectivo.`,
  },
};

/**
 * Decides the five move-based markers over a finished parameter list.
 * The engine's own verdict is kept: a marker that already fired stays fired.
 */
export function applyMoves(parameters, rawText, lang = "en") {
  const list = Array.isArray(parameters) ? parameters : [];
  const raw = String(rawText || "");
  const flat = normalize(raw);
  const words = wordsIn(raw);
  const sentences = splitSentences(raw);
  const specs = concreteSpecifics(raw, flat);
  const denies = DENIAL_OF_ACT.some((p) => containsWord(flat, p));
  const detail = DETAILS[lang] || DETAILS.en;

  const set = (number, extra, text) => {
    const param = list.find((p) => p.number === number);
    if (!param) return;
    param.triggered = true;
    param.count = Math.max(1, extra.count || 1);
    param.matches = extra.matches || [];
    param.detail = text;
  };

  // 33 — over-explaining: plenty of checkable detail, offered as proof, and no
  // denial of the act anywhere in it.
  const p33 = list.find((p) => p.number === 33);
  if (p33 && !p33.triggered && words.length >= 80 && specs.size >= 2 && !denies) {
    set(33, { count: 1, matches: [...specs] }, detail[33]([...specs], words.length));
  }

  // 60 — strategic ambiguity: one vague word is enough when it is pinned to a
  // time or place ("around 8:30"). Two still fire on their own, as before.
  const p60 = list.find((p) => p.number === 60);
  if (p60 && !p60.triggered) {
    const hits = p60.matches && p60.matches.length ? p60.matches : [];
    const vague = hits.length ? hits : ["around", "about", "roughly", "or so", "more or less", "sometime", "somewhere", "intorno", "piu o meno", "alrededor", "mas o menos"].filter((w) => containsWord(flat, w));
    const nearSpecific = vague.find((word) => {
      const n = normalize(word);
      let at = flat.indexOf(n);
      while (at !== -1) {
        const after = flat.slice(at + n.length, at + n.length + 22);
        // A vague word pinned to a number gives a checkable detail — an hour
        // ("around seven", "about 8:30") or a count — so it is precision rather
        // than ambiguity and does not fire. Vagueness pinned to a day, a place
        // or a name still does.
        const pinnedToNumber = /^\s*(?:\d{1,2}[:.]\d{2}|(?:\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b)/.test(after);
        if (pinnedToNumber) {
          at = flat.indexOf(n, at + 1);
          continue;
        }
        if (/\d/.test(after) || NUMBER_WORD.test(after)) return true;
        at = flat.indexOf(n, at + 1);
      }
      return false;
    });
    if (nearSpecific) set(60, { count: 1, matches: vague }, detail[60](nearSpecific));
  }

  // 62 — detail imbalance: an answer to a suspicion, most of it spent on the
  // circumstances, and the act never denied.
  const p62 = list.find((p) => p.number === 62);
  if (p62 && !p62.triggered && words.length >= 80 && !denies) {
    const suspicion = SUSPICION_FRAMING.some((p) => containsWord(flat, p));
    const detailed = sentences.filter((s) => concreteSpecifics(s, normalize(s)).size > 0).length;
    const share = sentences.length ? detailed / sentences.length : 0;
    if (suspicion && detailed >= 2 && share >= 0.4) {
      set(62, { count: 1, matches: [] }, detail[62](detailed, sentences.length));
    }
  }

  // 68 — over-accommodation: handing the checking back to the person asking.
  const p68 = list.find((p) => p.number === 68);
  if (p68 && !p68.triggered) {
    const handoff = REVIEW_HANDOFF.filter((p) => containsWord(flat, p));
    if (handoff.length) {
      set(68, { count: handoff.length, matches: handoff }, detail[68](handoff[0]));
    }
  }

  // 69 — memory asymmetry: sharp on the surroundings, loose on the timing.
  const p69 = list.find((p) => p.number === 69);
  if (p69 && !p69.triggered && specs.size >= 2) {
    const blur = BLUR.find((p) => containsWord(flat, p));
    if (blur) set(69, { count: 1, matches: [blur] }, detail[69]([...specs]));
  }

  return list;
}