// Per-marker severity and count caps for the deception engine.
//
// These lived inside engine.js until that file reached the size this app can
// edit. They are data, not logic, so they belong beside the marker lists.

export const SEVERITY = {
  97: 1.5, // unrequested exact precision ("ten minutes at most")
  78: 1, 86: 2,
  // 87, 89, 96 are the covert-manipulation trio: an apology that never names
  // what it apologises for, the other person's feelings written for them, and a
  // farewell that refuses to end. Each is a loud signal in its own right.
  87: 2, 89: 2, 96: 2,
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