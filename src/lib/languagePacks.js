// Per-language interpretation packs, loaded on demand.
//
// The Italian and Spanish readings are several hundred kilobytes of prose each.
// Importing them where they were used put every language inside the astrology,
// soul and twin-flames chunks, so an English reader downloaded all three before
// the tab could paint. Each language now arrives as its own chunk, only for the
// language in use, and until it lands the English reading stands in — the same
// fallback the natal packs already use.

const cache = { it: null, es: null };
const pending = {};

const loaders = {
  it: () => Promise.all([
    import("@/lib/karmicPairAspects.it"),
    import("@/lib/compositePairAspects.it"),
    import("@/lib/draconicAspectMeanings.it"),
    import("@/lib/fullMoonAspects.it"),
    import("@/lib/risingSignMeanings.it"),
    import("@/lib/karmicPointPairs.it"),
    import("@/lib/compositePointPairs.it"),
    import("@/lib/karmicNodePairs.it"),
    import("@/lib/karmicSameBodyPairs.it"),
    import("@/lib/compositeNodePairs.it"),
    import("@/lib/vertexPairs.it"),
  ]),
  // The positions are shared with the Italian loader, so Spanish keeps a gap
  // where Italian has its rising-sign book and the names below still line up.
  es: () => Promise.all([
    import("@/lib/karmicPairAspects.es"),
    import("@/lib/compositePairAspects.es"),
    import("@/lib/draconicAspectMeanings.es"),
    import("@/lib/fullMoonAspects.es"),
    Promise.resolve(null),
    import("@/lib/karmicPointPairs.es"),
    import("@/lib/compositePointPairs.es"),
    import("@/lib/karmicNodePairs.es"),
    import("@/lib/karmicSameBodyPairs.es"),
    import("@/lib/compositeNodePairs.es"),
    import("@/lib/vertexPairs.es"),
  ]),
};

export function loadPacks(lang) {
  if (!loaders[lang]) return Promise.resolve(null);
  if (cache[lang]) return Promise.resolve(cache[lang]);
  if (pending[lang]) return pending[lang];
  pending[lang] = loaders[lang]().then(([karmic, composite, draconic, fullMoon, rising, karmicPoints, compositePoints, karmicNodes, sameBody, compositeNodes, vertex]) => {
    // Each language exports its own name, so the first that exists is that
    // language's book.
    cache[lang] = {
      karmic: karmic.KARMIC_PAIR_ASPECTS_IT || karmic.KARMIC_PAIR_ASPECTS_ES,
      composite: composite.COMPOSITE_PAIR_ASPECTS_IT || composite.COMPOSITE_PAIR_ASPECTS_ES,
      karmicPoints: karmicPoints.KARMIC_POINT_PAIRS_IT || karmicPoints.KARMIC_POINT_PAIRS_ES,
      compositePoints: compositePoints.COMPOSITE_POINT_PAIRS_IT || compositePoints.COMPOSITE_POINT_PAIRS_ES,
      karmicNodes: karmicNodes.KARMIC_NODE_PAIRS_IT || karmicNodes.KARMIC_NODE_PAIRS_ES,
      karmicSameBody: sameBody.KARMIC_SAME_BODY_PAIRS_IT || sameBody.KARMIC_SAME_BODY_PAIRS_ES,
      compositeNodes: compositeNodes.COMPOSITE_NODE_PAIRS_IT || compositeNodes.COMPOSITE_NODE_PAIRS_ES,
      karmicVertex: vertex.VERTEX_PAIRS_IT || vertex.VERTEX_PAIRS_ES,
      draconic: draconic.explainDraconicAspectIT || draconic.explainDraconicAspectES,
      fullMoon: fullMoon.describeFullMoonAspectIT || fullMoon.describeFullMoonAspectES,
      rising: rising ? rising.default || rising.RISING_SIGN_MEANINGS_IT : null,
    };
    return cache[lang];
  });
  return pending[lang];
};

// Null until that language's chunk has arrived — callers fall back to English.
export function getPack(lang) {
  return cache[lang] || null;
}