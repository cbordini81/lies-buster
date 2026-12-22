// Composes the per-full-moon interpretation narrative locally — no LLM call,
// no integration-credit cost. Weaves together the sign essence, the house
// placement (Moon transit at full strength), and the aspects to natal
// planets and angles, using the same libraries the FullMoonTransit cards
// already render (fullMoonSignMeanings, fullMoonHouses, fullMoonAspects).

import { fullMoonSignMeaning } from "@/lib/fullMoonSignMeanings";
import { fullMoonHouseMeaning } from "@/lib/fullMoonHouses";
import { describeFullMoonAspect } from "@/lib/fullMoonAspects";
import { signName } from "@/lib/astroLabels";

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const ordinal_it = (n) => {
  const words = ["prima", "seconda", "terza", "quarta", "quinta", "sesta", "settima", "ottava", "nona", "decima", "undicesima", "dodicesima"];
  return words[n - 1] || `${n}ª`;
};

const ordinal_es = (n) => {
  const words = ["primera", "segunda", "tercera", "cuarta", "quinta", "sexta", "séptima", "octava", "novena", "décima", "undécima", "duodécima"];
  return words[n - 1] || `${n}ª`;
};

const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const cuspSignOf = (houses, houseNum) => {
  const lon = houses?.[houseNum];
  if (lon == null) return null;
  return ZODIAC_SIGNS[Math.floor(lon / 30) % 12];
};

// Each sign meaning opens with its own lead ("A full moon in Aries …",
// "Una Luna piena in Ariete …"). That lead is dropped here so the sentence
// isn't said twice, and the sign itself is printed in the reader's language.
const SIGN_LEAD = /^(?:Una Luna piena in|A full moon in|Una Luna llena en)\s+\S+\s+/;
const afterSignLead = (meaning) => meaning.replace(SIGN_LEAD, "");

// Compose the interpretation for a single full moon object (as returned by
// the backend): { moonSign, moonDegree, house, houses, aspects, dateLabel }.
export function composeFullMoonInterpretation(fm, lang) {
  if (!fm) return "";
  const l = lang === "it" ? "it" : lang === "es" ? "es" : "en";

  const sign = fm.moonSign;
  const house = fm.house;
  const houseInfo = fullMoonHouseMeaning(house, l);
  const cusp = cuspSignOf(fm.houses, house);
  const signMeaning = fullMoonSignMeaning(sign, l);

  const ord = l === "it" ? ordinal_it(house) : l === "es" ? ordinal_es(house) : ordinal(house);
  const houseNoun = l === "it" || l === "es" ? "casa" : "house";
  const cuspClause = cusp
    ? (l === "it" ? ` — la casa con ${signName(cusp, "it")} sulla cuspide` : l === "es" ? ` — la casa con ${signName(cusp, "es")} en la cúspide` : ` — the house with ${signName(cusp, "en")} on its cusp`)
    : "";

  const lines = [];

  // 1. THE SIGN
  if (signMeaning) {
    lines.push(
      l === "it"
        ? `Questo plenilunio in ${signName(sign, "it")} ${afterSignLead(signMeaning)}`
        : l === "es"
          ? `Este plenilunio en ${signName(sign, "es")} ${afterSignLead(signMeaning)}`
          : `This full moon in ${signName(sign, "en")} ${afterSignLead(signMeaning)}`
    );
  }

  // 2. THE HOUSE — named, then read in full: the arena it governs, the
  // house's own full-moon meaning, and the practical harvest with its
  // examples. The house placement is the heart of the reading, so it is
  // written out here in full rather than summarised.
  const chapterClose = l === "it"
    ? `Questo plenilunio porta a compimento ciò che fu seminato alla luna nuova in questa stessa casa circa sei mesi fa; il prossimo plenilunio in questo stesso segno, tra circa un anno, riaprirà il capitolo, mentre tra circa sei mesi il plenilunio nel segno opposto illuminerà la casa opposta e chiuderà questo asse.`
    : l === "es"
      ? `Este plenilunio culmina lo que se sembró en la luna nueva en esta misma casa hace unos seis meses; el próximo plenilunio en este mismo signo, dentro de aproximadamente un año, reabrirá el capítulo, mientras que dentro de unos seis meses el plenilunio en el signo opuesto iluminará la casa opuesta y cerrará este eje.`
      : `This full moon culminates what was seeded at the new moon in this same house roughly six months ago; the next full moon in this same sign, about a year from now, will reopen the chapter, while in roughly six months the full moon in the opposite sign will light the opposite house and close this axis.`;
  lines.push(
    l === "it"
      ? `Cade nella tua ${ord} ${houseNoun}${cuspClause}: ${houseInfo.name}, la casa che governa ${houseInfo.desc}. ${houseInfo.essence} ${houseInfo.fullMoon} ${chapterClose}`
      : l === "es"
        ? `Cae en tu ${ord} ${houseNoun}${cuspClause}, la casa de ${houseInfo.name}, que rige ${houseInfo.desc}. ${houseInfo.essence} ${houseInfo.fullMoon} ${chapterClose}`
        : `It falls in your ${ord} ${houseNoun}${cuspClause}, the house of ${houseInfo.name}, which governs ${houseInfo.desc}. ${houseInfo.essence} ${houseInfo.fullMoon} ${chapterClose}`
  );

  // 3. THE ASPECTS — weave the top aspects using the same library as the cards
  const aspects = fm.aspects || [];
  if (aspects.length > 0) {
    const top = aspects.slice(0, 4);
    if (l === "it") {
      lines.push(
        `Nel pieno del plenilunio, la luce lunare forma ${top.length === 1 ? "un aspetto" : "aspetti"} con i tuoi punti natali: ` +
        top.map((a) => describeFullMoonAspect(a.aspect, a.planet, "it")).join(" ") +
        ` Osserva ciò che emerge mentre questo capitolo si svolge verso il plenilunio che lo chiuderà.`
      );
    } else if (l === "es") {
      lines.push(
        `En plenitud, la luz lunar forma ${top.length === 1 ? "un aspecto" : "aspectos"} a tus puntos natales: ` +
        top.map((a) => describeFullMoonAspect(a.aspect, a.planet, "es")).join(" ") +
        ` Observa lo que surge mientras este capítulo se desenvuelve hacia el plenilunio que lo cerrará.`
      );
    } else {
      lines.push(
        `At full flood, the lunar light forms ${top.length === 1 ? "an aspect" : "aspects"} to your natal points: ` +
        top.map((a) => describeFullMoonAspect(a.aspect, a.planet, "en")).join(" ") +
        ` Watch for what surfaces as this chapter unfolds toward the full moon that will close it.`
      );
    }
  } else {
    lines.push(
      l === "it"
        ? `Nessun aspetto maggiore entro un orbe stretto accompagna questo plenilunio — il capitolo si apre in modo più sommesso, e chiede di essere osservato più che agito.`
        : l === "es"
          ? `No hay aspectos mayores dentro de orbe estrecho este plenilunio — el capítulo se abre de forma más silenciosa, pidiendo ser observado en lugar de actuado.`
          : `There are no major aspects within tight orb this full moon — the chapter opens more quietly, asking to be observed rather than acted upon.`
    );
  }

  return lines.filter(Boolean).join("\n\n");
}