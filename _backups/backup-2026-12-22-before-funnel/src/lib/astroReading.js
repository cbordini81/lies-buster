// Composes a warm, mystical Astro reading (natal + synastry) from pre-written
// interpretation libraries — no LLM call, no integration-credit cost. Weaves
// the most significant aspects (planets, angles, asteroids, and points) into
// a flowing narrative passage, addressing the seeker by name.
//
// Every aspect explanation is drawn from the SAME libraries the summary
// components use (natalAspectMeanings, synastryInterpretations), so the
// narrative and the breakdown always agree.

import { explainNatalAspect, PLANET_MEANINGS } from "@/lib/natalAspectMeanings";
import { interpretAspect, interpretOverlay } from "@/lib/synastryInterpretations";
import { risingSignMeaning } from "@/lib/risingSignMeanings";
import { signName } from "@/lib/astroLabels";

const ASPECT_QUALITY = {
  conjunction: "fuses with",
  opposition: "faces across the wheel",
  trine: "flows in harmony with",
  square: "meets in the forge of friction with",
  sextile: "reaches toward",
};

const PLANET_ORDER = [
  "Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn",
  "Uranus", "Neptune", "Pluto", "NorthNode", "Lilith", "Vertex",
  "Pallas", "Eros", "Juno", "Industria",
];

const SENSITIVE = new Set(["NorthNode", "Vertex", "SouthNode", "Lilith"]);

function planetRank(name) {
  const idx = PLANET_ORDER.indexOf(name);
  return idx === -1 ? PLANET_ORDER.length : idx;
}

function sortBySignificance(aspects) {
  return [...aspects].sort((a, b) => {
    const rankA = Math.min(planetRank(a.planetA), planetRank(a.planetB));
    const rankB = Math.min(planetRank(b.planetA), planetRank(b.planetB));
    if (rankA !== rankB) return rankA - rankB;
    return a.orb - b.orb;
  });
}

// Extract the first 1-2 sentences of a detailed interpretation to keep the
// narrative flowing and concise.
function shorten(text, maxSentences = 2) {
  if (!text) return "";
  const sentences = text.match(/[^.!?]+[.!?]+/g) || [text];
  return sentences.slice(0, maxSentences).join(" ").trim();
}

function display(n) {
  if (n === "NorthNode") return "North Node";
  if (n === "Lilith") return "Black Moon Lilith";
  return n;
}

// --- Natal ---------------------------------------------------------------

function composeNatal(chartData, lang, youName) {
  const { you, natalAspects, angleAspects } = chartData;
  const l = lang;
  const seeker = youName || you?.name || (l === "es" ? "el buscador" : l === "it" ? "il cercatore" : "the seeker");

  const sun = you?.planets?.Sun;
  const moon = you?.planets?.Moon;
  const rising = you?.risingSign;
  // The sign as Italian prints it, so a chart with no Sun sign falls back to
  // "nel cielo" rather than the ungrammatical "in cieli".
  const sunSignIt = signName(sun?.sign, "it");

  const lines = [];

  // Opening — identity, rising, moon
  lines.push(
    l === "es"
      ? `${seeker}, las estrellas estaban alineadas en un patrón singular el momento en que llegaste, y ese patrón es el mapa de un solo alma. ` +
        `Tu Sol en ${signName(sun?.sign, "es") || "los cielos"} es el núcleo radiante de quien eres — la chispa consciente, la vitalidad, la esencia que viniste a expresar. ` +
        (rising
          ? `Tu Ascendente en ${signName(rising, "es")} es la lente a través de la cual encuentras el mundo — la primera impresión que das y el enfoque que llevas a cada nuevo capítulo. `
          : "") +
        (moon
          ? `Beneath both, tu Luna en ${signName(moon.sign, "es")} lleva tu naturaleza emocional — la marea interior del sentimiento, el instinto, y lo que necesitas para sentirte seguro y nutrido.`
          : "")
      : l === "it"
        ? `${seeker}, le stelle erano allineate in un disegno irripetibile nel momento del tuo arrivo, e quel disegno è la mappa di un'unica anima. ` +
          `Il tuo Sole ${sunSignIt ? `in ${sunSignIt}` : "nel cielo"} è il nucleo radiante di chi sei — la scintilla cosciente, la vitalità, l'essenza che sei qui per esprimere. ` +
          (rising
            ? `Il tuo Ascendente in ${signName(rising, "it")} è la lente attraverso cui incontri il mondo — la prima impressione che dai e l'approccio che porti in ogni nuovo capitolo. `
            : "") +
          (moon
            ? `Sotto entrambi, la tua Luna in ${signName(moon.sign, "it")} custodisce la tua natura emotiva — la marea interiore delle emozioni, l'istinto, e ciò di cui hai bisogno per sentirti al sicuro e nutrito.`
            : "")
        : `${seeker}, the stars were aligned in a singular pattern the moment you arrived, and that pattern is the map of a single soul. ` +
          `Your Sun in ${sun?.sign || "the heavens"} is the radiant core of who you are — the conscious spark, the vitality, the essence you came here to express. ` +
          (rising
            ? `Your Ascendant in ${rising} is the lens through which you meet the world — the first impression you give and the approach you take to every new chapter. `
            : "") +
          (moon
            ? `Beneath both, your Moon in ${moon.sign} carries your emotional nature — the inner tide of feeling, instinct, and what you need to feel safe and nurtured.`
            : "")
  );

  // Rising sign explanation (shortened)
  if (rising) {
    const risingText = risingSignMeaning(rising, lang);
    if (risingText) {
      lines.push(shorten(risingText, 2));
    }
  }

  // Inner aspects — planets, asteroids, and points (same library as the summary)
  const planetAspects = sortBySignificance((natalAspects || []).filter(
    (a) => !SENSITIVE.has(a.planetA) && !SENSITIVE.has(a.planetB)
  )).slice(0, 6);
  const nodeVertex = sortBySignificance((natalAspects || []).filter(
    (a) => SENSITIVE.has(a.planetA) || SENSITIVE.has(a.planetB)
  )).slice(0, 3);

  if (planetAspects.length > 0) {
    lines.push(l === "es"
      ? "Dentro de tu propia carta, estas son las conversaciones que los planetas tienen entre sí:"
      : l === "it"
        ? "Nella tua carta, queste sono le conversazioni che i pianeti intrecciano tra loro:"
        : "Within your own chart, these are the conversations the planets are having with each other:");
    for (const a of planetAspects) {
      const text = explainNatalAspect(a, l);
      lines.push(shorten(text, 2));
    }
  }

  if (nodeVertex.length > 0) {
    lines.push(l === "es"
      ? "Los puntos del destino también tejen tu carta:"
      : l === "it"
        ? "Anche i punti del destino tessono la tua carta:"
        : "The points of destiny weave through your chart as well:");
    for (const a of nodeVertex) {
      const text = explainNatalAspect(a, l);
      lines.push(shorten(text, 2));
    }
  }

  // Aspects to the four angles — the chart's structural cross
  const angles = sortBySignificance(angleAspects || []).slice(0, 5);
  if (angles.length > 0) {
    lines.push(l === "es"
      ? "Los planetas hablan a los cuatro ángulos de tu carta — la cruz estructural sobre la que se construye todo tu cielo:"
      : l === "it"
        ? "I pianeti parlano ai quattro angoli della tua carta — la croce strutturale su cui si costruisce tutto il tuo cielo:"
        : "The planets speak to the four angles of your chart — the structural cross upon which your whole sky is built:");
    for (const a of angles) {
      const text = explainNatalAspect(a, l);
      lines.push(shorten(text, 2));
    }
  }

  // Closing blessing
  lines.push(
    l === "es"
      ? `Este es el retrato que las estrellas dibujaron de ti, ${seeker} — no una predicción sino un espejo, ` +
        `un mapa de los dones que llevas y los bordes que dan forma a tu devenir. ` +
        `Recórrelo con gentileza, sé honesto contigo mismo, y deja que la carta ilumine lo que tu propio discernimiento ya ha empezado a ver. ` +
        `Las estrellas muestran el terreno; tú eres quien lo camina.`
      : l === "it"
        ? `Questo è il ritratto che le stelle hanno disegnato di te, ${seeker} — non una predizione ma uno specchio, ` +
          `una mappa dei doni che porti e dei margini che danno forma al tuo divenire. ` +
          `Percorrilo con gentilezza, sii sincero con te stesso, e lascia che la carta illumini ciò che il tuo discernimento ha già cominciato a vedere. ` +
          `Le stelle mostrano il terreno; sei tu che lo cammini.`
        : `This is the portrait the stars drew of you, ${seeker} — not a prediction but a mirror, ` +
          `a map of the gifts you carry and the edges that shape your becoming. ` +
          `Walk it gently, stay honest with yourself, and let the chart illuminate what your own discernment has already begun to see. ` +
          `The stars show the terrain; you are the one who walks it.`
  );

  return lines.filter(Boolean).join("\n\n");
}

// --- Synastry ------------------------------------------------------------

function composeSynastry(chartData, lang, youName, themName) {
  const { you, them, aspects, overlaysYouToThem, overlaysThemToYou } = chartData;
  const l = lang;
  const seeker = youName || you?.name || (l === "es" ? "el buscador" : l === "it" ? "il cercatore" : "the seeker");
  const other = themName || them?.name || (l === "es" ? "el otro" : l === "it" ? "l'altro" : "the other");

  const youSun = you?.planets?.Sun;
  const themSun = them?.planets?.Sun;
  const youMoon = you?.planets?.Moon;
  const themMoon = them?.planets?.Moon;
  const youRising = you?.risingSign;
  const themRising = them?.risingSign;
  // The two Sun signs as Italian prints them, so a missing sign falls back to
  // "nel cielo" instead of the ungrammatical "in cieli".
  const youSunIt = signName(youSun?.sign, "it");
  const themSunIt = signName(themSun?.sign, "it");

  const lines = [];

  // Opening — two suns, two risings
  lines.push(
    l === "es"
      ? `${seeker}, dos cartas se encuentran a través de la rueda, y las estrellas recuerdan lo que la mente ha olvidado. ` +
        `Tu Sol en ${signName(youSun?.sign, "es") || "los cielos"} y el Sol de ${other} en ${signName(themSun?.sign, "es") || "los cielos"} ` +
        `son las primeras luces que los viejos astrólogos leían — la esencia que cada alma eligió vestir en esta vida. ` +
        (youRising && themRising
          ? `Tu Ascendente en ${signName(youRising, "es")} encuentra su Ascendente en ${signName(themRising, "es")} — las dos lentes a través de las cuales cada uno entra al mundo, y la primera impresión que cada uno deja en el otro. `
          : "") +
        (youMoon && themMoon
          ? `Bajo esas luces, tu Luna en ${signName(youMoon.sign, "es")} y su Luna en ${signName(themMoon.sign, "es")} llevan la memoria emocional de cada orilla que vuestras almas han bañado antes.`
          : "")
      : l === "it"
        ? `${seeker}, due carte si incontrano lungo la ruota, e le stelle ricordano ciò che la mente ha dimenticato. ` +
          `Il tuo Sole ${youSunIt ? `in ${youSunIt}` : "nel cielo"} e il Sole di ${other} ${themSunIt ? `in ${themSunIt}` : "nel cielo"} ` +
          `sono le prime luci che i vecchi astrologi leggevano — l'essenza che ogni anima ha scelto di indossare in questa vita. ` +
          (youRising && themRising
            ? `Il tuo Ascendente in ${signName(youRising, "it")} incontra il suo Ascendente in ${signName(themRising, "it")} — le due lenti attraverso cui ciascuno entra nel mondo, e la prima impressione che ciascuno lascia sull'altro. `
            : "") +
          (youMoon && themMoon
            ? `Sotto quelle luci, la tua Luna in ${signName(youMoon.sign, "it")} e la sua Luna in ${signName(themMoon.sign, "it")} portano la memoria emotiva di ogni riva che le vostre anime hanno già sfiorato.`
            : "")
        : `${seeker}, two charts meet across the wheel, and the stars remember what the mind has forgotten. ` +
          `Your Sun in ${signName(youSun?.sign, "en") || "the heavens"} and ${other}'s Sun in ${signName(themSun?.sign, "en") || "the heavens"} ` +
          `are the first lights the old astrologers read — the essence each soul chose to wear in this life. ` +
          (youRising && themRising
            ? `Your Ascendant in ${signName(youRising, "en")} meets their Ascendant in ${signName(themRising, "en")} — the two lenses through which you each enter the world, and the first impression each leaves upon the other. `
            : "") +
          (youMoon && themMoon
            ? `Beneath those lights, your Moon in ${signName(youMoon.sign, "en")} and their Moon in ${signName(themMoon.sign, "en")} carry the emotional memory of every shore your souls have washed against before.`
            : "")
  );

  // Cross-chart aspects — planets and asteroids (same library as the summary)
  const planetAspects = sortBySignificance((aspects || []).filter(
    (a) => !SENSITIVE.has(a.planetA) && !SENSITIVE.has(a.planetB)
  )).slice(0, 6);
  const nodeVertex = sortBySignificance((aspects || []).filter(
    (a) => SENSITIVE.has(a.planetA) || SENSITIVE.has(a.planetB)
  )).slice(0, 3);

  if (planetAspects.length > 0) {
    lines.push(l === "es"
      ? "Los hilos entre vosotros se tejen de estos encuentros:"
      : l === "it"
        ? "I fili tra voi si tessono in questi incontri:"
        : "The threads between you are woven from these encounters:");
    for (const a of planetAspects) {
      const text = interpretAspect(a, l);
      lines.push(shorten(text, 2));
    }
  }

  if (nodeVertex.length > 0) {
    lines.push(l === "es"
      ? "Los hilos del destino también corren entre vosotros — los nodos y el vértice del encuentro fatídico:"
      : l === "it"
        ? "I fili del destino corrono anche tra voi — i nodi e il vertice dell'incontro fatidico:"
        : "Destiny's threads run between you as well — the nodes and the vertex of fateful encounter:");
    for (const a of nodeVertex) {
      const text = interpretAspect(a, l);
      lines.push(shorten(text, 2));
    }
  }

  // House overlays — each planet in the other's houses
  const yourOverlays = (overlaysYouToThem || []).slice(0, 4);
  const theirOverlays = (overlaysThemToYou || []).slice(0, 4);

  if (yourOverlays.length > 0) {
    lines.push(l === "es"
      ? "Tu luz cae en sus casas de estas maneras:"
      : l === "it"
        ? "La tua luce cade nelle sue case, così:"
        : "Your light falls into their houses in these ways:");
    for (const o of yourOverlays) {
      lines.push(interpretOverlay(o, "youToThem", l));
    }
  }
  if (theirOverlays.length > 0) {
    lines.push(l === "es"
      ? "Y su luz cae en las tuyas:"
      : l === "it"
        ? "E la sua luce cade nelle tue:"
        : "And their light falls into yours:");
    for (const o of theirOverlays) {
      lines.push(interpretOverlay(o, "themToYou", l));
    }
  }

  // Closing blessing
  lines.push(
    l === "es"
      ? `Este es el diálogo celestial entre vosotros, ${seeker} — no un veredicto sino un retrato de cómo vuestras dos energías se encuentran, chocan y se complementan. ` +
        `Recorre el vínculo con gentileza, sé honesto, y deja que las estrellas iluminen lo que tu propio discernimiento ya ha empezado a ver. ` +
        `La carta muestra el terreno de la conexión; vosotros dos sois quienes lo camináis.`
      : l === "it"
        ? `Questo è il dialogo celeste tra voi, ${seeker} — non un verdetto ma un ritratto di come le vostre due energie si incontrano, si scontrano e si completano. ` +
          `Percorri il legame con gentilezza, sii sincero, e lascia che le stelle illuminino ciò che il tuo discernimento ha già cominciato a vedere. ` +
          `La carta mostra il terreno della connessione; siete voi due a camminarlo.`
        : `This is the celestial dialogue between you, ${seeker} — not a verdict but a portrait of how your two energies meet, clash, and complement. ` +
          `Walk the bond gently, stay honest, and let the stars illuminate what your own discernment has already begun to see. ` +
          `The chart shows the terrain of the connection; the two of you are the ones who walk it.`
  );

  return lines.filter(Boolean).join("\n\n");
}

export function composeAstroReading(chartData, mode, lang, youName, themName) {
  if (!chartData) return "";
  try {
    if (mode === "natal") {
      return composeNatal(chartData, lang, youName);
    }
    return composeSynastry(chartData, lang, youName, themName);
  } catch {
    return "";
  }
}