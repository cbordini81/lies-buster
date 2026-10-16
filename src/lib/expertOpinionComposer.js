// Client-side deterministic Expert Opinion composer — Angela's voice.
// Grounded, direct, kind, compassionate. Plainspoken warmth, practical
// wisdom, gentle humor — her OWN expressions. A shorter, warm read that
// names the key markers with their actual words, gives the overall
// pattern, and closes with warmth. EN/IT/ES. No LLM, no network call.

import { themeOf, topThemes, THEMES } from "./deceptionThemes";

const QUOTE_RE = /"([^"]+)"/g;

function extractQuotes(detail) {
  if (!detail) return [];
  const out = [];
  let match;
  const re = /"([^"]+)"/g;
  while ((match = re.exec(detail)) !== null) {
    const q = match[1].trim();
    if (q.length < 1) continue;
    if (/^(en|in|the|nel|nella|nella message|nel messaggio)$/i.test(q)) continue;
    out.push(q);
  }
  return out;
}

function joinQuotes(qs, lang) {
  if (qs.length === 0) return "";
  if (qs.length === 1) return `"${qs[0]}"`;
  const and = lang === "it" ? "e" : lang === "es" ? "y" : "and";
  return `"${qs.slice(0, -1).join('", "')}" ${and} "${qs[qs.length - 1]}"`;
}

// Openings scaled from warm/easy (truthful) to steady/serious (deceitful).
// Angela's own voice — grounded, direct, no borrowed catchphrases.
const OPENINGS = {
  en: [
    "Here's my honest read on this one, and it's a good one to start with.",
    "Let me give it to you straight — this one's mostly clean.",
    "I'll be plain with you — there's a little something here worth noticing, but nothing to worry over.",
    "Here's what I see, and I want you to hear it clearly.",
    "Let's look at this together, because there are a few things here that deserve your attention.",
    "I'm going to be straight with you, because you deserve that — there's a pattern forming here that's worth slowing down for.",
    "I want you steady for this one, because what's here asks you to pay attention.",
    "This is one of those messages that deserves your eyes wide open, so let's walk through it carefully.",
    "I won't pretty this up for you, because you deserve the truth — this one needs a careful, honest read.",
  ],
  it: [
    "Ecco la mia lettura onesta su questo, ed è una buona da cui partire.",
    "Te la dico chiara — questo è quasi pulito.",
    "Sarò franca con te — c'è un piccolo qualcosa qui che vale la pena notare, ma niente di cui preoccuparsi.",
    "Ecco cosa vedo, e voglio che tu lo senta chiaramente.",
    "Guardiamolo insieme, perché ci sono un paio di cose qui che meritano la tua attenzione.",
    "Sarò onesta con te, perché meriti questo — c'è un pattern che si sta formando qui per cui vale la pena rallentare.",
    "Voglio che tu sia salda per questo, perché ciò che c'è qui ti chiede di prestare attenzione.",
    "Questo è uno di quei messaggi che meritano gli occhi bene aperti, quindi attraversiamolo con calma.",
    "Non te lo abbellirò, perché meriti la verità — questo richiede una lettura attenta e onesta.",
  ],
  es: [
    "Aquí está mi lectura honesta de este, y es una buena para empezar.",
    "Te lo digo claro — este está casi limpio.",
    "Seré franca contigo — hay algo pequeño aquí que vale la pena notar, pero nada de qué preocuparse.",
    "Esto es lo que veo, y quiero que lo escuches claramente.",
    "Miremos esto juntas, porque hay un par de cosas aquí que merecen tu atención.",
    "Voy a ser honesta contigo, porque mereces eso — hay un patrón formándose aquí por el que vale la pena ir despacio.",
    "Quiero que estés firme para este, porque lo que hay aquí te pide que prestes atención.",
    "Este es uno de esos mensajes que merecen los ojos bien abiertos, así que recorramoslo con calma.",
    "No te lo voy a adornar, porque mereces la verdad — este necesita una lectura cuidadosa y honesta.",
  ],
};

const CLOSINGS = {
  en: {
    low: "What someone else's words show you is about where they are, not where you stand. You can take this one at face value and let it be easy.",
    moderate: "Seeing the pattern clearly is its own kind of strength, and your worth isn't tied to the weather someone else is driving through. Hold your ground gently.",
    high: "You deserve honesty, and what came your way says everything about the person who sent it and nothing about you. You don't earn honesty by making yourself smaller — you just keep being you.",
  },
  it: {
    low: "Ciò che le parole di qualcun altro ti mostrano riguarda dove si trovano loro, non dove ti trovi tu. Puoi prendere questo per quello che dice e lasciarlo essere facile.",
    moderate: "Vedere il pattern chiaramente è una forma di forza, e il tuo valore non è legato al tempo che qualcun altro sta attraversando. Tieni la tua posizione con dolcezza.",
    high: "Meriti onestà, e ciò che ti è arrivato dice tutto sulla persona che lo ha mandato e nulla su di te. Non ti guadagni l'onestà facendoti più piccola — continui a essere te stessa.",
  },
  es: {
    low: "Lo que te muestran las palabras de otra persona es sobre dónde están ellos, no sobre dónde estás tú. Puedes tomar este por lo que dice y dejarlo ser fácil.",
    moderate: "Ver el patrón con claridad es su propia forma de fuerza, y tu valor no está atado al clima que alguien más está atravesando. Mantén tu posición con dulzura.",
    high: "Mereces honestidad, y lo que llegó a ti dice todo sobre la persona que lo envió y nada sobre ti. No te ganas la honestidad haciéndote más pequeña — solo sigue siendo tú.",
  },
};

function openingIdx(deceitScore) {
  if (deceitScore < 10) return 0;
  if (deceitScore < 15) return 1;
  if (deceitScore < 25) return 2;
  if (deceitScore < 31) return 3;
  if (deceitScore < 40) return 4;
  if (deceitScore < 50) return 5;
  if (deceitScore <= 55) return 6;
  if (deceitScore < 75) return 7;
  return 8;
}

export function composeExpertOpinion({ parameters, truthScore, deceitScore, subjectName, userName, lang }) {
  const l = lang;
  const writer = (subjectName || "").trim() || (l === "it" ? "chi ha scritto" : l === "es" ? "quien escribió" : "the writer");
  const name = userName || (l === "it" ? "amico" : l === "es" ? "amigo" : "friend");

  const triggered = (parameters || []).filter((p) => p && p.triggered);
  if (triggered.length === 0) {
    return l === "it"
      ? `Questo messaggio si legge pulito, ${name}. Niente esitazioni, niente contraddizioni, nessun segno che ${writer} stia cercando di pilotare come vedi le cose — il linguaggio è diretto e coerente, e questo vale la pena notarlo. Un messaggio che non ti chiede di leggere tra le righe ti affida la verità. Prendilo per quello che dice, e lascialo essere semplice. Ciò che le parole di qualcun altro ti mostrano riguarda loro, non te.`
      : l === "es"
        ? `Este mensaje se lee limpio, ${name}. Sin titubeos, sin contradicciones, sin señales de que ${writer} esté intentando dirigir cómo ves las cosas — el lenguaje es directo y coherente, y eso vale la pena notarlo. Un mensaje que no te pide leer entre líneas te confía la verdad. Tómalo por lo que dice, y déjalo ser simple. Lo que te muestran las palabras de otra persona es sobre ellos, no sobre ti.`
        : `This one reads clean, ${name}. No hedging, no contradiction, no sign that ${writer} is working to steer how you see things — the language is direct and consistent, and that's worth noticing. A message that doesn't ask you to read between the lines trusts you with the truth. Take it at face value, and let it be easy. What someone else's words show you is about them, not about you.`;
  }

  const idx = openingIdx(deceitScore);
  const opening = OPENINGS[l][idx];

  // Build the body: quote the actual words from the top 3 triggered markers,
  // name what the behavior does in plain language.
  const top = triggered.slice(0, 3);
  const bodyParts = top.map((m) => {
    const quotes = extractQuotes(m.detail || "");
    const themeKey = themeOf(m.number);
    const signal = themeKey ? THEMES[themeKey].signal[l] : null;
    if (quotes.length > 0 && signal) {
      return `${joinQuotes(quotes, l)} — ${signal}.`;
    }
    if (quotes.length > 0) {
      return `${joinQuotes(quotes, l)}.`;
    }
    return m.detail || "";
  });

  // Synthesis: what the combined pattern suggests
  const themes = topThemes(triggered.map((m) => m.number));
  let synthesis;
  if (themes.length > 0) {
    const topTheme = THEMES[themes[0].key];
    const signalText = topTheme.signal[l];
    if (l === "it") synthesis = `Nel complesso, questo suggerisce ${signalText}.`;
    else if (l === "es") synthesis = `En conjunto, esto sugiere ${signalText}.`;
    else synthesis = `Taken together, this suggests ${signalText}.`;
  } else {
    if (l === "it") synthesis = "Nel complesso, c'è qualcosa nel wording che chiede attenzione.";
    else if (l === "es") synthesis = "En conjunto, hay algo en el wording que pide atención.";
    else synthesis = "Taken together, there's something in the wording that asks for attention.";
  }

  const band = deceitScore < 25 ? "low" : deceitScore <= 55 ? "moderate" : "high";
  const closing = CLOSINGS[l][band];

  const bodyText = bodyParts.join(" ");
  const writerLine = l === "it"
    ? `Non è un verdetto su di te — è una lettura della strada che ${writer} sta percorrendo.`
    : l === "es"
      ? `No es un veredicto sobre ti — es una lectura del camino que ${writer} está recorriendo.`
      : `That's not a verdict on you — it's a read on the road ${writer} is traveling.`;

  return `${opening} ${bodyText} ${synthesis} ${writerLine} ${closing}`;
}