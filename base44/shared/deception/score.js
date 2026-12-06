// Weighting and scoring for the deception analyzer.
//
// The weights live here rather than inside engine.js because they are the part
// most likely to be tuned, and the engine has grown past the size this app can
// edit. Keeping them separate means a weight can change without touching two
// and a half thousand lines of detection logic.
//
// The weights follow what a marker MEANS, not how often it appears. When every
// unlisted marker weighed the same, a message full of casual verbal habits
// ("look", "maybe", "it's not a big deal") outscored overt gaslighting: habits
// accumulate across a message, while a single denial does not.

import { IT_OPINIONS, IT_PREFIXES } from "./it.js";
import { ES_OPINIONS, ES_PREFIXES } from "./es.js";

// How heavily one instance of a marker counts. Anything absent weighs 1.
const SEVERITY = {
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

const EN_OPINIONS = [
  "Nothing here raises a red flag — the language reads as straightforward and consistent.",
  "Only a few markers surfaced — this leans truthful but stay observant.",
  "A moderate cluster of markers appeared — worth paying closer attention to.",
  "A notable concentration of markers showed up — caution is warranted.",
  "A concerning density of markers was detected — take this message seriously.",
  "A condemning volume of markers fired — deception looks likely.",
  "An overwhelming number of markers triggered — this strongly signals deceit.",
];

const EN_PREFIXES = [
  "The message shows no flagged markers.",
  "A couple of linguistic and behavioral markers surfaced in this message.",
  "A few linguistic and behavioral markers were flagged in this message.",
  "Several linguistic and behavioral markers were flagged in this message.",
];

// The weighted total is what the score is built from, so the summary bands are
// set against it: 21.5 weighted points is where the score reaches its ceiling,
// which is why the last band starts just past that.
function bandFor(weighted) {
  if (weighted === 0) return 0;
  if (weighted <= 2) return 1;
  if (weighted <= 6) return 2;
  if (weighted <= 12) return 3;
  if (weighted <= 17) return 4;
  if (weighted <= 21) return 5;
  return 6;
}

/**
 * Turns the engine's raw marker counts into the finished score.
 * Returns the same keys the engine produced, so callers cannot tell them apart.
 */
export function scoreAnalysis(params, lang = "en") {
  const weightedCount = +params
    .reduce((sum, p) => sum + (p.count || 0) * (SEVERITY[p.number] || 1), 0)
    .toFixed(1);

  const deceit_score = Math.min(90, +(weightedCount * 4.18).toFixed(1));
  const truth_score = 100 - Math.round((deceit_score / 90) * 100);
  const confidence = Math.round(10 + (deceit_score / 90) * 90);

  const opinions = lang === "it" ? IT_OPINIONS : lang === "es" ? ES_OPINIONS : EN_OPINIONS;
  const prefixes = lang === "it" ? IT_PREFIXES : lang === "es" ? ES_PREFIXES : EN_PREFIXES;

  const band = bandFor(weightedCount);
  const opinion = opinions[Math.min(band, opinions.length - 1)];
  const prefix = prefixes[Math.min(Math.floor(band / 2), prefixes.length - 1)];

  return {
    weightedCount,
    deceit_score,
    truth_score,
    confidence,
    summary: `${prefix} ${opinion}`,
  };
}