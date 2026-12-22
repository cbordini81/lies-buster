// Shared theme grouping + signal descriptions for deception markers.
// Used by the expert-opinion composer to explain what clusters of
// triggered markers typically signal.
// Languages: en, it, es.

export type Lang = "en" | "it" | "es";

export interface Theme {
  nums: number[];
  signal: Record<Lang, string>;
}

export const THEMES: Record<string, Theme> = {
  emotionalManipulation: {
    nums: [5, 24, 37, 39, 40, 36, 66],
    signal: {
      en: "the wording is working to steer how you feel rather than simply state what happened",
      it: "la formulazione sta lavorando per pilotare come ti senti piuttosto che dichiarare semplicemente ciò che è successo",
      es: "la formulación busca dirigir cómo te sientes en lugar de simplemente decir lo que pasó",
    },
  },
  covertManipulation: {
    // 87, 89 and 96 are the covert trio: guilt with nothing named, feelings
    // scripted on the other person's behalf, and a goodbye that keeps a hook.
    // Kept apart from emotionalManipulation so both the opinion and the verdict
    // explanation say what these three actually do.
    nums: [87, 89, 96],
    signal: {
      en: "wrongdoing is admitted without ever naming what was done, your feelings are described back to you as settled, and a farewell keeps a way back — quiet moves that steer the talk away from the facts",
      it: "si ammette un torto senza mai nominare cosa è stato fatto, i tuoi sentimenti ti vengono raccontati come già decisi, e un addio si tiene una via di ritorno — mosse silenziose che portano il discorso lontano dai fatti",
      es: "se admite un daño sin nombrar nunca lo que se hizo, tus sentimientos se te describen como ya decididos, y una despedida se guarda una puerta de vuelta — movimientos silenciosos que alejan la conversación de los hechos",
    },
  },
  defensiveness: {
    nums: [27, 31, 32, 34, 46, 56, 58, 59, 60, 63, 64, 68, 71, 72, 73, 76, 78],
    signal: {
      en: "the language is deflecting, hedging, or pushing back before there is anything to push back against",
      it: "il linguaggio sta deviando, tergiversando o reagendo prima che ci sia qualcosa contro cui reagire",
      es: "el lenguaje está desviando, evadiendo o reaccionando antes de que haya algo contra lo que reaccionar",
    },
  },
  overAssertion: {
    nums: [26, 30, 38, 61, 75, 97],
    signal: {
      en: "the sincerity is being over-asserted, which often signals the opposite",
      it: "la sincerità viene troppo rivendicata, il che spesso segnala il contrario",
      es: "la sinceridad se reivindica en exceso, lo que a menudo señala lo contrario",
    },
  },
  aggression: {
    nums: [1, 16, 18, 45],
    signal: {
      en: "the tone has turned hostile or aggressive, which can be a way to overwhelm and control",
      it: "il tono è diventato ostile o aggressivo, il che può essere un modo per sopraffare e controllare",
      es: "el tono se ha vuelto hostil o agresivo, lo que puede ser una forma de abrumar y controlar",
    },
  },
  inconsistency: {
    nums: [41, 42, 43, 25, 57, 67, 69],
    signal: {
      en: "the message contradicts itself internally, which is worth noticing",
      it: "il messaggio si contraddice internamente, il che vale la pena notare",
      es: "el mensaje se contradice internamente, lo que vale la pena notar",
    },
  },
  overExplanation: {
    nums: [33, 15, 17, 62],
    signal: {
      en: "there is more explanation than the situation calls for, which can be a sign of constructing rather than recalling",
      it: "c'è più spiegazione di quanta la situazione ne richieda, il che può essere segno di costruzione piuttosto che di ricordo",
      es: "hay más explicación de la que la situación requiere, lo que puede ser señal de construcción en lugar de recuerdo",
    },
  },
  blameReversal: {
    // 65 is the complaint turned around and handed back: the question becomes a
    // charge against the person who asked it, so answering it turns into
    // defending yourself. Kept out of dismissiveGaslighting, whose wording is
    // about making you doubt your own reading — a different move.
    nums: [65],
    signal: {
      en: "the complaint is turned around and handed back, so the question you asked becomes an accusation you have to answer instead",
      it: "la lamentela viene girata e restituita, così la domanda che hai fatto diventa un'accusa a cui devi rispondere tu",
      es: "la queja se da la vuelta y se te devuelve, así que la pregunta que hiciste se convierte en una acusación que tú tienes que responder",
    },
  },
  dismissiveGaslighting: {
    nums: [47, 48, 49, 50, 10, 13, 70, 74, 77, 84, 85],
    signal: {
      en: "the language is dismissing, minimizing, or invalidating — the kind of wording that can make you doubt your own reading",
      it: "il linguaggio sta sminuendo o invalidando — il tipo di wording che può farti dubitare della tua stessa lettura",
      es: "el lenguaje minimiza o invalida — el tipo de lenguaje que puede hacerte dudar de tu propia lectura",
    },
  },
  concealment: {
    nums: [79, 80, 81, 82],
    signal: {
      en: "a change was made to a shared record behind your back and then kept quiet, with a request to leave it alone and carry on from the altered version",
      it: "una modifica è stata fatta a un documento condiviso alle tue spalle e poi taciuta, con la richiesta di lasciarla stare e proseguire dalla versione modificata",
      es: "se hizo un cambio en un documento compartido a tus espaldas y luego se calló, con la petición de dejarlo así y seguir con la versión modificada",
    },
  },
  favorsLedger: {
    nums: [83],
    signal: {
      en: "a history of past loyalty is being weighed against the present question, which turns a request for an answer into a debt owed",
      it: "una storia di lealtà passata viene messa sulla bilancia contro la domanda presente, il che trasforma una richiesta di risposta in un debito",
      es: "una historia de lealtad pasada se pone en la balanza contra la pregunta presente, lo que convierte una petición de respuesta en una deuda",
    },
  },
};

// Map a parameter number to its theme key, or null if unclassified.
const NUM_TO_THEME: Record<number, string> = {};
for (const [key, theme] of Object.entries(THEMES)) {
  for (const n of theme.nums) NUM_TO_THEME[n] = key;
}

export function themeOf(num: number): string | null {
  return NUM_TO_THEME[num] || null;
}

// Return the top themes (by triggered-marker count) for a set of triggered
// parameter numbers, ordered by count descending.
export function topThemes(triggeredNums: number[]): { key: string; count: number }[] {
  const counts: Record<string, number> = {};
  for (const n of triggeredNums) {
    const key = NUM_TO_THEME[n];
    if (key) counts[key] = (counts[key] || 0) + 1;
  }
  return Object.entries(counts)
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count);
}