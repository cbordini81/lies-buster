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
  // Shrinking the event itself to an empty non-event ("nothing planned", "it
  // was nothing", "that's all it was") — the concern is answered by making the
  // thing small rather than by accounting for it.
  "nothing planned", "nothing was planned", "nothing going on", "nothing was going on",
  "nothing to it", "thats all it was", "that is all it was", "nothing more than that",
  "niente di programmato", "non era niente", "tutto qui", "niente di che",
  "nada planeado", "no era nada", "nada mas que eso", "nada del otro mundo",
];

// 64 — Challenging the right to ask at all ("why do you need every detail",
// "why does it matter"). Distinct from 72 (objecting to being asked again):
// this one questions why the question exists, not how often it was put.
export const CONTROL_64_EXTRA = [
  "why do you need every detail", "why do you need all the details",
  "why do you need to know", "why do you need that",
  "why does it matter", "why does that matter",
  "why is that important", "why is that relevant", "why do you care",
  "what does that have to do with", "what difference does it make",
  "perche ti serve ogni dettaglio", "perche ti serve sapere", "perche devi sapere",
  "perche ti importa", "che importanza ha", "che differenza fa",
  "por que necesitas cada detalle", "por que necesitas saber", "por que tienes que saber",
  "por que te importa", "que importancia tiene", "que diferencia hace",
];

// 59 — The encounter itself framed as something that simply occurred ("we just
// ran into each other", "it wasn't planned"), leaving no one who chose it.
export const RESPONSIBILITY_59_EXTRA = [
  "just ran into each other", "just bumped into each other", "just ran into one another",
  "just happened to run into", "just happened to bump into", "we just happened to",
  "it wasnt planned", "it was not planned", "wasnt planned at all",
  "ci siamo solo incontrati", "ci siamo incontrati per caso", "per puro caso",
  "non era programmato", "non era previsto",
  "solo nos encontramos", "nos encontramos por casualidad", "de puro casual",
  "no estaba planeado", "no estaba previsto",
  // The event framed as something that simply occurred, in the forms it is
  // actually spoken in.
  "e successo e basta", "e solo successo", "queste cose succedono",
  "succedono queste cose", "sono cose che succedono",
  "estas cosas pasan", "solo paso", "fue algo que paso", "son cosas que pasan",
];

// 67 — Correcting the sentence just spoken ("I was with him. Well, not exactly
// with him"). The retraction is the marker: the story is edited as it is told.
export const NARRATIVE_EDITS_67_EXTRA = [
  "not exactly", "not really",
  "let me clarify", "to be precise", "scratch that", "ill rephrase",
  "non esattamente", "beh non esattamente", "non proprio", "mi spiego meglio",
  "per essere precisi", "mi correggo subito",
  "no exactamente", "bueno no exactamente", "no del todo", "me explico mejor",
  "para ser precisos", "me corrijo",
];

// 74 — Framing the accusation itself as the questioner's own habit ("you
// always do this"), which attacks the asking instead of answering it.
export const CREDIBILITY_ATTACK_74_EXTRA = [
  "you always do this", "you always do that", "youre always doing this",
  "you always do the same", "you do this every time", "you always think the worst",
  "you always assume", "you always jump to", "lo fai sempre", "fai sempre cosi",
  "siempre haces lo mismo", "siempre haces esto", "siempre piensas lo peor",
  // Telling someone their reaction is the problem, not the claim they raised.
  "youre so paranoid", "you are so paranoid", "youre just paranoid", "so paranoid",
  "youre so suspicious", "you are so suspicious", "youre too suspicious",
  "youre overreacting", "you are overreacting", "youre over reacting",
  "youre being dramatic", "youre too sensitive", "youre being too sensitive",
  "youre so sensitive", "stop being so sensitive", "youre imagining things",
  "youre being paranoid", "stai esagerando", "sei troppo sensibile",
  "estas exagerando", "eres demasiado sensible", "estas siendo dramatico",
];

// 31 — Changing the subject away from the thing that was asked ("anyway, I was
// working the whole day"), so the question is left where it fell.
// Two kinds: phrases that deflect wherever they appear, and the everyday pivot
// words ("anyway", "whatever") which only count when they open a later sentence
// — that is the subject being changed mid-answer, not a message that happens to
// start with "Anyway, see you at seven."
const DEFLECTION_STRONG_31 = [
  "any way you look", "moving on", "long story short", "like i said", "as i said",
  "doesnt matter", "never mind that", "come dicevo", "lasciamo perdere",
  "como te decia", "olvidalo",
];
const DEFLECTION_PIVOT_31 = [
  "anyway", "anyways", "whatever", "comunque", "in ogni caso", "vabbe",
  "de todos modos", "en fin", "da igual",
];

export function deflectionHits(base, raw, squashed, sentences, normalize) {
  const strong = [...base, ...DEFLECTION_STRONG_31].filter((d) => squashed.includes(normalize(d)));
  const pivots = DEFLECTION_PIVOT_31.filter((d) => narrativeEditLater(sentences, [d], normalize));
  return [...strong, ...pivots];
}

// 67 — One correction is enough when it lands after the first sentence: the
// story has been stated, and then it is edited ("my phone died. Actually I left
// it in the car"). A correction in the opening words is how plenty of honest
// messages start, so only a later one counts on its own.
// A correction rarely opens a sentence on its own word: it comes behind the
// speaker's own filler ("Well, not exactly with Mark"). The filler is stepped
// over before the sentence is tested, so the retraction is still recognised.
const EDIT_FILLERS = /^(well|okay|ok|so|look|listen|no|um|uh|hmm|right)\s+/;

// ─── Full-form variants ──────────────────────────────────────────────────────
// The matcher folds the message by stripping apostrophes, so a list written with
// contractions ("after everything ive done") silently missed the way people
// actually type the same line out in full ("after everything I have done"). Each
// list below supplies the full-form spellings of a marker's own canonical
// example, so the phrase fires whichever way it is written.

// 37 — guilt-tripping.
export const GUILT_37_FULL = [
  "after everything i have done", "after all i have done",
  "after everything i did", "after all i did",
  "after everything i have done for you", "after all i have done for you",
  "i guess i am the bad guy", "fine i am the bad guy", "i am always the bad guy",
  "i guess i am the villain", "i am the villain here",
  // Spanish: the present perfect, which is how the line is usually said.
  "despues de todo lo que he hecho", "despues de todo lo que he hecho por ti",
  "despues de todo lo que hice por ti", "siempre soy yo el malo",
];

// 39 — victim positioning.
export const VICTIM_39_FULL = [
  "i am the one who is hurt", "i am the one who got hurt",
  "i am the one who was hurt", "i am the one suffering",
  "i am the one being hurt", "i am hurt here", "i am the injured party",
  "i am the victim",
  // Italian and Spanish full forms of the same claim.
  "sono io quello che sta male", "sono io che sto male", "sto male io qui",
  "sono io quello che e ferito", "il ferito sono io",
  "soy yo el que esta herido", "soy yo el herido", "el herido soy yo",
  "soy yo el que esta sufriendo", "el que sufre soy yo",
];

// 76 — the summary that closes the account down.
export const VAGUE_CLOSURE_76_FULL = [
  "that is basically what happened", "that is pretty much what happened",
  "that is basically it", "that is pretty much it", "that is about it",
  "that was pretty much it", "that was basically it",
  "that is all that happened", "nothing else happened",
  "nothing else really happened",
];

// 85 — a practical question recast as a verdict on the writer's character.
export const CHARACTER_CLAIM_85_EXTRA = [
  "everyone knows i am", "everyone knows im", "everybody knows i am",
  "everybody knows im", "anyone who knows me", "ask anyone who knows me",
  "you know what kind of person i am", "you know the kind of person i am",
  "i am the most loyal", "im the most loyal", "i have always been loyal",
  "i am a good person", "im a good person",
  "that is not who i am", "thats not who i am",
  "i am not that kind of person", "im not that kind of person",
  "i would never do that to anyone",
  // The same claim in Italian and Spanish.
  "tutti sanno che sono", "tutti sanno chi sono", "lo sanno tutti che sono",
  "sono la persona piu leale", "sono una persona leale", "non sono quel tipo di persona",
  "sai che tipo di persona sono", "chiedilo a chiunque mi conosce",
  "todos saben que soy", "todos saben quien soy", "lo sabe todo el mundo",
  "soy la persona mas leal", "soy una persona leal", "no soy ese tipo de persona",
  "sabes que tipo de persona soy", "preguntale a cualquiera que me conozca",
];

export function narrativeEditLater(sentences, list, normalize) {
  return sentences.slice(1)
    .map((sentence) => normalize(sentence))
    .some((sentence) => {
      const stripped = sentence.replace(EDIT_FILLERS, "");
      return list.some((word) => sentence.startsWith(word + " ") || stripped.startsWith(word + " "));
    });
}

// 40 — The night itself waved away as uninteresting ("that was the night,
// nothing interesting"). The concern is answered by making the whole evening
// dull rather than by accounting for it.
export const MINIMIZATION_40_EXTRA2 = [
  "nothing interesting", "nothing interesting happened", "nothing much happened",
  "nothing much going on", "that was the night", "that was the whole night",
  "that was my night", "nothing to report", "nothing worth reporting",
  "niente di interessante", "non e successo niente di interessante",
  "quella era la serata", "nada interesante", "no paso nada interesante",
  "esa fue la noche",
];

// 40 — The wave-away that tells the questioner to stop feeling what they feel
// ("stop stressing about it", "calm down"). The owner named this one herself:
// "It's handled, stop stressing about it" is a dismissal of the concern, not an
// answer to it, and it belongs to minimisation. Bare "don't worry" is left out
// on purpose — ordinary kindness says it too, and the marker weighs 1.5.
export const MINIMIZATION_40_DISMISSAL = [
  "stop stressing", "stop worrying", "dont stress", "why are you stressing",
  "stressing over nothing", "nothing to stress about", "nothing to worry about",
  "nothing to be worried about", "calm down", "you need to calm down",
  "dont get worked up", "youre getting worked up", "youre working yourself up",
  "smettila di stressarti", "smettila di preoccuparti", "non stressarti",
  "non agitarti", "smettila di agitarti", "stai calmo", "stai calma", "calmati",
  "niente di cui preoccuparsi", "ti stai agitando",
  "deja de estresarte", "deja de preocuparte", "deja de agobiarte",
  "no te estreses", "no te agobies",
  "no te pongas asi", "calmate", "tranquilizate",
  "te estas poniendo nervioso", "nada de que preocuparse",
  "no hay nada de que preocuparse",
];

// 38 — Reassurance offered as a character reference rather than a fact ("you
// know I would tell you if something was going on"). Distinct from the swearing
// forms in the base list: here the promise is vouched for by knowing the
// writer, so nothing about the evening is actually answered.
export const REASSURANCE_38_VOUCH = [
  "you know i would tell you", "you know id tell you",
  "you know i would have told you", "you know id have told you",
  "if something was going on i would tell you", "if anything was going on i would tell you",
  "if something happened i would tell you", "you know i tell you everything",
  "you know i would say something", "you know me i would tell you",
  "sai che te lo direi", "sai che ti direi tutto", "te lo direi se succedesse qualcosa",
  "se ci fosse qualcosa te lo direi", "sai che te lo dico sempre",
  "sabes que te lo diria", "sabes que te digo todo", "te lo diria si pasara algo",
  "si hubiera algo te lo diria", "sabes que siempre te lo digo",
];

// The covert-manipulation trio's own wordings, moved here from the engine so
// that file stays within the size this app can edit. They are plain data and
// are imported back by the markers that use them.

// 87 — wording that admits wrongdoing in the abstract.
export const UNNAMED_OFFENSE_87 = [
  "what i did to you", "what i did", "everything i did", "all the things i did",
  "the things i did", "how i treated you", "the way i treated you",
  "the mistakes i made", "i made mistakes", "i messed up", "i was wrong",
  "my fault", "i've blamed myself", "i blamed myself", "i ruined everything",
  "i ruined us", "i destroyed everything", "i destroyed us", "i hurt you",
  "quello che ho fatto", "come ti ho trattato", "ho sbagliato",
  "gli errori che ho fatto", "mi sono rovinato", "lo que hice",
  "como te trate", "me equivoque", "los errores que cometi", "te lastime",
];

// A named act, which makes the admission answerable and is therefore not the
// unnamed-offense pattern at all.
export const NAMED_ACT_87 = /\b(i |ho |he )?(lied|lie|cheated|betrayed|hid|stole|deleted|withheld|omitted|mentito|tradito|nascosto|rubato|cancellato|menti|tradite|escondi|robe|borre)\b/;

// 89 — predictions of what the other person feels, decided or will do.
export const VICTIM_SCRIPT_89 = [
  "you'll never", "you will never", "you'll always", "you'll hate",
  "you'll forget", "you'll move on", "you'll be fine", "you'll find someone",
  "you have let me go", "you've let me go", "i know you", "you probably hate",
  "you probably think", "you must hate", "you don't want", "you don't care",
  "you never loved", "you stopped loving", "you made your choice",
  "non mi parlerai", "mi odierai", "mi hai gia", "lo so che", "ormai mi hai",
  "no me volveras", "me odiaras", "ya me has", "se que ya", "ya me dejaste", "me has dejado", "se que me odias", "se que me vas a odiar", "se que ya no me quieres",
];

// 96 — the two halves of a farewell that keeps a hook.
export const CLOSURE_96 = [
  "take care", "goodbye", "good bye", "best of luck", "good luck",
  "farewell", "this is the last time", "i won't contact you again",
  "i will not contact you again", "last message",
  "abbia cura di te", "abbi cura di te", "stammi bene", "addio", "in bocca al lupo", "buona fortuna",
  "cuidate", "adios", "buena suerte",
];

export const PERMANENCE_96 = [
  "forever", "always", "for always", "eternity", "eternally",
  "per sempre", "sempre", "eternamente", "para siempre", "siempre",
];

// 97 — An exact figure offered unasked, as proof ("ten minutes at most",
// "twenty minutes tops"). The number is precise in a way nobody asked for, and
// the precision is doing the work of credibility: a rehearsed figure reads as
// an alibi rather than as an answer. Two shapes, because both are how people
// say it — the qualifier before the quantity and after it.
const PRECISION_97_UNITS =
  "seconds?|secs?|minutes?|mins?|hours?|hrs?|days?|weeks?|blocks?|miles?|metres?|meters?|steps?|drinks?|pounds?|dollars?|bucks?|euros?|secondi|minuti|ore|giorni|metri|passi|minutos|horas|dias|metros|pasos";

const PRECISION_97_QUALIFIER =
  "at most|at the most|tops|max|maximum|no more than|not more than|exactly|precisely|al massimo|non piu di|esattamente|precisamente|como mucho|como maximo|no mas de|exactamente";

// The numbers are spelled out in all three languages, because "dieci minuti al
// massimo" and "diez minutos como mucho" are the same claim as the English one.
const PRECISION_97_NUMBER =
  "\\d+|a|an|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|hundred|un|una|uno|due|tre|quattro|cinque|dieci|undici|dodici|quindici|venti|trenta|quaranta|cinquanta|dos|tres|cuatro|cinco|diez|once|doce|quince|veinte|treinta|cuarenta|cincuenta";

export const PRECISION_97_BEFORE = new RegExp(
  `\\b(?:${PRECISION_97_QUALIFIER})\\s+(?:${PRECISION_97_NUMBER})\\s+(?:${PRECISION_97_UNITS})\\b`,
  "g"
);

export const PRECISION_97_AFTER = new RegExp(
  `\\b(?:${PRECISION_97_NUMBER})\\s+(?:${PRECISION_97_UNITS})\\s+(?:${PRECISION_97_QUALIFIER})\\b`,
  "g"
);