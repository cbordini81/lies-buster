// analysisGuard.js — gently turns away trivial or "toy" input so the analyzer is
// reserved for genuine messages and emails where clarity truly matters.
// Returns { ok: boolean, message?: string }.

const MIN_CHARS = 45;
const MIN_WORDS = 12;

const TOY_PHRASES = new Set([
  "test", "testing", "this is a test", "hello", "hi", "hey", "lol", "lmao",
  "asdf", "qwerty", "abc", "123", "12345", "xxx", "yyy", "aaaa", "bbbb",
  "test test", "test 123", "sample", "example", "blah blah", "lorem ipsum",
  "i am lying", "i am telling the truth", "this is a lie", "this is true"
]);

// A compassionate, non-judgemental nudge — keeps the tone calm and empathic.
const NUDGE =
  "This reading is meant for a real message or email you've received — the kind where what's really being said truly matters to you. Paste a genuine passage (a few sentences at least) and the patterns that reveal its truth will come into focus.";

function uniqueWordRatio(words) {
  if (!words.length) return 1;
  const cleaned = words
    .map((w) => w.toLowerCase().replace(/[^a-z]/g, ""))
    .filter(Boolean);
  if (!cleaned.length) return 0;
  return new Set(cleaned).size / cleaned.length;
}

export function validateAnalysisInput(raw) {
  const text = (raw || "").trim();

  if (text.length < MIN_CHARS) return { ok: false, message: NUDGE };

  const words = text.split(/\s+/).filter(Boolean);
  if (words.length < MIN_WORDS) return { ok: false, message: NUDGE };

  // Obvious test / toy phrases
  const lower = text.toLowerCase().replace(/[.!?]+$/, "").trim();
  if (TOY_PHRASES.has(lower)) return { ok: false, message: NUDGE };

  // Keyboard mashing or long single-character runs (e.g. "aaaaaaa", "asdfasdf")
  if (/(.)\1{4,}/i.test(text)) return { ok: false, message: NUDGE };
  if (/^([a-z]{1,3})\1{3,}$/i.test(text.replace(/\s+/g, ""))) {
    return { ok: false, message: NUDGE };
  }

  // Too few letters overall — symbols, numbers, or noise rather than language
  const letters = (text.match(/[a-zA-Z]/g) || []).length;
  if (letters / text.length < 0.45) return { ok: false, message: NUDGE };

  // Pure repetition with almost no vocabulary variety
  if (uniqueWordRatio(words) < 0.22) return { ok: false, message: NUDGE };

  return { ok: true };
}