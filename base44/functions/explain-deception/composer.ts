// Local deterministic "Why is this verdict?" composer — Angela's voice.
// Angela: grounded, direct, kind and compassionate. Plain language, no jargon,
// no harshness. She names what the wording does, plainly, and separates the
// reader's worth from the writer's behavior. EN/IT/ES.

import { THEMES, themeOf, type Lang } from "../../shared/deceptionThemes.ts";

interface Marker {
  number: number;
  name: string;
  triggered: boolean;
  detail: string;
}

interface ComposerInput {
  text: string;
  parameters: Marker[];
  verdict: string;
  deceitScore: number;
  truthScore: number;
  lang: Lang;
}

// Per-theme signal descriptions in Angela's voice — direct and plain.
const SIGNALS: Record<Lang, { [theme: string]: string }> = {
  en: {
    emotionalManipulation: "This is emotional manipulation — the wording is built to steer how you feel rather than state what is true.",
    defensiveness: "This signals defensiveness and evasion — the language is deflecting before there is anything to defend against.",
    overAssertion: "This signals over-asserted sincerity — when someone insists on their honesty unprompted, it often points the other way.",
    aggression: "This signals aggression or hostility — a tone that can overwhelm and control rather than communicate.",
    inconsistency: "This signals internal inconsistency — the message contradicts itself, and that is worth noticing.",
    overExplanation: "This signals over-explanation — more detail than the situation calls for, which can mean constructing rather than recalling.",
    dismissiveGaslighting: "This signals dismissive or gaslighting language — wording that can make you doubt your own read of the situation.",
  },
  it: {
    emotionalManipulation: "Questa è manipolazione emotiva — il wording è costruito per pilotare come ti senti piuttosto che dire ciò che è vero.",
    defensiveness: "Questo segnala difensività ed evasione — il linguaggio devia prima che ci sia qualcosa da cui difendersi.",
    overAssertion: "Questo segnala sincerità troppo rivendicata — quando qualcuno insiste sulla propria onestà senza essere richiesto, spesso indica il contrario.",
    aggression: "Questo segnala aggressività o ostilità — un tono che può sopraffare e controllare piuttosto che comunicare.",
    inconsistency: "Questo segnala incoerenza interna — il messaggio si contraddice, e vale la pena notarlo.",
    overExplanation: "Questo segnala spiegazione eccessiva — più dettagli di quanti la situazione ne richieda, il che può significare costruzione piuttosto che ricordo.",
    dismissiveGaslighting: "Questo segnala linguaggio sminuente o gaslighting — wording che può farti dubitare della tua stessa lettura della situazione.",
  },
  es: {
    emotionalManipulation: "Esto es manipulación emocional — el wording está hecho para dirigir cómo te sientes en lugar de decir lo que es verdad.",
    defensiveness: "Esto señala defensividad y evasión — el lenguaje se desvía antes de que haya algo de lo que defenderse.",
    overAssertion: "Esto señala sinceridad demasiado reivindicada — cuando alguien insiste en su honestidad sin que se le pida, a menudo apunta al contrario.",
    aggression: "Esto señala agresividad u hostilidad — un tono que puede abrumar y controlar en lugar de comunicar.",
    inconsistency: "Esto señala incoherencia interna — el mensaje se contradice, y eso vale la pena notarlo.",
    overExplanation: "Esto señala explicación excesiva — más detalles de los que la situación requiere, lo que puede significar construcción en lugar de recuerdo.",
    dismissiveGaslighting: "Esto señala lenguaje minimizador o gaslighting — wording que puede hacerte dudar de tu propia lectura de la situación.",
  },
};

// Opening lines — Angela, verdict-aware. Direct, warm, plain.
const OPENINGS: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "The overall verdict leans truthful, though a few markers still surfaced. Here is each one, plainly, and why the message still reads as sincere on the whole.",
    deceitful: "The overall verdict leans deceitful. Here is why — each marker that fired, what it signals, and what the combined pattern suggests.",
  },
  it: {
    truthful: "Il verdetto generale è sincero, anche se alcuni indicatori sono emersi. Ecco ciascuno, chiaramente, e perché il messaggio nel complesso si legge come sincero.",
    deceitful: "Il verdetto generale è ingannevole. Ecco perché — ciascun indicatore attivato, cosa segnala e cosa suggerisce il pattern combinato.",
  },
  es: {
    truthful: "El veredicto general es sincero, aunque algunos indicadores surgieron. Aquí está cada uno, claramente, y por qué el mensaje en conjunto se lee como sincero.",
    deceitful: "El veredicto general es engañoso. Esto es por qué — cada indicador activado, qué señala y qué sugiere el patrón combinado.",
  },
};

// Connector phrases between markers.
const CONNECTORS: Record<Lang, string[]> = {
  en: ["", "Beyond that, ", "There is also ", "And ", "One more worth naming — "],
  it: ["", "Oltre a questo, ", "C'è anche ", "E ", "Un altro da nominare — "],
  es: ["", "Además de eso, ", "También hay ", "Y ", "Uno más vale la pena nombrar — "],
};

// Overall read — Angela, plain and steady.
const OVERALL: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "Taken together, these markers are mild and do not tip the message into deception. The direct, consistent language around them carries more weight, so the overall read lands on the truthful side.",
    deceitful: "Taken together, these markers form a consistent pattern. The combined signals suggest the writer's message is not straightforward, and the wording is doing more than simply communicating.",
  },
  it: {
    truthful: "Nel complesso, questi indicatori sono lievi e non fanno pendere il messaggio verso l'inganno. Il linguaggio diretto e coerente che li circonda pesa di più, quindi la lettura generale resta sul lato sincero.",
    deceitful: "Nel complesso, questi indicatori formano un pattern coerente. I segnali combinati suggeriscono che il messaggio di chi ha scritto non è lineare, e il wording sta facendo più che semplicemente comunicare.",
  },
  es: {
    truthful: "En conjunto, estos indicadores son leves y no inclinan el mensaje hacia el engaño. El lenguaje directo y coherente que los rodea pesa más, por lo que la lectura general se queda del lado sincero.",
    deceitful: "En conjunto, estos indicadores forman un patrón consistente. Las señales combinadas sugieren que el mensaje de quien escribió no es directo, y el wording está haciendo más que simplemente comunicar.",
  },
};

// Compassionate closing — Angela separates the reader's worth from the writer.
const CLOSING: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "Either way, what someone else's words reveal is about them, not about you.",
    deceitful: "Whatever the message is doing, it says something about the person who wrote it — not about you, and never about your worth.",
  },
  it: {
    truthful: "In ogni caso, ciò che le parole di qualcun altro rivelano riguarda loro, non te.",
    deceitful: "Qualsiasi cosa stia facendo il messaggio, dice qualcosa di chi lo ha scritto — non di te, e mai del tuo valore.",
  },
  es: {
    truthful: "De cualquier manera, lo que revelan las palabras de otra persona es sobre ellos, no sobre ti.",
    deceitful: "Sea lo que sea que haga el mensaje, dice algo de quien lo escribió — no de ti, y nunca de tu valor.",
  },
};

// Key reason leads — tie a quoted phrase to what it signals.
const REASON_LEADS: Record<Lang, string[]> = {
  en: ["The wording", "This phrase", "The language", "This signals"],
  it: ["Il wording", "Questa frase", "Il linguaggio", "Questo segnala"],
  es: ["El wording", "Esta frase", "El lenguaje", "Esto señala"],
};

export function composeWhyVerdict(input: ComposerInput): { explanation: string; keyReasons: string[] } {
  const { parameters, verdict, lang } = input;
  const l = lang;
  const leaningTruthful = verdict === "truthful" || input.truthScore >= 50;

  const triggered = parameters.filter((p) => p && p.triggered);
  if (triggered.length === 0) {
    return {
      explanation: l === "it"
        ? "Questo testo si legge come probabilmente sincero. Nessuno degli indicatori linguistici o comportamentali di inganno è stato attivato, quindi non ci sono prove di evasività, manipolazione o incoerenza nel linguaggio. Ciò che c'è qui è diretto, e merita di essere preso per quello che dice."
        : l === "es"
          ? "Este texto se lee como probablemente sincero. Ninguno de los indicadores lingüísticos o conductuales de engaño fue activado, por lo que no hay evidencia de evasividad, manipulación o incoherencia en el lenguaje. Lo que hay aquí es directo, y merece tomarse por lo que dice."
          : "This text reads as likely truthful. None of the proven linguistic or behavioral deception indicators were triggered, so there is no evidence of evasiveness, manipulation, or inconsistency in the wording. What is here is direct, and it deserves to be taken for what it says.",
      keyReasons: l === "it"
        ? ["Nessun indicatore di inganno attivato", "Il linguaggio è diretto e coerente"]
        : l === "es"
          ? ["Ningún indicador de engaño activado", "El lenguaje es directo y coherente"]
          : ["No deception indicators triggered", "Language is direct and consistent"],
    };
  }

  // Opening
  const opening = OPENINGS[l][leaningTruthful ? "truthful" : "deceitful"];

  // Per-marker paragraphs
  const connectors = CONNECTORS[l];
  const markerParagraphs = triggered.slice(0, 6).map((m, i) => {
    const conn = connectors[i % connectors.length];
    const themeKey = themeOf(m.number);
    const signal = themeKey ? SIGNALS[l][themeKey] : null;
    const detail = m.detail || (l === "it" ? "attivato" : l === "es" ? "activado" : "triggered");

    const base = `${conn}${m.name}: ${detail}`;
    const fullStop = base.endsWith(".") ? "" : ".";
    return signal ? `${base} ${signal}` : `${base}${fullStop}`;
  });

  // Overall read
  const overall = OVERALL[l][leaningTruthful ? "truthful" : "deceitful"];

  // Compassionate closing
  const closing = CLOSING[l][leaningTruthful ? "truthful" : "deceitful"];

  // Assemble explanation
  const markerText = markerParagraphs.join(" ");
  const explanation = `${opening} ${markerText} ${overall} ${closing}`;

  // Key reasons — top 3 markers, each tying the indicator to its signal
  const reasonLeads = REASON_LEADS[l];
  const keyReasons = triggered.slice(0, 3).map((m, i) => {
    const lead = reasonLeads[i % reasonLeads.length];
    const themeKey = themeOf(m.number);
    const signalText = themeKey ? THEMES[themeKey].signal[l] : null;
    const name = m.name;
    if (l === "it") {
      return signalText
        ? `${lead} in "${name}" suggerisce ${signalText}.`
        : `"${name}" è stato attivato e merita attenzione.`;
    }
    if (l === "es") {
      return signalText
        ? `${lead} en "${name}" sugiere ${signalText}.`
        : `"${name}" fue activado y merece atención.`;
    }
    return signalText
      ? `${lead} in "${name}" suggests ${signalText}.`
      : `"${name}" was triggered and warrants attention.`;
  });

  return { explanation, keyReasons };
}