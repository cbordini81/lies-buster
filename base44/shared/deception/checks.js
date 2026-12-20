// The names a reading is shown by.
//
// The engine has ninety markers, and most of them are grammar: "I" in the first
// six words, a past-tense verb early, a name dropped early. They are useful
// internally — they feed the score — but they are not evidence a person can act
// on, and shown in a share sheet they are worse than nothing: they fire on
// almost every sentence a human writes, so three of five messages "triggered"
// and the reader learned nothing.
//
// What a person can act on is the behaviour: gaslighting, blame-shifting,
// minimising, inventing alternative explanations. Those are what this maps to,
// in the words people actually use, most damning first.

const LABELS = {
  1: "Swearing in the opening",
  11: "Dismissive phrasing",
  13: "Naming narcissism",
  36: "Feigned indignation",
  37: "Guilt-tripping",
  38: "Over-asserting honesty",
  39: "Playing the victim",
  40: "Minimising the concern",
  49: "Playing dumb",
  51: "Affection used as a lever",
  53: "Reframing scrutiny as control",
  54: "Reframing scrutiny as control",
  56: "Deflecting the question",
  58: "Distancing from their own actions",
  59: "Avoiding responsibility",
  64: "Controlling the conversation",
  65: "Blame reversal",
  66: "Reassurance before it was asked for",
  69: "Selective memory",
  70: "Hiding behind a joke",
  71: "Disbelief reversal",
  72: "Resisting the question",
  73: "Answer futility",
  74: "Attacking your credibility",
  75: "Blanket denial",
  76: "Vague timeline",
  77: "Treating a check-in as unreasonable",
  78: "Inventing alternative explanations",
  79: "Changing the record unannounced",
  80: "Withholding by omission",
  81: "Burying the record",
  82: "Proceeding on the altered version",
  83: "Past favours as leverage",
  84: "Blaming your earlier mood",
  85: "Turning this into a character verdict",
  86: "Circling the same ground",
  87: "Admitting wrong without naming it",
  88: "Asking to be trusted instead of answering",
  89: "Scripting your feelings",
  90: "Defending who they are instead of what they did",
  91: "Denying what they would have done",
  92: "Attacking where it came from",
  93: "Conceding something small with a flourish",
  94: "Redefining what lying is",
  95: "Offering other people as proof",
  96: "A goodbye that keeps a hook",
  97: "An exact figure offered unasked",
};

// Most damning first. Reality denial and credibility attacks outrank a vague
// timeline, so the three a reader is shown are the three that matter most.
const PRIORITY = [
  74, 65, 40, 75, 71, 64, 72, 78, 87, 89, 90, 92, 93, 94, 88, 91, 95, 37, 39, 38, 85, 76, 80, 79, 81, 82,
  83, 84, 86, 96, 97, 73, 77, 69, 70, 66, 59, 58, 56, 53, 54, 51, 49, 36, 13,
  11, 1,
];

/**
 * The behaviour checks a reading should be shown by, in plain words.
 * Grammar-only markers are never included, because they are not evidence.
 */
export function meaningfulChecks(params, limit = 3) {
  const fired = new Set((params || []).filter((p) => p && p.triggered).map((p) => p.number));
  const out = [];
  for (const number of PRIORITY) {
    if (!fired.has(number)) continue;
    const label = LABELS[number];
    if (!label || out.includes(label)) continue;
    out.push(label);
    if (out.length >= limit) break;
  }
  return out;
}

/** True when a marker number is a behaviour rather than a grammatical habit. */
export function isBehavioural(number) {
  return Object.prototype.hasOwnProperty.call(LABELS, number);
}