// Soul (Draconic) reading composer — builds the per-planet natal→draconic
// interpretations and the ascendant interpretation locally, from the
// pre-written sign and body essence libraries, with no LLM call. Produces
// the same shapes the frontend expects: an array of { planet, explanation }
// for the comparison, and a string for the ascendant.

import { DRACONIC_BODY } from "@/lib/draconicAspectMeanings";
import { SOUL_SIGN, NATAL_BODY } from "@/lib/soulSignMeanings";
import { DRACONIC_BODY_IT } from "@/lib/soulBodies.it";
import { SOUL_SIGN_IT, NATAL_BODY_IT } from "@/lib/soulSignMeanings.it";
import { SOUL_SIGN_ES, NATAL_BODY_ES } from "@/lib/soulSignMeanings.es";
import { DRACONIC_BODY_ES } from "@/lib/soulBodies.es";
import { planetSubject, zodiacName } from "@/lib/soulI18n";

// A reading is assembled from prewritten essences, so two rules keep it from
// sounding like boilerplate: each essence contributes one sentence, and the
// closing line is drawn from a short set of variants by planet, so no two
// planets in the same chart end the same way.
const CLOSINGS = {
  it: {
    shifted: [
      "La personalità ha imparato un modo di esprimersi; l'anima ne ricorda un altro, e tenere insieme le due voci è il lavoro di questo punto del tema.",
      "Qui la vita ti ha insegnato una cosa e l'essenza ne chiede un'altra: non scegliere tra le due, ma farle parlare insieme.",
      "È il punto in cui l'espressione terrena e il proposito dell'anima si cercano: riconoscerlo è già metà del lavoro.",
      "Il compito è lasciare che la personalità serva l'anima, invece di coprirla.",
    ],
    same: [
      "Non c'è nulla da riconciliare: qui personalità e anima dicono già la stessa cosa.",
      "Qui non c'è distanza da colmare: l'espressione terrena e l'intento dell'anima sono già in armonia.",
    ],
  },
  es: {
    shifted: [
      "La personalidad aprendió una manera de expresarlo; el alma recuerda otra, y sostener las dos voces es el trabajo de este punto de la carta.",
      "Aquí la vida te enseñó una cosa y la esencia pide otra: no elegir entre las dos, sino hacerlas hablar juntas.",
      "Es el punto donde la expresión terrenal y el propósito del alma se buscan: reconocerlo ya es la mitad del trabajo.",
      "La tarea es dejar que la personalidad sirva al alma en lugar de cubrirla.",
    ],
    same: [
      "Aquí no hay nada que reconciliar: personalidad y alma ya dicen lo mismo.",
      "No hay distancia que salvar aquí: la expresión terrenal y el propósito del alma ya están en armonía.",
    ],
  },
  en: {
    shifted: [
      "The personality learned one way of expressing this; the soul remembers another, and holding both voices together is the work of this point in the chart.",
      "Here this life taught you one thing and the essence asks for another: not to choose between them, but to let them speak together.",
      "This is where your worldly expression and the soul's intent reach for each other; seeing it clearly is already half the work.",
      "The task is to let the personality serve the soul rather than cover it.",
    ],
    same: [
      "There is nothing to reconcile here: personality and soul already say the same thing.",
      "No gap to close here: the worldly expression and the soul's intent are already in harmony.",
    ],
  },
};

const PLANET_ORDER = [
  "Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus",
  "Neptune", "Pluto", "NorthNode", "Vertex", "Ascendant", "Descendant",
  "Midheaven", "IC", "Pallas", "Juno", "Amor", "Destinn", "Valentine",
  "Karma", "Aura",
];

function closingFor(lang, kind, planet) {
  const set = CLOSINGS[lang][kind];
  const index = PLANET_ORDER.indexOf(planet);
  return set[(index < 0 ? 0 : index) % set.length];
}

// The naming sentence of a sign essence: the sign and what it is, without the
// second sentence that only colours it. An essence would otherwise run to four
// sentences inside a list of twelve planets.
function firstSentence(text) {
  const cut = text.indexOf(". ");
  return cut === -1 ? text : text.slice(0, cut + 1);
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
    const pSubj = planetSubject(planet, "it");
    const pStart = pSubj.charAt(0).toUpperCase() + pSubj.slice(1);
    const nsSign = zodiacName(natalSign, "it");
    const dsSign = zodiacName(draconicSign, "it");
    const natalBodyIt = NATAL_BODY_IT[planet] || `l'espressione terrena di ${planet}`;
    const soulBodyIt = DRACONIC_BODY_IT[planet] || `la memoria più profonda dell'anima`;
    const nsIt = SOUL_SIGN_IT[natalSign] || `${nsSign} è un'espressione del cammino dell'anima`;
    const dsIt = SOUL_SIGN_IT[draconicSign] || `${dsSign} è un'altra espressione del cammino dell'anima`;

    if (!shifted) {
      return `${pStart} resta in ${nsSign} in entrambi i temi, e in questa vita esprime ${natalBodyIt}. ${firstSentence(nsIt)} ${closingFor("it", "same", planet)}`;
    }
    return `Nel tema natale, ${pSubj} in ${nsSign} esprime ${natalBodyIt}. Nel tema draconico si sposta in ${dsSign}, portando con sé ${soulBodyIt}. ${firstSentence(dsIt)} ${closingFor("it", "shifted", planet)}`;
  }

  if (l === "es") {
    // Spanish is composed from Spanish sources throughout: the body essences,
    // the sign essences and the names all come from the Spanish libraries. The
    // body carries its own article ("el Sol", "la Luna", "Mercurio"), so the
    // sentence opens correctly whichever body it is about.
    const pSubj = planetSubject(planet, "es");
    const pStart = pSubj.charAt(0).toUpperCase() + pSubj.slice(1);
    const nsSign = zodiacName(natalSign, "es");
    const dsSign = zodiacName(draconicSign, "es");
    const natalBodyEs = NATAL_BODY_ES[planet] || `la expresión terrenal de ${planet}`;
    const soulBodyEs = DRACONIC_BODY_ES[planet] || `la memoria más profunda del alma`;
    const nsEs = SOUL_SIGN_ES[natalSign] || `${nsSign} es una expresión del camino del alma`;
    const dsEs = SOUL_SIGN_ES[draconicSign] || `${dsSign} es otra expresión del camino del alma`;

    if (!shifted) {
      return `${pStart} permanece en ${nsSign} en las dos cartas, y en esta vida expresa ${natalBodyEs}. ${firstSentence(nsEs)} ${closingFor("es", "same", planet)}`;
    }
    return `En la carta natal, ${pSubj} en ${nsSign} expresa ${natalBodyEs}. En la carta dracónica se desplaza a ${dsSign} y lleva consigo ${soulBodyEs}. ${firstSentence(dsEs)} ${closingFor("es", "shifted", planet)}`;
  }

  // English is composed from English sources throughout: the body essences and
  // the sign essences are full sentences of their own, so they are placed as
  // sentences rather than spliced into a clause — which is what turned this
  // reading into word salad before.
  if (!shifted) {
    return `${natalBody} It sits in ${natalSign} in both charts, so personality and soul already speak the same language. ${firstSentence(ns)} ${closingFor("en", "same", planet)}`;
  }
  return `${natalBody} In the draconic chart it moves to ${draconicSign}, carrying ${soulBody}. ${firstSentence(ds)} ${closingFor("en", "shifted", planet)}`;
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
    return `L'Ascendente natale in ${nsSign} è la maschera che indossi in questa vita. ${firstSentence(nsIt)} L'Ascendente draconico, però, cade in ${dsSign} e racconta l'identità originaria dell'anima — quella che portavi quando il Nodo Nord era ancorato a 0° Ariete. ${firstSentence(dsIt)} Il passaggio da ${nsSign} a ${dsSign} è l'invito karmico: la personalità proietta una prima impressione, mentre l'essenza più profonda chiede di essere onorata sotto di essa. Il lavoro è lasciare che la maschera serva l'anima invece di sostituirla, e incontrare il mondo dall'identità più profonda quando la maschera ha fatto il suo lavoro.`;
  }

  if (l === "es") {
    const nsSign = zodiacName(natalAsc.sign, "es");
    const dsSign = zodiacName(dracAsc.sign, "es");
    const nsEs = SOUL_SIGN_ES[natalAsc.sign] || "";
    const dsEs = SOUL_SIGN_ES[dracAsc.sign] || "";
    return `El Ascendente natal en ${nsSign} es la máscara que llevas en esta vida. ${firstSentence(nsEs)} El Ascendente dracónico, en cambio, cae en ${dsSign} y cuenta la identidad original del alma — la que llevabas cuando el Nodo Norte estaba anclado a 0° Aries. ${firstSentence(dsEs)} El paso de ${nsSign} a ${dsSign} es la invitación kármica: la personalidad proyecta una primera impresión, mientras la esencia más profunda pide ser honrada por debajo de ella. El trabajo es dejar que la máscara sirva al alma en lugar de sustituirla, y encontrarte con el mundo desde la identidad más honda cuando la máscara haya hecho su trabajo.`;
  }

  return `Your natal Ascendant in ${natalAsc.sign} is the personality's rising mask in this lifetime. ${firstSentence(ns)} Your draconic Ascendant, however, falls in ${dracAsc.sign} and tells the soul's original identity — the one you carried when the North Node was anchored at 0° Aries. ${firstSentence(ds)} The shift from ${natalAsc.sign} to ${dracAsc.sign} is the karmic invitation: the personality projects one first impression, while the soul's deeper rising essence asks to be honored beneath it. The work is to let the mask serve the soul rather than replace it, and to meet the world from the deeper identity once the mask has done its work.`;
}