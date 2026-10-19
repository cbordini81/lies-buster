// Composes a warm, mystical Twin Flames reading from pre-written interpretation
// libraries — no LLM call. Weaves the most significant karmic or composite
// aspects into a flowing narrative passage, addressing the seeker by name.

import { PLANET_ESSENCE, showName } from "@/lib/karmicAspects";
import { interpretKarmicAspect } from "@/lib/karmicAspects";
import { interpretCompositeAspect } from "@/lib/compositeAspects";

const ASPECT_QUALITY = {
  conjunction: "fuses with",
  opposition: "faces across the wheel",
  trine: "flows in harmony with",
  square: "meets in the forge of friction with",
  sextile: "reaches toward",
};

const KARMIC_PRIORITY = new Set([
  "Valentino", "Karma", "Destiny", "Vesta", "Juno", "Vertex",
  "NorthNode", "SouthNode", "Saturn", "Pluto", "Venus",
  "Ascendant", "Amor", "Psyche", "Nessus", "Destinn",
]);

const MAJOR_PLANETS = ["Sun", "Moon", "Venus", "Mars", "Saturn", "NorthNode", "Vertex"];

function selectTopAspects(aspects, max) {
  if (!aspects || !aspects.length) return [];
  const valid = aspects.filter((a) =>
    ["conjunction", "opposition", "trine", "square", "sextile"].includes(a.aspect)
  );
  return [...valid]
    .sort((a, b) => {
      const pa = KARMIC_PRIORITY.has(a.planetA) || KARMIC_PRIORITY.has(a.planetB) ? 1 : 0;
      const pb = KARMIC_PRIORITY.has(b.planetA) || KARMIC_PRIORITY.has(b.planetB) ? 1 : 0;
      if (pa !== pb) return pb - pa;
      const ma = MAJOR_PLANETS.includes(a.planetA) || MAJOR_PLANETS.includes(a.planetB) ? 1 : 0;
      const mb = MAJOR_PLANETS.includes(b.planetA) || MAJOR_PLANETS.includes(b.planetB) ? 1 : 0;
      if (ma !== mb) return mb - ma;
      return a.orb - b.orb;
    })
    .slice(0, max);
}

// Extract the first 1-2 sentences of a detailed interpretation to keep the
// narrative flowing and concise.
function shorten(text, maxSentences = 2) {
  if (!text) return "";
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  return sentences.slice(0, maxSentences).join(" ").trim();
}

function composeKarmic(chartData, lang, youName, themName) {
  const { you, them, karmicAspects } = chartData;
  const l = lang;
  const top = selectTopAspects(karmicAspects, 5);

  const seeker = youName || (l === "es" ? "el buscador" : "the seeker");
  const other = themName || (l === "es" ? "el otro" : "the other");

  const youSun = you?.planets?.Sun;
  const themSun = them?.planets?.Sun;
  const youMoon = you?.planets?.Moon;
  const themMoon = them?.planets?.Moon;
  const youRising = you?.risingSign;
  const themRising = them?.risingSign;

  const lines = [];

  lines.push(
    l === "es"
      ? `${seeker}, dos llamas se encuentran a través de la rueda del tiempo, y las estrellas recuerdan lo que la mente ha olvidado. ` +
        `Tu Sol en ${youSun?.sign || "los cielos"} y el Sol de ${other} en ${themSun?.sign || "los cielos"} ` +
        `son las primeras luces que los viejos astrólogos leían — la esencia que cada alma eligió vestir en esta vida. ` +
        (youMoon && themMoon
          ? `Bajo esas luces, tu Luna en ${youMoon.sign} y su Luna en ${themMoon.sign} llevan la memoria emocional de cada orilla que vuestras almas han bañado antes.`
          : "")
      : `${seeker}, two flames meet across the wheel of time, and the stars remember what the mind has forgotten. ` +
        `Your Sun in ${youSun?.sign || "the heavens"} and ${other}'s Sun in ${themSun?.sign || "the heavens"} ` +
        `are the first lights the old astrologers read — the essence each soul chose to wear in this life. ` +
        (youMoon && themMoon
          ? `Beneath those lights, your Moon in ${youMoon.sign} and their Moon in ${themMoon.sign} carry the emotional memory of every shore your souls have washed against before.`
          : "")
  );

  if (top.length > 0) {
    lines.push(l === "es"
      ? "Los hilos del destino entre vosotros se tejen de estos encuentros:"
      : "The threads of fate between you are woven from these encounters:");
    for (const a of top) {
      const interpreted = interpretKarmicAspect(a, lang);
      if (interpreted) {
        const short = shorten(interpreted.text, 2);
        lines.push(short);
      } else {
        const aEss = PLANET_ESSENCE[a.planetA] || a.planetA;
        const bEss = PLANET_ESSENCE[a.planetB] || a.planetB;
        lines.push(
          l === "es"
            ? `Tu ${showName(a.planetA)} — ${aEss} — ${ASPECT_QUALITY[a.aspect]} su ${showName(a.planetB)} — ${bEss}. ` +
              `Este es un hilo que el alma reconoce, una conversación recogida de un giro anterior de la rueda.`
            : `Your ${showName(a.planetA)} — ${aEss} — ${ASPECT_QUALITY[a.aspect]} their ${showName(a.planetB)} — ${bEss}. ` +
              `This is a thread the soul recognises, a conversation picked up from a previous turn of the wheel.`
        );
      }
    }
  }

  lines.push(
    l === "es"
      ? `El contrato de alma entre vosotros fue escrito antes de esta vida, ${seeker}, y se vive, no simplemente se cree. ` +
        `Recórrelo con gentileza, sé honesto, y deja que el vínculo enseñe lo que vino a enseñar — porque el alma no vino aquí a descansar, sino a evolucionar.`
      : `The soul contract between you was written before this life, ${seeker}, and it is lived, not merely believed. ` +
        `Walk it gently, stay honest, and let the bond teach what it came to teach — for the soul did not come here to rest, but to evolve.`
  );

  return lines.filter(Boolean).join("\n\n");
}

function composeComposite(chartData, lang) {
  const { composite } = chartData;
  if (!composite) return "";

  const l = lang;
  const top = selectTopAspects(composite.aspects, 5);

  const cSun = composite.planets?.Sun;
  const cMoon = composite.planets?.Moon;
  const cVenus = composite.planets?.Venus;
  const cAsc = composite.angles?.Ascendant;

  const lines = [];

  lines.push(
    l === "es"
      ? `De dos cartas nace una tercera entidad — la relación misma, con su propia alma, su propio propósito, su propio destino que recorrer. ` +
        `El Sol compuesto en ${cSun?.sign || "los cielos"} es la identidad nuclear de este vínculo — quienes los dos se vuelven juntos. ` +
        `La Luna compuesta en ${cMoon?.sign || "los cielos"} es su atmósfera emocional, el sentimiento que llena el hogar que construís juntos.`
      : `From two charts a third entity is born — the relationship itself, with its own soul, its own purpose, its own destiny to walk. ` +
        `The composite Sun in ${cSun?.sign || "the heavens"} is the core identity of this bond — who the two of you become together. ` +
        `The composite Moon in ${cMoon?.sign || "the heavens"} is its emotional atmosphere, the feeling that fills the home you build together.`
  );

  if (cVenus) {
    lines.push(
      l === "es"
        ? `Venus compuesto en ${cVenus.sign} da forma al amor que el vínculo fue escrito para encarnar — la belleza, el afecto, la forma en que los dos dais y recibís.`
        : `Composite Venus in ${cVenus.sign} shapes the love the bond was written to embody — the beauty, the affection, the way the two of you give and receive.`
    );
  }
  if (cAsc) {
    lines.push(
      l === "es"
        ? `El Ascendente compuesto en ${cAsc.sign} es el rostro que la relación muestra al mundo — cómo los demás ven a los dos juntos, la primera impresión que el vínculo deja.`
        : `The composite Ascendant in ${cAsc.sign} is the face the relationship shows the world — how others see the two of you together, the first impression the bond leaves.`
    );
  }

  if (top.length > 0) {
    lines.push(l === "es"
      ? "Dentro de la pareja misma, estos encuentros dan forma a su devenir:"
      : "Within the partnership itself, these encounters shape its becoming:");
    for (const a of top) {
      const interpreted = interpretCompositeAspect(a, lang);
      if (interpreted) {
        lines.push(shorten(interpreted.text, 2));
      }
    }
  }

  lines.push(
    l === "es"
      ? `Este es el destino de los dos como pareja — no una predicción sino un retrato de lo que el vínculo está deveniendo, ` +
        `tejido de los puntos medios de dos almas que eligieron recorrer el mismo camino. Cuídenlo bien, porque la tercera entidad está viva, ` +
        `y crece hacia lo que los dos le den de comer.`
      : `This is the destiny of the two of you as a couple — not a prediction but a portrait of what the bond is becoming, ` +
        `woven from the midpoints of two souls who chose to walk the same road. Tend it well, for the third entity is alive, ` +
        `and it grows toward whatever the two of you feed it.`
  );

  return lines.filter(Boolean).join("\n\n");
}

export function composeTwinFlamesReading(chartData, readingMode, lang, youName, themName) {
  if (!chartData) return "";
  try {
    if (readingMode === "composite" && chartData.composite) {
      return composeComposite(chartData, lang);
    }
    return composeKarmic(chartData, lang, youName, themName);
  } catch {
    return "";
  }
}