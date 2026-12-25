// Composes a warm, mystical Twin Flames reading from pre-written interpretation
// libraries — no LLM call. Weaves the most significant karmic or composite
// aspects into a flowing narrative passage, addressing the seeker by name.

import { bodyLabel, planetEssence } from "@/lib/karmicAspects";
import { interpretKarmicAspect } from "@/lib/karmicAspects";
import { interpretCompositeAspect } from "@/lib/compositeAspects";
import { signName } from "@/lib/astroLabels";

// Said in the reader's own language, and without a possessive before the body:
// Italian and Spanish inflect "il suo / la sua" by gender, so "il suo Luna" is
// what a straight translation produces. Naming the body on its own avoids it.
const ASPECT_QUALITY = {
  en: {
    conjunction: "fuses with",
    opposition: "faces across the wheel",
    trine: "flows in harmony with",
    square: "meets in the forge of friction with",
    sextile: "reaches toward",
  },
  it: {
    conjunction: "si fonde con",
    opposition: "sta di fronte a",
    trine: "scorre in armonia con",
    square: "si scontra nella fucina dell'attrito con",
    sextile: "si tende verso",
  },
  es: {
    conjunction: "se funde con",
    opposition: "se enfrenta a",
    trine: "fluye en armonía con",
    square: "se encuentra en la fragua de la fricción con",
    sextile: "se extiende hacia",
  },
};

const qualityFor = (lang, aspect) =>
  (ASPECT_QUALITY[lang] || ASPECT_QUALITY.en)[aspect] || ASPECT_QUALITY.en[aspect];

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

  const seeker = youName || (l === "it" ? "il cercatore" : l === "es" ? "el buscador" : "the seeker");
  const other = themName || (l === "it" ? "l'altro" : l === "es" ? "el otro" : "the other");

  const youSun = you?.planets?.Sun;
  const themSun = them?.planets?.Sun;
  const youMoon = you?.planets?.Moon;
  const themMoon = them?.planets?.Moon;
  const youRising = you?.risingSign;
  const themRising = them?.risingSign;

  const lines = [];

  const skies = l === "it" ? "i cieli" : l === "es" ? "los cielos" : "the heavens";
  const youSunSign = signName(youSun?.sign, l) || skies;
  const themSunSign = signName(themSun?.sign, l) || skies;

  lines.push(
    l === "it"
      ? `${seeker}, due fiamme si incontrano attraverso la ruota del tempo, e le stelle ricordano ciò che la mente ha dimenticato. ` +
        `Il tuo Sole in ${youSunSign} e il Sole di ${other} in ${themSunSign} ` +
        `sono le prime luci che i vecchi astrologi leggevano — l'essenza che ogni anima ha scelto di indossare in questa vita. ` +
        (youMoon && themMoon
          ? `Sotto quelle luci, la tua Luna in ${signName(youMoon.sign, l)} e la sua Luna in ${signName(themMoon.sign, l)} portano la memoria emotiva di ogni riva su cui le vostre anime si sono già fermate.`
          : "")
      : l === "es"
        ? `${seeker}, dos llamas se encuentran a través de la rueda del tiempo, y las estrellas recuerdan lo que la mente ha olvidado. ` +
          `Tu Sol en ${youSunSign} y el Sol de ${other} en ${themSunSign} ` +
          `son las primeras luces que los viejos astrólogos leían — la esencia que cada alma eligió vestir en esta vida. ` +
          (youMoon && themMoon
            ? `Bajo esas luces, tu Luna en ${signName(youMoon.sign, l)} y su Luna en ${signName(themMoon.sign, l)} llevan la memoria emocional de cada orilla que vuestras almas han bañado antes.`
            : "")
        : `${seeker}, two flames meet across the wheel of time, and the stars remember what the mind has forgotten. ` +
          `Your Sun in ${youSunSign} and ${other}'s Sun in ${themSunSign} ` +
          `are the first lights the old astrologers read — the essence each soul chose to wear in this life. ` +
          (youMoon && themMoon
            ? `Beneath those lights, your Moon in ${signName(youMoon.sign, l)} and their Moon in ${signName(themMoon.sign, l)} carry the emotional memory of every shore your souls have washed against before.`
            : "")
  );

  if (top.length > 0) {
    lines.push(l === "it"
      ? "I fili del fato tra voi sono tessuti di questi incontri:"
      : l === "es"
        ? "Los hilos del destino entre vosotros se tejen de estos encuentros:"
        : "The threads of fate between you are woven from these encounters:");
    const essences = planetEssence(l);
    for (const a of top) {
      const interpreted = interpretKarmicAspect(a, lang);
      if (interpreted) {
        const short = shorten(interpreted.text, 2);
        lines.push(short);
      } else {
        const aEss = essences[a.planetA] || bodyLabel(a.planetA, l);
        const bEss = essences[a.planetB] || bodyLabel(a.planetB, l);
        const q = qualityFor(l, a.aspect);
        lines.push(
          l === "it"
            ? `Il tuo ${bodyLabel(a.planetA, l)} — ${aEss} — ${q} ${bodyLabel(a.planetB, l)} — ${bEss}. ` +
              `Questo è un filo che l'anima riconosce, una conversazione ripresa da un giro precedente della ruota.`
            : l === "es"
              ? `Tu ${bodyLabel(a.planetA, l)} — ${aEss} — ${q} ${bodyLabel(a.planetB, l)} — ${bEss}. ` +
                `Este es un hilo que el alma reconoce, una conversación recogida de un giro anterior de la rueda.`
              : `Your ${bodyLabel(a.planetA, l)} — ${aEss} — ${q} ${bodyLabel(a.planetB, l)} — ${bEss}. ` +
                `This is a thread the soul recognises, a conversation picked up from a previous turn of the wheel.`
        );
      }
    }
  }

  lines.push(
    l === "it"
      ? `Il contratto d'anima tra voi è stato scritto prima di questa vita, ${seeker}, e si vive, non solo si crede. ` +
        `Percorrilo con gentilezza, resta onesto, e lascia che il legame insegni ciò che è venuto a insegnare — perché l'anima non è venuta qui a riposare, ma a evolvere.`
      : l === "es"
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

  const skies = l === "it" ? "i cieli" : l === "es" ? "los cielos" : "the heavens";

  lines.push(
    l === "it"
      ? `Da due carte nasce una terza entità — la relazione stessa, con la sua anima, il suo scopo, il suo destino da percorrere. ` +
        `Il Sole composito in ${signName(cSun?.sign, l) || skies} è l'identità nucleare di questo legame — ciò che voi due diventate insieme. ` +
        `La Luna composita in ${signName(cMoon?.sign, l) || skies} è la sua atmosfera emotiva, il sentimento che riempie la casa che costruite insieme.`
      : l === "es"
        ? `De dos cartas nace una tercera entidad — la relación misma, con su propia alma, su propio propósito, su propio destino que recorrer. ` +
          `El Sol compuesto en ${signName(cSun?.sign, l) || skies} es la identidad nuclear de este vínculo — quienes los dos se vuelven juntos. ` +
          `La Luna compuesta en ${signName(cMoon?.sign, l) || skies} es su atmósfera emocional, el sentimiento que llena el hogar que construís juntos.`
        : `From two charts a third entity is born — the relationship itself, with its own soul, its own purpose, its own destiny to walk. ` +
          `The composite Sun in ${signName(cSun?.sign, l) || skies} is the core identity of this bond — who the two of you become together. ` +
          `The composite Moon in ${signName(cMoon?.sign, l) || skies} is its emotional atmosphere, the feeling that fills the home you build together.`
  );

  if (cVenus) {
    lines.push(
      l === "it"
        ? `Venere composita in ${signName(cVenus.sign, l)} dà forma all'amore che il legame era scritto per incarnare — la bellezza, l'affetto, il modo in cui voi due date e ricevete.`
        : l === "es"
          ? `Venus compuesto en ${signName(cVenus.sign, l)} da forma al amor que el vínculo fue escrito para encarnar — la belleza, el afecto, la forma en que los dos dais y recibís.`
          : `Composite Venus in ${signName(cVenus.sign, l)} shapes the love the bond was written to embody — the beauty, the affection, the way the two of you give and receive.`
    );
  }
  if (cAsc) {
    lines.push(
      l === "it"
        ? `L'Ascendente composito in ${signName(cAsc.sign, l)} è il volto che la relazione mostra al mondo — come gli altri vi vedono insieme, la prima impressione che il legame lascia.`
        : l === "es"
          ? `El Ascendente compuesto en ${signName(cAsc.sign, l)} es el rostro que la relación muestra al mundo — cómo los demás ven a los dos juntos, la primera impresión que el vínculo deja.`
          : `The composite Ascendant in ${signName(cAsc.sign, l)} is the face the relationship shows the world — how others see the two of you together, the first impression the bond leaves.`
    );
  }

  if (top.length > 0) {
    lines.push(l === "it"
      ? "Dentro la coppia stessa, questi incontri danno forma al suo divenire:"
      : l === "es"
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
    l === "it"
      ? `Questo è il destino di voi due come coppia — non una previsione ma un ritratto di ciò che il legame sta diventando, ` +
        `tessuto dai punti medi di due anime che hanno scelto la stessa strada. Custoditelo bene, perché la terza entità è viva, ` +
        `e cresce verso ciò che voi due le date da nutrire.`
      : l === "es"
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