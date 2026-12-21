// A question the cards can answer has words in it. Keyboard mashing — "gvs,gva,bav,bdvh.hj"
// — does not, and it deserves The Fool rather than a paid reading.
//
// The test is deliberately simple and forgiving: an entry with fewer than ten
// letters is always treated as a real question, and a longer one only counts as
// noise when its letters carry almost no vowels. English, Italian and Spanish
// all run at roughly 38% or more vowels, so a real question never falls under
// the line, while a run of consonants like the one above sits at about 13%.
// Digits and punctuation with no letters at all are noise once they run longer
// than a date or a short number.
const VOWELS = /[aeiouyàèéìòóùáéíóúüâêîôûäëïöæœ]/giu;

export function isGibberish(text) {
  const raw = (text || "").trim();
  const letters = raw.replace(/[^\p{L}]/gu, "");

  // No letters at all: there is no question in there.
  if (!letters) return raw.length > 12;

  // Too few letters to judge: "hm", "why?", "did he lie?".
  if (letters.length < 10) return false;

  const vowels = (letters.match(VOWELS) || []).length;
  return vowels / letters.length < 0.2;
}

export default isGibberish;