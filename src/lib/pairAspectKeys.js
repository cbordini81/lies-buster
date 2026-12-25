// The pair libraries are written in the order an astrologer speaks them —
// "Sun square Moon", "Venus conjunct Pluto", "Mars trine Venus" — while every
// lookup builds its key by sorting the two names alphabetically: "Moon|Sun",
// "Pluto|Venus", "Mars|Venus". The two never met, so half of the written
// readings sat in the bundle unread and the vague template took their place on
// the page. Normalising a library's keys once, when it is first opened, is what
// puts the written reading in front of the reader.

const normalised = new WeakMap();

export function normalizePairAspects(library) {
  if (!library) return library;
  const cached = normalised.get(library);
  if (cached) return cached;

  const out = {};
  for (const [key, readings] of Object.entries(library)) {
    const parts = key.split("|");
    const clean = parts.length === 2 && parts[0] && parts[1];
    out[clean ? [parts[0], parts[1]].sort().join("|") : key] = readings;
  }

  normalised.set(library, out);
  return out;
}