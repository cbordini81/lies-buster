// Display wording only. The detection engine — marker lists, weights, caps and
// scoring — runs on the server (base44/functions/deceptionAnalyze) and is not
// part of this bundle. This file holds nothing but the labels the screens print
// for a score the server has already returned.

const BANDS = {
  en: [
    "absence of definitive deceptive markers",
    "slight presence of deceptive markers",
    "presence of deceptive markers",
    "substantial presence of deceptive markers",
    "condemning presence of deceptive markers",
    "overwhelming presence of deceptive markers",
  ],
  it: [
    "assenza di marcatori ingannevoli definitivi",
    "lieve presenza di marcatori ingannevoli",
    "presenza di marcatori ingannevoli",
    "presenza sostanziale di marcatori ingannevoli",
    "presenza incriminante di marcatori ingannevoli",
    "presenza schiacciante di marcatori ingannevoli",
  ],
  es: [
    "ausencia de marcadores enganosos definitivos",
    "ligera presencia de marcadores enganosos",
    "presencia de marcadores enganosos",
    "presencia sustancial de marcadores enganosos",
    "presencia condenante de marcadores enganosos",
    "presencia abrumadora de marcadores enganosos",
  ],
};

const VERDICTS = {
  en: {
    truthful: "Truthful",
    deceitful: "Deceitful",
    likelyTruthful: "Likely Truthful",
    likelyDeceitful: "Likely Deceitful",
  },
  it: {
    truthful: "Sincero",
    deceitful: "Ingannevole",
    likelyTruthful: "Probabilmente sincero",
    likelyDeceitful: "Probabilmente ingannevole",
  },
  es: {
    truthful: "Sincero",
    deceitful: "Engañoso",
    likelyTruthful: "Probablemente sincero",
    likelyDeceitful: "Probablemente engañoso",
  },
};

// Returns a plain-word description of how many deceptive markers fired, read off
// the weighted total the score itself is built from.
//
// The thresholds are the summary's own: 0 / 2 / 6 / 12 / 17 / 21, the last of
// which is where the score reaches its ceiling (90 ÷ 4.18 ≈ 21.5). They used to
// be 3 / 9 / 16 / 25 / 32 — an older engine's numbers — and the pill beside the
// summary then contradicted it: a message weighing 3 was called "a moderate
// cluster" in the summary above an "absence of definitive markers", and one
// weighing 22 was called "overwhelming" above a "substantial presence". Both
// readings come from the same message, so they now move together, with the
// summary's seven bands folded onto the pill's six.
export function getMarkerBand(weightedCount, lang = "en") {
  const n = weightedCount || 0;
  const bands = BANDS[lang] || BANDS.en;
  let phrase;
  if (n <= 0) phrase = bands[0];
  else if (n <= 2) phrase = bands[1];
  else if (n <= 6) phrase = bands[2];
  else if (n <= 17) phrase = bands[3];
  else if (n <= 21) phrase = bands[4];
  else phrase = bands[5];
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

// Returns { truthful: boolean, label: string } based on the deceit score.
// Bands: 0–8 truthful · 8–42 likely truthful · 42–74.9 likely deceitful ·
// 75+ deceitful. The middle two read off the deceit score directly so the
// label and the printed percentage can never disagree.
export function getVerdict(deceit_score, truth_score, lang = "en") {
  const v = VERDICTS[lang] || VERDICTS.en;
  if (deceit_score <= 8) return { truthful: true, label: v.truthful };
  if (deceit_score >= 75) return { truthful: false, label: v.deceitful };
  const truthful = deceit_score <= 42;
  return { truthful, label: truthful ? v.likelyTruthful : v.likelyDeceitful };
}