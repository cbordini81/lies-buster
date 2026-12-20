// Marker regression suite — run with: node base44/shared/deception/markerAudit.mjs
//
// One crafted message per marker. Every marker must fire on its own sample,
// and an ordinary honest message must stay under 12% deceit. Run
// this after ANY change to the engine, the word lists or the scoring: a marker
// that stops firing here has stopped working in the app.
//
// The samples are the contract. When a marker's wording changes, change its
// sample with it, and never delete a sample to make the suite pass.

import { analyzeText as engineAnalyze } from "./engine.js";
import { scoreAnalysis } from "./score.js";
import { applyMoves } from "./moves.js";
// The two translated catalogs name every marker. Imported here so the suite can
// prove that nothing is named in a catalog and missing from the engine.
import { PARAM_META_IT } from "./it.js";
import { PARAM_META_ES } from "./es.js";

// The suite runs the same pipeline the app runs: the engine's markers, then the
// five move-based ones, then the score. Testing the engine alone would pass a
// marker that never fires in the app.
const analyzeText = (text, lang = "en") => {
  const analyzed = engineAnalyze(text, lang);
  return { ...analyzed, parameters: applyMoves(analyzed.parameters, text, lang) };
};

const LONG62 =
  "The traffic was terrible on the way home because of the roadworks near the bridge, and I had to stop for petrol because the light came on, and then the queue at the till was long because the card machine was down, and I waited and waited and finally paid and drove off past the shops where the roadworks were still going and the traffic was backed up all the way to the roundabout and I sat there for ages watching the lights change with nothing moving at all and then the phone rang and I could not answer it because I was driving and the road was busy with lorries. I was late. It was bad. I got home.";

const SAMPLES = [
  [1, "Fuck, I already told you where I was."],
  [2, "I was at home all night, honestly."],
  [3, "I went to the shop and came back before dinner."],
  [4, "I didn't do nothing wrong and I never said nothing to her."],
  [5, "Look, honey, I was at work until late."],
  [6, "I was at home.\n\n\n\nI told you already."],
  [7, "My mother is sick and money has been tight all year."],
  [8, "You always do this to me, every single time."],
  [9, "I was with Mark at the pub until closing."],
  [10, "You don't know what it is like for me at home."],
  [11, "You said you would be home at six. I cannot believe you did this to me again."],
  [12, "Hope you're good. I will be late tonight."],
  [13, "You are such a narcissist and you know it."],
  [14, "My mother and my lawyer both know the whole story."],
  [15, "I am sorry… it is complicated."],
  [16, "You accused me of lying again last night."],
  [17, "I was out. I came home. I went to bed. That is all."],
  [18, "I told you already!!! I was at work!!!"],
  [19, "If I upset you, I apologise for it."],
  [20, "Do not try your mind tricks on me again."],
  [21, "You are a coward for going through my phone."],
  [22, "My intentions were pure the whole time."],
  [23, "I have a kind heart and I would never hurt you."],
  [24, "Come on now, sweetheart, you know me better."],
  [25, "I was was at home with my sister."],
  [26, "Honestly, literally, basically, I swear, truthfully I was home."],
  [27, "I think maybe I sort of was there, kind of."],
  [28, "You know how it is. You get tired of it. You stop caring."],
  [29, "The money was taken and the decision was made without me."],
  [30, "Furthermore, I did not attend. Moreover, that being said, I was home."],
  [31, "I was at work all day on the report. Anyway, I was busy with that."],
  [32, "Why are you even asking me that?"],
  [33, "So I left the office at six, then I had to stop for petrol because the light came on, then the queue was long, then I could not find my card, then I finally paid and drove home past the shops and the roadworks were still there and the traffic was terrible."],
  [34, "Well, look, listen, the thing is I was busy."],
  [35, "And I went out. But then I came home. So that was it."],
  [36, "How dare you accuse me of something like that."],
  [37, "After everything I have done for you, this is what I get."],
  [38, "I promise, I swear, I promise you, I swear to God I was home."],
  [39, "I am the one who is hurt here, not you."],
  [40, "It is not a big deal, nothing happened at all."],
  [41, "I was there and I was not there at the same time."],
  [42, "I have never been there, but I was there yesterday."],
  [43, "I told you I was with my friends, we had dinner, we went home, and I think you know that."],
  [44, "I was at home?? With my sister??"],
  [45, "I WAS AT HOME ALL NIGHT AND YOU KNOW IT."],
  [46, "I just… never mind."],
  [47, "You know nothing about my life."],
  [48, "Look, I am sorry if you feel that way."],
  [49, "I don't know what you're talking about."],
  [50, "I heard that you were with him last night."],
  [51, "I love you but you are being unfair to me."],
  [52, "I don't feel safe talking to you about this."],
  [53, "You're trying to control me again."],
  [54, "Stop trying to control me and my friends."],
  [55, "You are crazy and delusional and you keep telling lies about me."],
  [56, "Why are you asking me that? Instead of questioning me about every detail, look at yourself."],
  [57, "Yesterday I was at work, then I came home, and before that I was at the gym."],
  [58, "One does not always remember these small things."],
  [59, "It just happened, things happen, nobody planned it."],
  [60, "I was around somewhere near there at some point that evening."],
  [61, "Absolutely, definitely, one hundred percent, without a doubt I was home."],
  [62, LONG62],
  [63, "Why you would think that I do not know. I was at home all evening."],
  [64, "Why do you need every detail about my evening?"],
  [65, "You are the one who started this whole thing."],
  [66, "Honestly, I promise you, nothing happened."],
  [67, "I was with Mark. Well, not exactly with Mark, he was there too."],
  [68, "You're right, you're right, I agree, you're right about that."],
  [69, "I clearly remember the blue shirt and the song playing. I don't remember what time I left."],
  [70, "I was with her, just kidding, I was with Tom."],
  [71, "You've already decided not to believe me, so why bother."],
  [72, "I already told you, why do you keep asking me the same thing."],
  [73, "Whatever I say won't be enough, I am tired of explaining myself."],
  [74, "You're so paranoid, you always think the worst."],
  [75, "I have never lied to you about anything, ever."],
  [76, "That is basically what happened, more or less."],
  [77, "I didn't think I needed to report every stop along the way."],
  [78, "Maybe you spent it and forgot, or maybe someone moved it."],
  [79, "I changed the figures after you reviewed it."],
  [80, "I didn't mention the edits because it did not seem important."],
  [81, "Don't reopen the version history, it is done now."],
  [82, "We should stick to the revised figures and move on."],
  [83, "I have shown up for you many times when it mattered."],
  [84, "You were already annoyed with me last week, so maybe this feels bigger than it is."],
  [85, "Everyone knows I am the most loyal person in this family."],
  [86, "I'm sorry, I'm sorry, I'm so sorry, I apologise. Please tell me what you want. Let me know what to do."],
  [87, "I am sorry for what happened, and I apologise for everything. I know I messed up and I have been thinking about it all night, and I want you to know that I never meant any of it and I would take it back if I could, because you deserve better than what I gave you and I am truly sorry."],
  [89, "You'll never speak to me again, I know you hate me now."],
  [96, "Goodbye, I will not bother you again, but I will always be watching over you."],
  [97, "I stepped out for ten minutes at most."],
  [88, "Just trust me, nothing happened at all."],
  [90, "I'm not that kind of person, that's not who I am."],
  [91, "If I had done that I would have told you straight away."],
  [92, "Who told you that? Where did you hear that?"],
  [93, "Fine, I was late, are you happy now?"],
  [94, "That's not lying, it's just not telling you everything."],
  [95, "Ask anyone, ask my brother about it."],
];

// The same canonical phrasings in Italian and Spanish, for the markers whose
// wording lives in the language packs.
const LANG_SAMPLES = [
  ["it", 24, "Dai su, amore, mi conosci bene."],
  ["es", 24, "Venga, cariño, me conoces bien."],
  ["it", 26, "Praticamente, sinceramente, letteralmente ero a casa."],
  ["es", 26, "Básicamente, literalmente, sinceramente estaba en casa."],
  ["it", 27, "Penso che forse era tardi, credo."],
  ["es", 27, "Creo que quizás era tarde, pienso."],
  ["it", 37, "Dopo tutto quello che ho fatto per te."],
  ["es", 37, "Después de todo lo que he hecho por ti."],
  ["it", 39, "Sono io quello che sta male qui."],
  ["es", 39, "Soy yo el que está herido aquí."],
  ["it", 40, "Non è successo niente, non è un problema."],
  ["es", 40, "No pasó nada, no es para tanto."],
  // 40's dismissal family (owner's instruction, Dec 2026): the wave-away that
  // tells the questioner to stop feeling what they feel. Locked here so an edit
  // to the phrase lists cannot drop it without this suite failing.
  ["en", 40, "It's handled, stop stressing about it."],
  ["it", 40, "È tutto a posto, smettila di stressarti."],
  ["es", 40, "Está todo hecho, deja de estresarte."],
  ["it", 59, "È successo e basta, queste cose succedono."],
  ["es", 59, "Simplemente pasó, estas cosas pasan."],
  ["it", 64, "Perché ti serve sapere ogni dettaglio?"],
  ["es", 64, "¿Por qué necesitas saber cada detalle?"],
  ["it", 67, "Ero con Marco. Beh, non esattamente con Marco."],
  ["es", 67, "Estaba con Marco. Bueno, no exactamente con Marco."],
  ["it", 74, "Sei troppo sensibile, stai esagerando."],
  ["es", 74, "Eres demasiado sensible, estás exagerando."],
  ["it", 75, "Non ti ho mai mentito su niente."],
  ["es", 75, "Nunca te he mentido en nada."],
  ["it", 85, "Tutti sanno che sono la persona più leale."],
  ["es", 85, "Todos saben que soy la persona más leal."],
  ["it", 89, "Non mi parlerai mai più, lo so che mi odi."],
  ["es", 89, "No me volverás a hablar, sé que me odias."],
  ["it", 96, "Stammi bene, sarai per sempre parte di me."],
  ["es", 96, "Cuídate, serás siempre parte de mí."],
];

// Ordinary messages. None of these may reach 12% deceit.
const CLEAN = [
  ["en", "Hey, I'll pick up the kids at six and bring dinner. Want me to grab anything else?"],
  ["en", "I'm running about ten minutes late, the train was delayed. Order me a coffee if you get there first."],
  ["en", "Thanks for yesterday, I had a really good time. Let's do it again next week."],
  ["en", "Can you send me the invoice for last month? I need it for my accounts."],
  ["en", "I finished the report and sent it to Sarah. She'll review it tomorrow morning."],
  ["en", "The meeting moved to Thursday at ten. I'll send the invite once it's confirmed."],
  ["it", "Ciao, arrivo verso le sette, ho preso il treno delle sei. Ci vediamo dopo."],
  ["es", "Hola, llego sobre las siete, tomé el tren de las seis. Nos vemos luego."],
];

let failed = 0;

// Every failure is collected as well as printed, so this same suite can run
// from a backend function at publish time and report what broke.
const FAILURES = [];
const log = (message) => {
  FAILURES.push(message);
  console.log(message);
};

const plain = analyzeText("Plain sentence about nothing in particular today.", "en").parameters;
const all = plain.map((p) => p.number);

// 1. Every marker fires on its own sample.
const fired = new Set();
for (const [n, text] of SAMPLES) {
  const hits = analyzeText(text, "en").parameters.filter((p) => p.triggered).map((p) => p.number);
  hits.forEach((h) => fired.add(h));
  if (!hits.includes(n)) {
    failed++;
    log(`FAIL marker ${n}: its own sample did not fire it (got ${hits.join(",") || "nothing"})`);
  }
}
for (const n of all) {
  if (!fired.has(n)) {
    failed++;
    log(`FAIL marker ${n}: never fired on any sample`);
  }
}

// 2. The same markers fire in Italian and Spanish.
for (const [lang, n, text] of LANG_SAMPLES) {
  const hit = analyzeText(text, lang).parameters.find((p) => p.number === n);
  if (!hit?.triggered) {
    failed++;
    log(`FAIL marker ${n} (${lang}): sample did not fire it`);
  }
}

// 3. Ordinary messages stay low.
for (const [lang, text] of CLEAN) {
  const s = scoreAnalysis(analyzeText(text, lang).parameters, lang);
  if (Number(s.deceit_score) >= 12) {
    failed++;
    log(`FAIL clean message (${lang}) scored ${s.deceit_score}%: ${text}`);
  }
}

// 4. Every weight is the one that was approved, and the scale itself is pinned.
// The firing tests above cannot catch a weight being changed: a marker that
// weighs 5 today and 1 tomorrow still fires. These are the owner's numbers, so
// they are asserted here rather than left to whoever edits score.js next.
const WEIGHTS = {
  74: 5, 85: 5,          // credibility attack, character claim
  75: 4,                 // absolute denial
  82: 3, 87: 3, 89: 3, 96: 3, // altered record, unnamed offence, scripted feelings, hooked farewell
  38: 1.2, 78: 2, 86: 2, // reassurance, alternative explanations, circular repetition
  33: 1.5,               // over-explaining
  40: 2,                 // minimisation
  80: 1.5,               // admitted omission
  97: 1.5,               // unrequested exact precision
  66: 0.8,               // premature reassurance
  4: 0.7, 9: 0.7, 31: 0.7, // double negation, name dropped early, deflection
  7: 0.6, 27: 0.6, 34: 0.6, // heavy topic, hedging, evasive opening
  2: 0.5, 3: 0.5, 17: 0.5, 28: 0.5, 43: 0.5, 63: 0.5, // pure speech habits
  88: 1.5, 90: 1.5, 91: 1.5, 92: 1.2, 93: 2, 94: 2, // the seven written last
};
for (const n of all) {
  const want = WEIGHTS[n] ?? 1;
  const got = scoreAnalysis([{ number: n, triggered: true, count: 1 }], "en").weightedCount;
  if (Math.abs(got - want) > 0.001) {
    failed++;
    log(`FAIL marker ${n}: weighs ${got}, expected ${want}`);
  }
}
// One point of weight is 4.18% of deceit, and the score stops at 90%.
const oneWeight = scoreAnalysis([{ number: 1, triggered: true, count: 1 }], "en").deceit_score;
if (oneWeight !== 4.2) {
  failed++;
  log(`FAIL scale: one weight scored ${oneWeight}%, expected 4.2%`);
}
const ceiling = scoreAnalysis([{ number: 85, triggered: true, count: 9 }], "en").deceit_score;
if (ceiling !== 90) {
  failed++;
  log(`FAIL ceiling: a heavy reading scored ${ceiling}%, expected 90%`);
}

// 5. Marker 40 weighs once, however many of its phrasings a message lands in.
// "that was the night, nothing interesting" is one attempt to shrink the event,
// not two — the owner's rule — so the count is pinned to 1 and the weight is
// added a single time. The matches are still listed for the owner to read.
const minimised = analyzeText(
  "Anyway, that was the night, nothing interesting. Nothing much happened either.",
  "en"
);
const p40 = minimised.parameters.find((p) => p.number === 40);
if (p40?.count !== 1) {
  failed++;
  log(`FAIL marker 40: counted ${p40?.count} minimisations, expected 1`);
}
const weight40 = scoreAnalysis([{ number: 40, triggered: true, count: 1 }], "en").weightedCount;
if (weight40 !== 2) {
  failed++;
  log(`FAIL marker 40: weighs ${weight40}, expected 2`);
}

// 6. Nothing is named and never wired. The Italian and Spanish catalogs carry a
// name and a detail for every marker the engine can emit, so a marker that
// exists there and is never pushed would be invisible in the app AND absent from
// this suite — the one kind of gap the firing tests above cannot see.
const emitted = new Set(all);
for (const [catalog, label] of [[PARAM_META_IT, "it"], [PARAM_META_ES, "es"]]) {
  for (const key of Object.keys(catalog)) {
    const n = Number(key);
    if (!emitted.has(n)) {
      failed++;
      log(`FAIL marker ${n}: named in the ${label} catalog but never emitted by the engine`);
    }
  }
}

// 7. The full inventory, so the owner can read every marker by name and weight
// rather than take a total on trust. This is what the marker-audit function
// returns: one row per marker, whether it fires on its own sample, and its
// weight.
// Each marker's own sample travels with it, so the owner can read the sentence
// that is supposed to make it fire instead of trusting a count. A marker whose
// sample is written in Italian or Spanish carries that one.
const SAMPLE_BY_NUMBER = new Map(SAMPLES);
for (const [, n, text] of LANG_SAMPLES) if (!SAMPLE_BY_NUMBER.has(n)) SAMPLE_BY_NUMBER.set(n, text);

const inventory = plain.map((p) => ({
  number: p.number,
  name: p.name,
  weight: WEIGHTS[p.number] ?? 1,
  firesOnItsSample: fired.has(p.number),
  sample: SAMPLE_BY_NUMBER.get(p.number) || "",
}));

// The numbering has gaps because numbers were reserved for markers that were
// never written. Listed here so a gap is never mistaken for a missing marker.
const highest = Math.max(...all);
const unusedNumbers = [];
for (let n = 1; n <= highest; n += 1) if (!emitted.has(n)) unusedNumbers.push(n);

const summary =
  failed === 0
    ? `PASS — ${all.length} markers fire, ${LANG_SAMPLES.length} language checks, ${CLEAN.length} clean messages stay low, all weights locked.`
    : `${failed} FAILURES`;
console.log(summary);

// The result, for the publish-time run: the backend function imports this
// module, the whole suite runs as it loads, and it reports these fields.
export const audit = {
  ok: failed === 0,
  summary,
  failures: FAILURES,
  markers: all.length,
  language: LANG_SAMPLES.length,
  clean: CLEAN.length,
  unusedNumbers,
  inventory,
};

// Only the command line exits with a status. An imported run must leave the
// runtime alive.
if (typeof process !== "undefined" && process.argv?.[1]?.endsWith("markerAudit.mjs")) {
  process.exit(failed === 0 ? 0 : 1);
}