// Soul (Draconic) reading composer — builds the per-planet natal→draconic
// interpretations and the ascendant interpretation locally, from the
// pre-written sign and body essence libraries, with no LLM call. Produces
// the same shapes the frontend expects: an array of { planet, explanation }
// for the comparison, and a string for the ascendant.

import { DRACONIC_BODY } from "@/lib/draconicAspectMeanings";
import { SOUL_SIGN, NATAL_BODY } from "@/lib/soulSignMeanings";

// Lowercase the first letter of a sentence fragment so it reads naturally
// after a lead-in clause. Leaves the rest of the text intact.
function lc(s) {
  if (!s) return s;
  return s.charAt(0).toLowerCase() + s.slice(1);
}

// Compose a single per-planet interpretation: what the natal planet in its
// sign expresses at the personality level, what the draconic planet in its
// sign expresses at the soul level, and the karmic meaning of the shift.
function composePlanet(row, lang) {
  const l = lang === "it" ? "it" : "en"; // IT/ES fall back to English for now
  const { planet, natalSign, draconicSign, shifted } = row;

  const natalBody = NATAL_BODY[planet] || `${planet} is part of your earthly expression`;
  const soulBody = DRACONIC_BODY[planet] || `the soul's deeper expression of ${planet}`;
  const ns = SOUL_SIGN[natalSign] || `${natalSign} is one expression of the soul's journey`;
  const ds = SOUL_SIGN[draconicSign] || `${draconicSign} is another expression of the soul's journey`;

  if (l === "it") {
    // Italian fallback — kept minimal until a full IT library is written.
    if (!shifted) {
      return `Il tuo ${planet} natale in ${natalSign} e il tuo ${planet} draconico in ${draconicSign} sono nello stesso segno — un raro allineamento in cui personalità e anima parlano già la stessa lingua. ${lc(natalBody)} ${lc(ns)} A livello di anima, ${lc(soulBody)} ${lc(ds)} Poiché i due temi concordano qui, questo è un luogo di integrazione, non di tensione: l'espressione terrena e l'intento più profondo dell'anima sono già in armonia, e il lavoro è semplicemente fidarsi e approfondire quell'allineamento.`;
    }
    return `Il tuo ${planet} natale in ${natalSign} esprime ${lc(natalBody)} attraverso ${lc(ns)} Ma il tuo ${planet} draconico in ${draconicSign} significa che l'anima porta ${lc(soulBody)} attraverso un'altra lente: ${lc(ds)} Il passaggio da ${natalSign} a ${draconicSign} è la lezione karmica qui — la tua personalità ha imparato un'espressione in questa vita, ma l'intento più profondo dell'anima tende verso un'altra, e integrare le due è il lavoro di questa vita per questo pianeta.`;
  }

  if (!shifted) {
    return `Your natal ${planet} in ${natalSign} and your draconic ${planet} in ${draconicSign} sit in the same sign — a rare alignment where personality and soul already speak the same language. ${natalBody} ${ns} At the soul level, ${lc(soulBody)} ${lc(ds)} Because the two charts agree here, this is a place of integration rather than tension: the worldly expression and the soul's deeper intent are already in harmony, and the work is simply to trust and deepen that alignment rather than bridge a gap.`;
  }
  return `Your natal ${planet} in ${natalSign} expresses ${lc(natalBody)} through ${lc(ns)} But your draconic ${planet} in ${draconicSign} means the soul carries ${lc(soulBody)} through a different lens: ${lc(ds)} The shift from ${natalSign} to ${draconicSign} is the karmic lesson here — your personality learned one expression in this life, but the soul's deeper intent pulls toward another, and integrating the two is the work of this lifetime for this planet.`;
}

// Compose the per-planet comparison interpretations array.
export function composeComparisonInterpretations(comparison, lang) {
  if (!comparison || comparison.length === 0) return [];
  return comparison.map((row) => ({
    planet: row.planet,
    explanation: composePlanet(row, lang),
  }));
}

// Compose the ascendant interpretation: the personality's rising mask vs
// the soul's original rising identity, and the karmic invitation in the
// difference.
export function composeAscendantInterpretation(natalAsc, dracAsc, lang) {
  if (!natalAsc || !dracAsc) return "";
  const l = lang === "it" ? "it" : "en";
  const ns = SOUL_SIGN[natalAsc.sign] || "";
  const ds = SOUL_SIGN[dracAsc.sign] || "";

  if (l === "it") {
    return `Il tuo Ascendente natale in ${natalAsc.sign} è la maschera che indossi in questa vita — ${lc(ns)} Ma il tuo Ascendente draconico in ${dracAsc.sign} significa che l'identità originaria dell'anima, con il Nodo Nord ancorato a 0° Ariete, porta un'essenza diversa: ${lc(ds)} Il passaggio da ${natalAsc.sign} a ${dracAsc.sign} è l'invito karmico — la personalità proietta una prima impressione, ma l'essenza ascendente più profonda dell'anima chiede di essere onorata al di sotto di essa. Il lavoro è lasciare che la maschera serva l'anima invece di sostituirla, e incontrare il mondo dall'identità più profonda quando la maschera ha fatto il suo lavoro.`;
  }

  return `Your natal Ascendant in ${natalAsc.sign} is the personality's rising mask in this lifetime — ${lc(ns)} But your draconic Ascendant in ${dracAsc.sign} means the soul's original rising identity, with the North Node anchored at 0° Aries, carries a different essence: ${lc(ds)} The shift from ${natalAsc.sign} to ${dracAsc.sign} is the karmic invitation — the personality projects one first impression, but the soul's deeper rising essence asks to be honored beneath it. The work is to let the mask serve the soul rather than replace it, and to meet the world from the deeper identity when the mask has done its work.`;
}