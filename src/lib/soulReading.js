// Soul (Draconic) reading composer — builds the per-planet natal→draconic
// interpretations and the ascendant interpretation locally, from the
// pre-written sign and body essence libraries, with no LLM call. Produces
// the same shapes the frontend expects: an array of { planet, explanation }
// for the comparison, and a string for the ascendant.

import { DRACONIC_BODY } from "@/lib/draconicAspectMeanings";
import { SOUL_SIGN, NATAL_BODY } from "@/lib/soulSignMeanings";
import { DRACONIC_BODY_IT } from "@/lib/soulBodies.it";
import { SOUL_SIGN_IT, NATAL_BODY_IT } from "@/lib/soulSignMeanings.it";
import { planetName, planetSubject, zodiacName } from "@/lib/soulI18n";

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
  const l = lang === "it" ? "it" : lang === "es" ? "es" : "en";
  const { planet, natalSign, draconicSign, shifted } = row;

  const natalBody = NATAL_BODY[planet] || `${planet} is part of your earthly expression`;
  const soulBody = DRACONIC_BODY[planet] || `the soul's deeper expression of ${planet}`;
  const ns = SOUL_SIGN[natalSign] || `${natalSign} is one expression of the soul's journey`;
  const ds = SOUL_SIGN[draconicSign] || `${draconicSign} is another expression of the soul's journey`;

  if (l === "it") {
    // Italian is composed from Italian sources throughout: the body essences,
    // the sign essences and the names all come from the Italian libraries. The
    // body carries its own article ("il Sole", "la Luna", "Mercurio"), so the
    // sentence opens correctly whichever body it is about.
    const p = planetName(planet, "it");
    const pSubj = planetSubject(planet, "it");
    const pStart = pSubj.charAt(0).toUpperCase() + pSubj.slice(1);
    const nsSign = zodiacName(natalSign, "it");
    const dsSign = zodiacName(draconicSign, "it");
    const natalBodyIt = NATAL_BODY_IT[planet] || `l'espressione terrena di ${p}`;
    const soulBodyIt = DRACONIC_BODY_IT[planet] || `la memoria più profonda di ${p}`;
    const nsIt = SOUL_SIGN_IT[natalSign] || `${nsSign} è un'espressione del cammino dell'anima`;
    const dsIt = SOUL_SIGN_IT[draconicSign] || `${dsSign} è un'altra espressione del cammino dell'anima`;

    if (!shifted) {
      return `${pStart} resta nello stesso segno in entrambi i temi: ${nsSign}, nel natale come nel draconico. Un allineamento raro, in cui personalità e anima parlano già la stessa lingua. ${nsIt} Nel profondo, ${pSubj} porta con sé ${soulBodyIt}. Qui non c'è nulla da riconciliare: l'espressione terrena e l'intento più profondo sono già in armonia, e il lavoro è fidarti e approfondire quell'allineamento.`;
    }
    return `Nel tema natale, ${pSubj} in ${nsSign} esprime ${natalBodyIt}. ${nsIt} Nel tema draconico, però, ${pSubj} si sposta in ${dsSign}: quello che l'essenza porta con sé è ${soulBodyIt}. ${dsIt} Il passaggio da ${nsSign} a ${dsSign} è la lezione karmica di questo punto del tema: la personalità ha imparato un'espressione in questa vita, ma l'anima tende altrove, e tenere insieme le due è il lavoro che ti spetta qui.`;
  }

  if (l === "es") {
    if (!shifted) {
      return `Tu ${planet} natal en ${natalSign} y tu ${planet} dracónico en ${draconicSign} están en el mismo signo — un raro alineamiento en que personalidad y alma ya hablan el mismo idioma. ${lc(natalBody)} ${lc(ns)} A nivel del alma, ${lc(soulBody)} ${lc(ds)} Como los dos temas concuerdan aquí, este es un lugar de integración, no de tensión: la expresión terrenal y el intento más profundo del alma ya están en armonía, y el trabajo es simplemente confiar y profundizar ese alineamiento.`;
    }
    return `Tu ${planet} natal en ${natalSign} expresa ${lc(natalBody)} a través de ${lc(ns)} Pero tu ${planet} dracónico en ${draconicSign} significa que el alma lleva ${lc(soulBody)} a través de otra lente: ${lc(ds)} El paso de ${natalSign} a ${draconicSign} es la lección kármica aquí — tu personalidad aprendió una expresión en esta vida, pero el intento más profundo del alma tira hacia otra, e integrar las dos es el trabajo de esta vida para este planeta.`;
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
  const l = lang === "it" ? "it" : lang === "es" ? "es" : "en";
  const ns = SOUL_SIGN[natalAsc.sign] || "";
  const ds = SOUL_SIGN[dracAsc.sign] || "";

  if (l === "it") {
    const nsSign = zodiacName(natalAsc.sign, "it");
    const dsSign = zodiacName(dracAsc.sign, "it");
    const nsIt = SOUL_SIGN_IT[natalAsc.sign] || "";
    const dsIt = SOUL_SIGN_IT[dracAsc.sign] || "";
    return `L'Ascendente natale in ${nsSign} è la maschera che indossi in questa vita. ${nsIt} L'Ascendente draconico, però, cade in ${dsSign} e racconta l'identità originaria dell'anima — quella che portavi quando il Nodo Nord era ancorato a 0° Ariete. ${dsIt} Il passaggio da ${nsSign} a ${dsSign} è l'invito karmico: la personalità proietta una prima impressione, mentre l'essenza più profonda chiede di essere onorata sotto di essa. Il lavoro è lasciare che la maschera serva l'anima invece di sostituirla, e incontrare il mondo dall'identità più profonda quando la maschera ha fatto il suo lavoro.`;
  }

  if (l === "es") {
    return `Tu Ascendente natal en ${natalAsc.sign} es la máscara que llevas en esta vida — ${lc(ns)} Pero tu Ascendente dracónico en ${dracAsc.sign} significa que la identidad original del alma, con el Nodo Norte anclado a 0° Aries, lleva una esencia distinta: ${lc(ds)} El paso de ${natalAsc.sign} a ${dracAsc.sign} es la invitación kármica — la personalidad proyecta una primera impresión, pero la esencia ascendente más profunda del alma pide ser honrada por debajo de ella. El trabajo es dejar que la máscara sirva al alma en lugar de sustituirla, y encontrar al mundo desde la identidad más profunda cuando la máscara haya hecho su trabajo.`;
  }

  return `Your natal Ascendant in ${natalAsc.sign} is the personality's rising mask in this lifetime — ${lc(ns)} But your draconic Ascendant in ${dracAsc.sign} means the soul's original rising identity, with the North Node anchored at 0° Aries, carries a different essence: ${lc(ds)} The shift from ${natalAsc.sign} to ${dracAsc.sign} is the karmic invitation — the personality projects one first impression, but the soul's deeper rising essence asks to be honored beneath it. The work is to let the mask serve the soul rather than replace it, and to meet the world from the deeper identity when the mask has done its work.`;
}