// analysisGuard.js — gently turns away trivial or "toy" input so the analyzer is
// reserved for genuine messages and emails where clarity truly matters.
// Returns { ok: boolean, message?: string }.

// A real text message is often short — "I didn't take the money, I swear" is
// nine words — so the floor only has to be high enough to tell a message apart
// from a stub. The toy and gibberish checks below do the rest of the work; a
// higher floor was refusing genuine messages and answering them with a lecture.
const MIN_CHARS = 25;
const MIN_WORDS = 6;

// A compassionate, non-judgemental nudge — keeps the tone calm and empathic.
// It is read in the member's own language: an Italian or Spanish reading that
// comes back in English reads as a fault, not a welcome.
const NUDGE = {
  en: "Lies Buster's purpose is neurolinguistic and behavioural deceit analysis, based on real-life professional expertise — it analyzes a real message or email you've received for the patterns that reveal what's truly being said. Paste a genuine passage (a few sentences at least) for an analysis. For life's other questions, you're warmly welcome in the Tarot section.",
  it: "Lo scopo di Lies Buster è l'analisi neurolinguistica e comportamentale dell'inganno, basata su vera esperienza professionale: analizza un messaggio o un'email che hai ricevuto e cerca i segnali che rivelano cosa viene detto davvero. Incolla un brano autentico (almeno qualche frase) per avere un'analisi. Per le altre domande della vita, ti aspettiamo con affetto nella sezione Tarocchi.",
  es: "El propósito de Lies Buster es el análisis neurolingüístico y conductual del engaño, basado en experiencia profesional real: analiza un mensaje o un correo que hayas recibido y busca las señales que revelan lo que de verdad se está diciendo. Pega un fragmento auténtico (al menos unas frases) para tener un análisis. Para las demás preguntas de la vida, te esperamos con cariño en la sección de Tarot.",
};

const nudge = (lang) => NUDGE[lang] || NUDGE.en;

const TOY_PHRASES = new Set([
  "test", "testing", "this is a test", "hello", "hi", "hey", "lol", "lmao",
  "asdf", "qwerty", "abc", "123", "12345", "xxx", "yyy", "aaaa", "bbbb",
  "test test", "test 123", "sample", "example", "blah blah", "lorem ipsum",
  "i am lying", "i am telling the truth", "this is a lie", "this is true",
  "am i tall", "am i me", "am i who i say i am", "am i a fugitive",
  "am i a criminal", "am i wanted", "do i like", "is my favourite colour"
]);

// Openers that signal the user is asking the tool about themselves, rather
// than pasting a message someone else wrote.
const SELF_OPENERS = [
  "am i", "do i", "does i", "is my", "are my", "will i", "can i", "could i",
  "should i", "why am i", "why do i", "why is my", "how am i", "how do i",
  "what am i", "who am i", "am i me", "am i who"
];

// Third-party questions still directed at the user: "does he love me",
// "is she into me", "will he call me", etc.
const THIRD_ABOUT_USER =
  /^(does|is|are|will|can|could|should|why|how|what|who)\s+(he|she|it|they)\b.*\b(me|my|mine|i)\b/;

function normalize(text) {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

// Detects a short self-referential question posed to the tool — not a message
// to be analyzed. Longer, multi-sentence passages are left alone even if they
// happen to open with a similar phrase.
function isSelfReferentialQuestion(raw) {
  const t = normalize(raw);
  if (!t.includes("?")) return false;
  const words = (t.match(/\S+/g) || []).length;
  if (words > 15) return false;
  if (SELF_OPENERS.some((o) => t.startsWith(o + " ") || t.startsWith(o + "?"))) return true;
  if (THIRD_ABOUT_USER.test(t)) return true;
  return false;
}

function uniqueWordRatio(words) {
  if (!words.length) return 1;
  const cleaned = words
    .map((w) => w.toLowerCase().replace(/[^a-z]/g, ""))
    .filter(Boolean);
  if (!cleaned.length) return 0;
  return new Set(cleaned).size / cleaned.length;
}

export function validateAnalysisInput(raw, lang = "en") {
  const text = (raw || "").trim();
  if (!text) return { ok: false, message: nudge(lang) };

  const lower = normalize(text).replace(/[.!?]+$/, "").trim();

  // Self-referential "ask the tool" questions
  if (isSelfReferentialQuestion(text)) return { ok: false, message: nudge(lang) };

  // Obvious test / toy phrases
  if (TOY_PHRASES.has(lower)) return { ok: false, message: nudge(lang) };

  if (text.length < MIN_CHARS) return { ok: false, message: nudge(lang) };

  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < MIN_WORDS) return { ok: false, message: nudge(lang) };

  // Keyboard mashing or long single-letter runs (e.g. "aaaaaaa", "asdfasdf").
  // Only letters are checked — repeated punctuation like "!!!!!" or "?????" is
  // normal in emotional messages and must not be treated as mashing.
  if (/([a-zA-Z])\1{4,}/.test(text)) return { ok: false, message: nudge(lang) };
  if (/^([a-z]{1,3})\1{3,}$/i.test(text.replace(/\s+/g, ""))) {
    return { ok: false, message: nudge(lang) };
  }

  // Too few letters overall — symbols, numbers, or noise rather than language
  const letters = (text.match(/[a-zA-Z]/g) || []).length;
  if (letters / text.length < 0.45) return { ok: false, message: nudge(lang) };

  // Pure repetition with almost no vocabulary variety
  if (uniqueWordRatio(words) < 0.22) return { ok: false, message: nudge(lang) };

  return { ok: true };
}