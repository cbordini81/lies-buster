// Additional phrase patterns for the markers a defensive, accusatory message
// keeps slipping past: the question turned back on the asker, the accusation
// reframed as the asker's own habit, being put on trial, and the event waved
// away instead of answered. They live in their own module so the engine stays
// within the size this app can edit.

// 32 — Turning the question back on the person asking it ("why are you even
// asking me that?"). The answer to a question is another question about the
// asking, so the point itself is never addressed.
export const QUESTION_BACK_32 = [
  "why are you asking me that", "why are you even asking me that",
  "why are you even asking", "why are you asking me this",
  "why are you asking me", "why are you asking that", "why do you even ask",
  "why would you ask me that", "why would you even ask",
  "what kind of question is that", "what are you asking me that for",
  "why are you questioning me", "perche me lo stai chiedendo", "perche me lo chiedi",
  "che domanda e", "por que me lo preguntas", "por que me preguntas eso",
  "que clase de pregunta es",
];

// 39 — Being the one on trial rather than the one answering ("if you keep
// accusing me…").
export const VICTIM_39_EXTRA = [
  "keep accusing me", "you keep accusing me", "if you keep accusing",
  "always accusing me", "youre always accusing me", "you always accuse me",
  "youre accusing me again", "accusing me again", "im the one being accused",
  "im always the one being accused", "i cant even say anything",
  "i cant say anything without", "continui ad accusarmi", "mi accusi sempre",
  "mi stai accusando", "sigues acusandome", "siempre me acusas", "me estas acusando",
];

// 40 — The event itself waved away instead of answered ("nothing happened").
export const MINIMIZATION_40_EXTRA = [
  "nothing happened", "nothing even happened", "nothing at all happened",
  "nothing really happened", "nothing has happened",
  "non e successo niente", "non e successo nulla", "no paso nada", "no ha pasado nada",
];

// 74 — Framing the accusation itself as the questioner's own habit ("you
// always do this"), which attacks the asking instead of answering it.
export const CREDIBILITY_ATTACK_74_EXTRA = [
  "you always do this", "you always do that", "youre always doing this",
  "you always do the same", "you do this every time", "you always think the worst",
  "you always assume", "you always jump to", "lo fai sempre", "fai sempre cosi",
  "siempre haces lo mismo", "siempre haces esto", "siempre piensas lo peor",
];