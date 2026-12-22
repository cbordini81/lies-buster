// Markers 88 and 90–95 — the seven numbers that were reserved but never written.
//
// Each names a behaviour the original ninety did not: asking to be trusted
// instead of giving an account, defending who you are instead of answering what
// you did, denying in the conditional, attacking where the information came
// from, conceding something small with a flourish, redefining the act, and
// offering other people as proof.
//
// The bodies live here rather than in engine.js so the engine stays inside its
// size ceiling. The engine passes in its own matcher and its own mk(), so these
// markers are built, named, translated and scored exactly like the other ninety.

// The lists are written the way normalize() leaves the text: lower case, no
// apostrophes, no accents, single spaces. A phrase written as a sentence will
// not be found.
const TRUST_DEMAND_88 = [
  "you just have to trust me", "you have to trust me", "you need to trust me",
  "just trust me", "trust me on this", "you can trust me", "trust me please",
  "you know me better than that", "you know i would never", "you know i wouldnt",
  "i wouldnt lie to you",
  "fidati di me", "devi fidarti di me", "mi conosci meglio di cosi",
  "non ti mentirei mai",
  "confia en mi", "tienes que confiar en mi", "me conoces mejor que eso",
  "no te mentiria nunca",
];

const CHARACTER_DEFENCE_90 = [
  "im not that kind of person", "im not the kind of person", "im not a person who",
  "thats not who i am", "thats not me", "not who i am", "im not like that",
  "you know im not like that", "im not a liar", "i am not a liar",
  "im not that sort of person",
  "non sono quel tipo di persona", "non sono una persona cosi",
  "non sono fatto cosi", "io non sono cosi",
  "no soy ese tipo de persona", "no soy una persona asi", "yo no soy asi",
  "no soy asi",
];

const CONDITIONAL_DENIAL_91 = [
  "if i had done it", "if i had done that", "if i did that", "if i had wanted to",
  "i would have told you", "i would never do that to you", "i would never do that",
  "i wouldnt do that to you", "if i was going to lie", "if i were going to lie",
  "why would i lie", "why would i do that",
  "se lo avessi fatto", "te lo avrei detto", "non lo farei mai",
  "perche dovrei mentirti",
  "si lo hubiera hecho", "te lo habria dicho", "nunca te haria eso",
  "por que te mentiria",
];

const SOURCE_ATTACK_92 = [
  "who told you that", "who told you this", "who told you",
  "whos been talking to you", "who have you been talking to",
  "who has been talking to you", "whos been filling your head",
  "who put that in your head", "where did you hear that",
  "chi te lha detto", "chi ti ha detto questo", "con chi hai parlato",
  "chi ti ha messo in testa",
  "quien te dijo eso", "quien te lo dijo", "con quien has hablado",
  "quien te ha metido eso en la cabeza",
];

// 93 needs both halves in one sentence: the small admission, and the flourish
// that asks for the subject to be closed.
const DECOY_ADMIT_93 = [
  "i was", "i did", "i forgot", "i took", "i said", "i went", "i lied",
  "ero", "ho fatto", "ho dimenticato", "fui", "lo hice", "me olvide", "llegue",
];

const DECOY_DISMISS_93 = [
  "happy now", "are you happy", "satisfied now", "there i said it",
  "basta cosi", "sei contenta", "sei contento",
  "ya estas contenta", "estas feliz", "ya esta",
];

const REDEFINE_ACT_94 = [
  "thats not lying", "its not lying", "that is not lying", "not lying if",
  "thats not what lying is", "lying would be", "theres a difference between",
  "non e mentire", "non si chiama mentire", "ce differenza tra",
  "eso no es mentir", "no es mentira", "hay diferencia entre",
];

const VOUCH_BY_PROXY_95 = [
  "ask anyone", "ask anybody", "anyone will tell you", "ask around",
  "you can ask", "ask my brother", "ask my sister", "ask my friend",
  "ask my mum", "ask my mom", "ask my wife", "ask my husband", "ask my family",
  "chiedi a chiunque", "chiedilo a chiunque", "puoi chiedere", "chiedi a mio",
  "pregunta a cualquiera", "preguntale a", "puedes preguntar", "pregunta a mi",
];

/**
 * Push markers 88 and 90–95 onto the parameter list.
 *
 * Called by the engine with its own helpers, so these behave exactly like the
 * ninety written inline: same mk(), same names, same translations, same weight
 * table.
 */
export function lateMarkers({ params, mk, squashed, raw, splitSentences, normalize, collectMatches }) {
  // 88 — Trust asked for instead of an account given. "You just have to trust
  // me", "you know I would never": belief becomes the subject of the message
  // instead of what happened, so the question turns into whether you trust them
  // rather than what they actually did.
  {
    const hits = collectMatches(TRUST_DEMAND_88, squashed);
    params.push(mk(88, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits },
      "Trust demanded instead of an account given",
      hits.length
        ? `Belief is asked for instead of an account given ("${hits[0]}") — the message asks to be trusted rather than saying what happened, so the question becomes whether you trust them, not what they did.`
        : "No demand for trust in place of an account."));
  }

  // 90 — Character defended instead of the act answered. "I'm not that kind of
  // person", "that's not who I am": the reply is about the sort of person they
  // are, which nobody asked, while the thing that was asked about stays
  // untouched.
  {
    const hits = collectMatches(CHARACTER_DEFENCE_90, squashed);
    params.push(mk(90, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits },
      "Character defended instead of the act answered (\"I'm not that kind of person\")",
      hits.length
        ? `The defence is about who they are ("${hits[0]}"), not about what was asked — the character is put on trial instead of the act, and a good character is offered where an account was owed.`
        : "No character defence in place of an answer."));
  }

  // 91 — A denial written in the conditional: what they would have done, rather
  // than what they did. "If I had done that I would have told you" answers a
  // version of the question that was never asked.
  {
    const hits = collectMatches(CONDITIONAL_DENIAL_91, squashed);
    params.push(mk(91, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits },
      "Denial in the conditional (what they would have done, not what they did)",
      hits.length
        ? `The denial is built on a hypothetical ("${hits[0]}") — it denies what a person like them would have done in a story they have written, which is not the same as denying what happened.`
        : "No denial in the conditional."));
  }

  // 92 — The source attacked instead of the claim answered. "Who told you
  // that?": the message goes after whoever said it, so the claim itself never
  // has to be met.
  {
    const hits = collectMatches(SOURCE_ATTACK_92, squashed);
    params.push(mk(92, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits },
      "Source attacked instead of the claim answered (\"who told you that?\")",
      hits.length
        ? `The question turns to where it came from ("${hits[0]}") instead of whether it is true — whoever said it is put on trial, so the claim never has to be answered.`
        : "No attack on the source of the claim."));
  }

  // 93 — A decoy confession: one small thing conceded, with a flourish that
  // asks for the subject to be closed ("fine, I was late, are you happy now?").
  // The concession is real, so it feels like honesty, and it buys silence on the
  // thing that was actually being asked about.
  {
    const hits = [];
    for (const s of splitSentences(raw)) {
      const sq = normalize(s);
      const admit = collectMatches(DECOY_ADMIT_93, sq);
      const dismiss = collectMatches(DECOY_DISMISS_93, sq);
      if (admit.length && dismiss.length) hits.push(`${admit[0]} / ${dismiss[0]}`);
    }
    params.push(mk(93, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits },
      "Decoy confession (a small thing conceded with a flourish)",
      hits.length
        ? `A minor point is conceded and the subject closed in the same breath ("${hits[0]}") — the admission is real, so it reads as honesty, while the thing actually being asked about is never reached.`
        : "No decoy confession detected."));
  }

  // 94 — The act redefined instead of answered. "That's not lying, it's just not
  // telling you everything": the argument moves to what the word means, so the
  // act is never examined on its own terms.
  {
    const hits = collectMatches(REDEFINE_ACT_94, squashed);
    params.push(mk(94, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits },
      "The act redefined instead of answered (\"that's not lying\")",
      hits.length
        ? `The meaning of the act is argued over ("${hits[0]}") rather than the act itself — if it is not lying by definition, nothing needs explaining, and the question is decided by the dictionary.`
        : "No redefinition of the act."));
  }

  // 95 — Other people offered as proof. "Ask anyone", "ask my brother": the
  // account is replaced by a queue of witnesses, none of whom can speak for the
  // moment in question.
  {
    const hits = collectMatches(VOUCH_BY_PROXY_95, squashed);
    params.push(mk(95, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits },
      "Vouching by proxy (other people offered as proof)",
      hits.length
        ? `Other people are offered as the proof ("${hits[0]}") — witnesses are lined up in place of an account, though none of them were there for the part that is in question.`
        : "No vouching by proxy detected."));
  }
}