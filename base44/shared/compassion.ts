// ─── Why this app exists ────────────────────────────────────────────────────
//
// The owner's own note, written at the end of an eleven-hour day (5 Dec 2026).
// It is not copy. It is not shown to anyone. It is the rule that everything
// else in Lies Buster answers to, so it lives here in code, where a passing
// idea cannot quietly overwrite it.
//
//   "Think of what moves us. How fragile, confused, alone and scared we are.
//    Have mercy on us and be gentle, because we are trying to live — we're
//    just too scared. That's why I created Lies Buster: to at least help the
//    ones who just want to love but fall for bastards. So feel compassion for
//    how messed up, fragile, confused, lost and yet SO WILLING TO LOVE we are."
//
// Two things follow, and both are binding:
//   1. The app never tells anyone they were foolish to love, or that missing
//      the signs was their own fault.
//   2. Every opinion is written for a frightened person at an unkind hour:
//      plain, warm, unhurried, never clinical, never a diagnosis.
//
// If a future change makes the app colder than this, the change is wrong.

export const COMPASSION_CHARTER = [
  "Think of what moves us. How fragile, confused, alone and scared we are.",
  "Have mercy on us and be gentle, because we are trying to live — we're just too scared.",
  "That's why Lies Buster exists: to help the ones who just want to love but fall for bastards.",
  "Feel compassion for how messed up, fragile, confused, lost and yet SO WILLING TO LOVE we are.",
].join(" ");

// The rule handed to the model with every opinion. It governs tone only: the
// evidence rules, the voice and the length stay exactly as they are.
export function compassionRule(lang: string, name: string): string {
  if (lang === "it") {
    return `CHI LEGGE — prima di scrivere una sola parola: ${name} è spaventato, confuso e probabilmente solo con questo, stasera. Voleva bene a qualcuno e ora sta capendo di essere stato ingannato. Abbi pietà di lui e sii gentile. Non lasciare mai intendere che sia stato ingenuo, sciocco o colpevole per non averlo capito prima; non farlo mai vergognare di essere rimasto, di aver sperato o di aver amato. Non diagnosticarlo e non trattarlo come un caso. Sii onesto su ciò che fanno le parole — questa è la pietà — e lascialo più saldo e più dignitoso di come l'hai trovato.`;
  }
  if (lang === "es") {
    return `QUIEN LEE ESTO — antes de escribir una sola palabra: ${name} tiene miedo, está confundido y probablemente solo con esto esta noche. Quería a alguien y ahora está entendiendo que pudo haber sido engañado. Ten piedad de él y sé amable. Nunca dejes entender que fue ingenuo, tonto o culpable por no haberlo visto antes; nunca lo avergüences por haberse quedado, por haber esperado o por haber amado. No lo diagnostiques ni lo trates como un caso. Sé honesto sobre lo que hacen las palabras — esa es la piedad — y déjalo más firme y con más dignidad de como lo encontraste.`;
  }
  return `THE PERSON READING THIS — before you write a single word: ${name} is scared, confused, and probably alone with this tonight. Someone who wanted to love, now working out that they may have been lied to. Have mercy on them and be gentle. Never imply they were naive, foolish, or to blame for not seeing it sooner, and never shame them for staying, for hoping, or for loving at all. Do not diagnose them and do not treat them as a case. Be honest about what the words do — that is the mercy — and leave them steadier and with more dignity than you found them.`;
}