// The five markers that read a MOVE rather than a surface (see
// base44/shared/deception/moves.js). They are the only ones that can be named
// back to the person in plain words — and the only ones with a question the
// message cannot answer, because the move itself is what refuses to answer.
//
// Everything here is deterministic: no request, no model, no wait. A share
// answers in the time it takes the screen to paint.

export const MOVE_NUMBERS = [33, 60, 62, 68, 69];

// What the move is called when it is said out loud. Never the engine's
// internal name ("padded account"): the person is being told what was done to
// them, in the words they would use themselves.
export const MOVE_TITLES = {
  33: {
    en: "Everything except the answer",
    it: "Tutto tranne la risposta",
    es: "Todo menos la respuesta",
  },
  60: {
    en: "Vague on purpose",
    it: "Vago di proposito",
    es: "Vago a propósito",
  },
  62: {
    en: "Detail instead of an answer",
    it: "Dettagli al posto della risposta",
    es: "Detalles en vez de respuesta",
  },
  68: {
    en: "Hands you the checking",
    it: "Ti passa il controllo",
    es: "Te pasa la comprobación",
  },
  69: {
    en: "Sharp edges, blurred middle",
    it: "Contorni nitidi, centro sfocato",
    es: "Bordes nítidos, centro borroso",
  },
};

// The one question the message cannot survive. Each is written to close the
// move rather than to accuse: the alibi has nowhere to go, and an honest person
// simply answers it.
export const MOVE_QUESTIONS = {
  33: {
    en: "I didn't ask where you were. I asked what happened. Say that part again.",
    it: "Non ti ho chiesto dove eri. Ti ho chiesto cos'è successo. Ripeti quella parte.",
    es: "No te pregunté dónde estabas. Te pregunté qué pasó. Repite esa parte.",
  },
  60: {
    en: "Around when? Give me the hour.",
    it: "Intorno a che ora? Dimmi l'ora.",
    es: "¿Alrededor de qué hora? Dime la hora.",
  },
  62: {
    en: "You've spent the whole message on the circumstances. You still haven't said what happened.",
    it: "Hai passato tutto il messaggio sulle circostanze. Non hai ancora detto cos'è successo.",
    es: "Te has pasado el mensaje entero en las circunstancias. Todavía no has dicho qué pasó.",
  },
  68: {
    en: "You offered to show me. So show me.",
    it: "Ti sei offerto di farmi vedere. Allora fammi vedere.",
    es: "Te ofreciste a enseñármelo. Pues enséñamelo.",
  },
  69: {
    en: "You remember the street and the colleague, but not the hour. Why is the timing the only blurry part?",
    it: "Ricordi la strada e il collega, ma non l'ora. Perché l'unica parte sfocata è l'orario?",
    es: "Recuerdas la calle y al colega, pero no la hora. ¿Por qué lo único borroso es el horario?",
  },
};

/**
 * The move the message is running, if it is running one.
 *
 * A move always wins over a surface marker: "handing you the checking" is what
 * the message is doing, where "no first person" is only how it is written.
 * When no move fired, the strongest marker that fired is returned instead, and
 * it carries no question — nothing is claimed that the engine did not find.
 */
export function pickMove(parameters) {
  const list = Array.isArray(parameters) ? parameters : [];
  const triggered = list.filter((p) => p && p.triggered);
  for (const number of MOVE_NUMBERS) {
    const found = triggered.find((p) => p.number === number);
    if (found) return found;
  }
  return (
    triggered
      .slice()
      .sort((a, b) => (b.count || 0) - (a.count || 0))[0] || null
  );
}

export function moveTitle(move, lang) {
  if (!move) return "";
  const entry = MOVE_TITLES[move.number];
  return entry ? entry[lang] || entry.en : move.name || "";
}

export function moveQuestion(move, lang) {
  if (!move) return "";
  const entry = MOVE_QUESTIONS[move.number];
  return entry ? entry[lang] || entry.en : "";
}