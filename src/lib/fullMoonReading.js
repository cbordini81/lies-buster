// Composes the per-full-moon interpretation narrative locally — no LLM call,
// no integration-credit cost. Weaves together the sign essence, the house
// placement (Moon transit at full strength), and the aspects to natal
// planets and angles, using the same libraries the FullMoonTransit cards
// already render (fullMoonSignMeanings, fullMoonHouses, fullMoonAspects).

import { fullMoonSignMeaning } from "@/lib/fullMoonSignMeanings";
import { fullMoonHouseMeaning } from "@/lib/fullMoonHouses";
import { describeFullMoonAspect } from "@/lib/fullMoonAspects";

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
    ? (l === "it" ? ` — la casa con ${cusp} sul cuspide` : l === "es" ? ` — la casa con ${cusp} en el cúspide` : ` — the house with ${cusp} on its cusp`)
    : "";

  const lines = [];

  // 1. THE SIGN
  if (signMeaning) {
    lines.push(
      l === "it"
        ? `Questo plenilunio in ${sign} ${signMeaning.toLowerCase()}`
        : l === "es"
          ? `Este plenilunio en ${sign} ${signMeaning.toLowerCase()}`
          : `This full moon in ${sign} ${signMeaning.toLowerCase()}`
    );
  }

  // 2. THE HOUSE — Moon transit at full strength, opening a chapter
  lines.push(
    l === "it"
      ? `Cade nella tua ${ord} ${houseNoun}${cuspClause}, la casa di ${houseInfo.name}, che governa ${houseInfo.desc}. Un plenilunio qui è un transito di Luna alla massima forza in questo regno — ciò che si stava silenziosamente costruendo durante le settimane di crescita ora diventa visibile e raggiunge un punto di svolta. Pensala come una lanterna accesa in questa stanza della tua vita: ciò che restava in ombra — un sentimento, una decisione, un pattern mezzo evitato — diventa improvvisamente evidente. Il segno che la Luna indossa colora come atterra quella rivelazione, che sia calore, lacrime o quieta risolutezza. Con il Sole opposto attraverso il cielo, il plenilunio regge una tensione tra due arene della tua vita, chiedendo dove debbano incontrarsi. Ciò che è stato seminato al novilunio di un quindici giorni fa ora giunge a maturazione qui — completamento, rilascio, o qualcosa che non puoi più ignorare. Questo è l'inizio di un capitolo in questa casa; il prossimo plenilunio in questo stesso segno, all'incirca sei mesi da ora, lo chiuderà.`
      : l === "es"
        ? `Cae en tu ${ord} ${houseNoun}${cuspClause}, la casa de ${houseInfo.name}, que rige ${houseInfo.desc}. Un plenilunio aquí es un tránsito de Luna a su máxima fuerza en este reino — lo que se construía silenciosamente durante las semanas de crecimiento ahora se vuelve visible y alcanza un punto de inflexión. Piénsalo como una linterna encendida en esta habitación de tu vida: lo que permanecía en sombra — un sentimiento, una decisión, un patrón medio evitado — se vuelve de pronto evidente. El signo que la Luna lleva colorea cómo aterriza esa revelación, sea como calor, lágrimas o serena determinación. Con el Sol opuesto a través del cielo, el plenilunio sostiene una tensión entre dos arenas de tu vida, preguntando dónde deben encontrarse. Lo que se sembró en la luna nueva de hace una quincena ahora llega a su cosecha aquí — culminación, liberación o algo que ya no puedes seguir evitando. Este es el inicio de un capítulo en esta casa; el próximo plenilunio en este mismo signo, aproximadamente seis meses desde ahora, lo cerrará.`
        : `It falls in your ${ord} ${houseNoun}${cuspClause}, the house of ${houseInfo.name}, which governs ${houseInfo.desc}. A full moon here is a Moon transit turned to full strength in this realm — what was quietly building under the waxing weeks now becomes visible and reaches a turning point. Think of it as a lantern lit in this room of your life: whatever was kept in shadow — a feeling, a decision, a pattern half-avoided — is suddenly plain to see. The sign the Moon wears colours how that revelation lands, whether as heat, tears, or quiet resolve. With the Sun opposite across the sky, the full moon holds a tension between two arenas of your life, asking where they must meet. What was seeded at the new moon a fortnight ago now comes to harvest here — completion, release, or something you can no longer look away from. This is the opening of a chapter in this house; the next full moon in this same sign, roughly six months from now, will close it.`
  );

  // 3. THE ASPECTS — weave the top aspects using the same library as the cards
  const aspects = fm.aspects || [];
  if (aspects.length > 0) {
    const top = aspects.slice(0, 4);
    if (l === "it") {
      lines.push(
        `In piena piena, la luce lunare forma ${top.length === 1 ? "un aspetto" : "aspetti"} ai tuoi punti natali: ` +
        top.map((a) => describeFullMoonAspect(a.aspect, a.planet, "it")).join(" ") +
        ` Osserva ciò che emerge mentre questo capitolo si avvia verso il plenilunio che lo chiuderà.`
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
        ? `Non ci sono aspetti maggiori entro orbite strette questo plenilunio — il capitolo si apre in modo più sommesso, e chiede di essere osservato piuttosto che agito.`
        : l === "es"
          ? `No hay aspectos mayores dentro de orbe estrecho este plenilunio — el capítulo se abre de forma más silenciosa, pidiendo ser observado en lugar de actuado.`
          : `There are no major aspects within tight orb this full moon — the chapter opens more quietly, asking to be observed rather than acted upon.`
    );
  }

  return lines.filter(Boolean).join("\n\n");
}