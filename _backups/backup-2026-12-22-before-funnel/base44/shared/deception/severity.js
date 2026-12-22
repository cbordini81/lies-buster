// Per-marker severity and count caps for the deception engine.
//
// This is the ONLY place a marker's weight is written. Both the engine's count
// caps and the finished score read from here, so a weight can never be tuned in
// one place and left stale in another.
//
// The weights follow what a marker MEANS, not how often it appears. When every
// unlisted marker weighed the same, a message full of casual verbal habits
// ("look", "maybe", "it's not a big deal") outscored overt gaslighting: habits
// accumulate across a message, while a single denial does not.

// How heavily one instance of a marker counts. Anything absent weighs 1.
export const SEVERITY = {
  // ── Severe: reality denial, coercive control, character defence ──────────
  // One of these outweighs a whole cluster of verbal tics, because these are
  // the markers that describe manipulation rather than nervousness.
  74: 5, // credibility attack on the questioner ("you're paranoid", "you're not well")
  75: 4, // absolute denial ("I have never lied to you about anything")
  85: 5, // character claim ("everyone knows I'm the most loyal person")
  82: 3, // pushing the altered version of events
  // 87, 89, 96 are the covert-manipulation trio: an apology that never names
  // what it apologises for, the other person's feelings written for them, and a
  // farewell that refuses to end.
  87: 3, 89: 3, 96: 3,
  78: 2, 86: 2,
  // The seven written last: the behaviours the first ninety did not name. Their
  // weights are set by hand — a defended character and a redefined act sit with
  // the middle markers, a source attack just under them, and a demand for
  // trust, a denial in the conditional and a decoy confession weigh as one
  // observation each. 95 is left at the default of one.
  88: 1, 90: 1.5, 91: 1, 92: 1.2, 93: 1, 94: 1.5,

  // ── Soft: speech habits that say nothing about intent ───────────────────
  // Held below 1 so ordinary casual speech cannot accumulate its way into a
  // high score. A hedge is worth a fraction of a denial.
  2: 0.5,  // "I" among the opening words
  3: 0.5,  // past tense in the opening
  4: 0.7,  // two negations in the opening
  7: 0.6,  // a heavy topic mentioned early
  9: 0.7,  // a name dropped early
  17: 0.5, // short sentences
  27: 0.6, // hedging ("I think", "maybe")
  28: 0.5, // generic "you"
  31: 0.7, // deflection ("anyway", "moving on")
  34: 0.6, // evasive opening ("Look…", "Well…")
  43: 0.5, // pronoun shifts
  63: 0.5, // question echoing
  66: 0.8, // premature reassurance

  // ── Middle: manipulation dressed as care ────────────────────────────────
  // Guilt-tripping leans on these two, and at weight 1 a message built almost
  // entirely from them read as less deceptive than one that was merely
  // defensive. Counted above a habit, below a denial.
  38: 1.2, // excessive reassurance ("I swear", "I would never")
  40: 2, // minimization ("it's not a big deal", "you're overreacting", "stop stressing")
  97: 1.5, // unrequested exact precision ("ten minutes at most")
  // 80 is the confession that arrives as a defence: "I didn't tell you about
  // the extra hour" admits the change was left unsaid and asks to be credited
  // for the admission. The owner weighs it with minimisation and unrequested
  // precision, above the soft habits.
  80: 1.5, // admitted omission ("I did not tell you about that")
  // 33 is the padded account: a wall of checkable detail offered as proof with
  // no denial of the act in it. The volume is the move, so it weighs with the
  // other middle markers rather than as a bare observation.
  33: 1.5, // over-explaining ("117 words of detail, no denial")
};

// How many instances a single marker may contribute. Everything else allows up
// to three; these are held lower because one occurrence is enough signal, and
// three of them let a handful of wordings swamp the score.
export const COUNT_CAP = {
  2: 1, 8: 1, 17: 1, 31: 2, 58: 1, 86: 2,
  // 28 counts any sentence mentioning "you", which on a message that addresses
  // someone directly is almost every sentence — held to one so volume alone
  // cannot carry it. 3 (a past-tense verb in the opening line) likewise weighs
  // a single hit.
  3: 1, 28: 1, 64: 2, 72: 2, 73: 2,
  // 82 and 83 read as one signal each: two instances already cover a message
  // that keeps pushing the altered version, or keeps leaning on past favours.
  82: 2, 83: 2,
  // Two scripted feelings are already the tell; a fourth adds volume, not signal.
  89: 2,
};