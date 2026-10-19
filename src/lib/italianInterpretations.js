// Lazy-loaded Italian interpretation data.
//
// Italian interpretation content is split into separate modules so the
// production build can emit them as on-demand chunks — they are never
// included in the initial bundle for English or Spanish users.
//
// Components call loadItalian() when the user selects Italian; the
// interpretation functions read from the synchronous cache getItalian()
// which returns null until the chunk has loaded (English fallback applies).

let cache = null;
let loadingPromise = null;

export function loadItalian() {
  if (cache) return Promise.resolve(cache);
  if (loadingPromise) return loadingPromise;
  loadingPromise = Promise.all([
    import("@/lib/natalAspects/planets.it"),
    import("@/lib/natalAspects/angles.it"),
    import("@/lib/synastryPairAspects.it"),
  ]).then(([planets, angles, synastryPairs]) => {
    cache = {
      natal: { ...planets.default, ...angles.default },
      synastryPairs: synastryPairs.default,
    };
    return cache;
  });
  return loadingPromise;
}

export function getItalian() {
  return cache;
}

export function isItalianReady() {
  return cache !== null;
}