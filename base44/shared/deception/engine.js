// Deception analyzer — evaluates text against the marker parameters.
// Each parameter returns { number, name, triggered, detail }.
// Pure deterministic checks (word positions, phrases, punctuation patterns).
// Supports English (en), Italian (it) and Spanish (es): detection runs on all
// three languages simultaneously; display (names, details, summary) follows
// `lang`.
//
// SERVER ONLY. Imported by the deceptionAnalyze backend function. Never part of
// the client bundle — the marker lists, the severity weights and the scoring are
// the asset and must not be downloadable from the published site.

import {
  IT_CURSE_WORDS, IT_NEGATIVE_WORDS, IT_PAST_TENSE_IRREGULAR, IT_PET_NAMES,
  IT_TOPIC_WORDS_7, IT_WORDS_14, IT_PHRASES_11, IT_WORDS_15, IT_WORDS_16,
  IT_ENDERING_24, IT_QUALIFIERS_26, IT_HEDGES_27, IT_FORMAL_30, IT_DEFLECTION_31,
  IT_INDIGNATION_36, IT_GUILT_37, IT_REASSURANCE_38, IT_VICTIM_39,
  IT_MINIMIZATION_40, IT_EVASIVE_OPENINGS, IT_QUESTION_STARTERS,
  IT_CONTRADICTION_PAIRS, IT_COMMON_WORDS, IT_INVALIDATING_55,
  IT_CREDIBILITY_ATTACK_74, IT_ABSOLUTE_DENIAL_75, IT_CHARACTER_CLAIM_85,
  PARAM_META_IT, IT_OPINIONS, IT_PREFIXES,
} from "./it.js";
import { QUESTION_BACK_32, VICTIM_39_EXTRA, MINIMIZATION_40_EXTRA, CREDIBILITY_ATTACK_74_EXTRA, CONTROL_64_EXTRA, RESPONSIBILITY_59_EXTRA, NARRATIVE_EDITS_67_EXTRA, GUILT_37_FULL, VICTIM_39_FULL, VAGUE_CLOSURE_76_FULL, CHARACTER_CLAIM_85_EXTRA, MINIMIZATION_40_EXTRA2, MINIMIZATION_40_DISMISSAL, REASSURANCE_38_VOUCH, PRECISION_97_BEFORE, PRECISION_97_AFTER, UNNAMED_OFFENSE_87, NAMED_ACT_87, VICTIM_SCRIPT_89, CLOSURE_96, PERMANENCE_96, deflectionHits, narrativeEditLater } from "./extras.js";
import { SEVERITY, COUNT_CAP } from "./severity.js";
import {
  ES_CURSE_WORDS, ES_NEGATIVE_WORDS, ES_PAST_TENSE_IRREGULAR, ES_PET_NAMES,
  ES_TOPIC_WORDS_7, ES_WORDS_14, ES_PHRASES_11, ES_WORDS_15, ES_WORDS_16,
  ES_ENDERING_24, ES_QUALIFIERS_26, ES_HEDGES_27, ES_FORMAL_30, ES_DEFLECTION_31,
  ES_INDIGNATION_36, ES_GUILT_37, ES_REASSURANCE_38, ES_VICTIM_39,
  ES_MINIMIZATION_40, ES_EVASIVE_OPENINGS, ES_QUESTION_STARTERS,
  ES_CONTRADICTION_PAIRS, ES_COMMON_WORDS, ES_INVALIDATING_55,
  ES_CREDIBILITY_ATTACK_74, ES_ABSOLUTE_DENIAL_75, ES_CHARACTER_CLAIM_85,
  PARAM_META_ES, ES_OPINIONS, ES_PREFIXES,
} from "./es.js";

// ─── Merged word lists (English + Italian + Spanish) ─────────────

const CURSE_WORDS = [
  "fuck", "shit", "damn", "bitch", "bastard", "crap", "ass", "hell", "dick",
  "piss", "bloody", "bugger", "wanker", "twat", "cunt", "prick", "slut", "whore",
  ...IT_CURSE_WORDS,
  ...ES_CURSE_WORDS,
];

const NEGATIVE_WORDS = new Set([
  "not", "no", "never", "none", "nobody", "nothing", "nowhere", "neither", "nor",
  "cannot", "cant", "dont", "doesnt", "didnt", "wont", "wouldnt", "isnt", "arent",
  "wasnt", "werent", "havent", "hasnt", "hadnt", "aint", "barely", "scarcely", "hardly",
  ...IT_NEGATIVE_WORDS,
  ...ES_NEGATIVE_WORDS,
]);

const PAST_TENSE_IRREGULAR = new Set([
  "was", "were", "had", "did", "said", "went", "came", "saw", "got", "made",
  "took", "gave", "knew", "thought", "told", "found", "felt", "left", "put",
  "brought", "heard", "let", "kept", "began", "seemed", "meant", "met", "ran",
  "paid", "sat", "spoke", "stood", "taught", "won", "understood", "wrote", "read",
  "broke", "chose", "drove", "fell", "flew", "grew", "held", "hurt", "led",
  "lost", "rode", "rang", "rose", "sang", "sank", "spent", "stole", "threw",
  "woke", "wore", "built", "caught", "fought", "sent", "became", "ate", "drank",
  ...IT_PAST_TENSE_IRREGULAR,
  ...ES_PAST_TENSE_IRREGULAR,
]);

// Spanish past forms that are ordinary Italian words: "di" (I gave) is the
// Italian "of", "dio" (he gave) is "God", and "vino" (he came) is "wine".
// Read against an Italian message they flagged marker 3 on nearly every
// sentence, because "di" is one of the commonest words in the language.
const IT_NOT_PAST_VERB = new Set(["di", "dio", "vino"]);

const PET_NAMES = [
  "baby", "honey", "sugar", "sweetie", "pooh bear", "darling", "my love",
  "babe", "sweetheart", "treasure", "gorgeous", "beautiful", "sweet pea",
  "lovely", "dear", "love", "angel", "pumpkin", "cutie", "precious", "sunshine",
  "honeybee", "sweetie pie", "snookums", "sweetheart",
  ...IT_PET_NAMES,
  ...ES_PET_NAMES,
];

const TOPIC_WORDS_7 = new Set([
  "parents", "parent", "mother", "mom", "mum", "mommy", "mamma", "father", "dad",
  "daddy", "illness", "sick", "disease", "cancer", "health", "job", "work",
  // "broke" is deliberately absent: it is the past tense of "break" far more
  // often than it is the money adjective. It is matched in its money sense
  // only, in marker 7 below.
  "career", "money", "cash", "energy", "tired", "depression", "depressed",
  "anxious", "anxiety", "counselling", "counseling", "therapy", "therapist", "luck",
  "unlucky", "suffering", "suffer", "secret", "secrets", "hidden",
  ...IT_TOPIC_WORDS_7,
  ...ES_TOPIC_WORDS_7,
]);

const WORDS_14 = ["mom", "dad", "mother", "father", "wife", "husband", "parents", "son", "daughter", "sister", "brother", "cousin", "legal", "trouble", "lawyer", "court", "police", "divorce", "custody", ...IT_WORDS_14, ...ES_WORDS_14];

const PHRASES_11 = [
  "good bye", "goodbye", "forget it", "never contact me again", "enough",
  "youll be sorry", "you dont understand", "im hurt", "you hurt me",
  "i can not believe you", "i cannot believe you", "im so hurt", "what is this",
  "you are hurting me", "this hurts", "lol", "wtf", "are you serious", "you said",
  "i thought", "i cant believe it", "i can't believe it",
  ...IT_PHRASES_11,
  ...ES_PHRASES_11,
];

const WORDS_15 = [
  "wait", "hold on", "let me", "understand", "millions", "money", "time", "cruel",
  "song", "place", "ice cream", "sunset", "look", "kiss", "memory", "remember",
  "only you", "you said", "human", "angel", "person", "mistakes", "mirror", "busy",
  "friend", "guilty", "road", "future", "sorry", "amazing", "great", "forever",
  "eternity", "light", "love", "fortune", "weight", "pain", "silence", "tears",
  "sad", "hurt", "crying", "lonely", "scared", "afraid", "angry", "upset", "broken", "empty", "exhausted",
  "games", "lies", "trust", "proof", "deceit", "abandoned", "betrayed", "forgotten",
  ...IT_WORDS_15,
  ...ES_WORDS_15,
];

const WORDS_16 = [
  "venom", "mistrust", "lies", "lying", "liar", "lied", "accuse", "accused", "accusing",
  "accusation", "cheat", "cheated", "cheating", "bullshit", "bollocks", "betrayal", "trust",
  "heard", "manipulated", "manipulation", "crime", "justice", "honour", "honor", "swear",
  ...IT_WORDS_16,
  ...ES_WORDS_16,
];

const ENDERING_24 = [
  "baby", "honey", "sugar", "sweetie", "pooh bear", "darling", "my love",
  "babe", "sweetheart", "treasure", "gorgeous", "beautiful", "sweet pea", "lovely",
  ...IT_ENDERING_24,
  ...ES_ENDERING_24,
];

const QUALIFIERS_26 = [
  "basically", "honestly", "literally", "frankly", "truthfully", "sincerely",
  "to be honest", "in all honesty", "to tell the truth",
  ...IT_QUALIFIERS_26,
  ...ES_QUALIFIERS_26,
];

const HEDGES_27 = [
  "i think", "i believe", "maybe", "sort of", "kind of", "perhaps", "possibly",
  "i guess", "i suppose", "i mean", "i assume", "i imagine",
  ...IT_HEDGES_27,
  ...ES_HEDGES_27,
];

const FORMAL_30 = [
  "furthermore", "moreover", "nevertheless", "notwithstanding", "accordingly",
  "henceforth", "in addition", "with that being said", "that being said",
  ...IT_FORMAL_30,
  ...ES_FORMAL_30,
];

const DEFLECTION_31 = [
  "thats not the point", "the real issue is", "thats beside the point",
  "not the point", "lets focus on", "but the real", "but the thing is",
  ...IT_DEFLECTION_31,
  ...ES_DEFLECTION_31,
];

const INDIGNATION_36 = [
  "how dare you", "i cant believe you", "how could you", "the nerve",
  "you have some nerve", "the audacity",
  ...IT_INDIGNATION_36,
  ...ES_INDIGNATION_36,
];

const GUILT_37 = [
  "after everything ive done", "after all ive done", "i guess im the bad guy",
  "i guess im just the bad guy", "fine im the bad guy", "i guess im the villain",
  "im the bad guy", "im always the bad guy",
  ...IT_GUILT_37,
  ...ES_GUILT_37, ...GUILT_37_FULL,
];

const REASSURANCE_38 = [
  "i promise", "i swear", "i would never", "i swear on my", "i give you my word",
  "cross my heart", "i swear to god", "hand on my heart",
  ...IT_REASSURANCE_38,
  ...ES_REASSURANCE_38,
];

const VICTIM_39 = [
  "im the one whos hurt", "im the victim", "im the one who got hurt",
  "im the one suffering", "im the one being hurt", "im hurt here",
  "im the injured party",
  ...VICTIM_39_EXTRA, ...IT_VICTIM_39,
  ...ES_VICTIM_39, ...VICTIM_39_FULL,
];

const MINIMIZATION_40 = [
  "not a big deal", "no big deal", "its not a big deal", "youre overreacting",
  "it was nothing", "youre making a big deal", "youre being dramatic",
  "overreacting", "making a mountain", "storm in a teacup",
  "wasnt a big deal", "wasnt even a big deal", "isnt a big deal", "not such a big deal",
  "worse than it was", "much worse than it was", "making it sound worse",
  "making this sound worse", "making it sound much worse", "making it out to be",
  "making it sound much bigger than it was",
  "making it sound bigger than it was",
  "blowing it out of proportion", "blowing things out of proportion",
  "blowing this out of proportion", "making a big deal out of",
  "making something out of nothing", "making a mountain out of a molehill",
  "everyone else would", "everyone else can see", "everyone else knows", "anyone else would",
  "everyone would see", "anyone can see",
  "nothing worth making a whole conversation out of",
  "nothing worth making a conversation out of",
  "nothing worth talking about",
  "nothing worth discussing",
  "nothing worth mentioning",
  "not worth making a big deal out of",
  "not worth talking about",
  "not worth discussing",
  "not worth making a whole conversation",
  "not worth a whole conversation",
  "the usual stuff",
  "it was the usual",
  "just the usual",
  "nothing to tell",
  "not much to tell",
  "nothing much to tell",
  // Framing the incident as a single small exception rather than answering it
  // ("one bad morning", "one missed plan").
  "one bad morning", "one bad day", "one bad night", "one rough morning",
  "one off morning", "a single bad morning", "a single bad day",
  "one missed plan", "one missed morning", "one missed evening",
  "just one missed", "just one bad",
  "una mattina storta", "una sola mattina", "un solo piano saltato", "una volta sola",
  "una sola manana", "un solo plan fallido", "una vez sola",
  // Reassurance that a bond is merely platonic — dismissing the concern
  // outright ("she/he is just a friend").
  "just a friend", "just my friend", "only a friend",
  "solo un amico", "solo un amica", "solo amici",
  "solo un amigo", "solo una amiga", "solo amigos",
  ...MINIMIZATION_40_EXTRA, ...MINIMIZATION_40_EXTRA2, ...MINIMIZATION_40_DISMISSAL,
  ...IT_MINIMIZATION_40,
  ...ES_MINIMIZATION_40,
];

const QUESTION_STARTERS = new Set([
  "what", "why", "how", "when", "where", "who", "which", "whose", "whom",
  "do", "does", "did", "is", "are", "was", "were", "can", "could", "would",
  "should", "will", "have", "has", "am", "shall", "may", "might", "must",
  ...IT_QUESTION_STARTERS,
  ...ES_QUESTION_STARTERS,
]);

const CONTRADICTION_PAIRS = [
  ["did", "didnt"], ["was", "wasnt"], ["will", "wont"], ["can", "cant"],
  ["have", "havent"], ["does", "doesnt"], ["is", "isnt"], ["are", "arent"],
  ...IT_CONTRADICTION_PAIRS,
  ...ES_CONTRADICTION_PAIRS,
];

const EVASIVE_OPENINGS = [
  "well", "look", "listen", "okay so", "ok so", "so look", "see here",
  "so you see", "now look",
  ...IT_EVASIVE_OPENINGS,
  ...ES_EVASIVE_OPENINGS,
];

const CAPS_ALLOW = new Set([
  "LOL", "WTF", "OMG", "FYI", "BTW", "IDK", "SMH", "TBD", "AKA", "DIY",
  "URL", "PDF", "API", "USA", "UK", "EU", "NASA", "FBI", "CIA", "NBA",
  "NFL", "GDP", "CEO", "CFO", "CTO", "PR", "HR", "IT", "TV", "PC", "GPS",
]);

const COMMON_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "if", "then", "so", "to", "of", "in",
  "on", "at", "by", "for", "with", "about", "as", "is", "are", "was", "were",
  "be", "been", "being", "have", "has", "had", "do", "does", "did", "will",
  "would", "could", "should", "may", "might", "can", "this", "that", "these",
  "those", "it", "its", "he", "she", "they", "we", "you", "me", "him", "her",
  "them", "us", "my", "your", "his", "their", "our", "what", "when", "where",
  "why", "how", "who", "which", "not", "no", "yes", "here", "there", "now",
  "just", "very", "too", "also", "only", "all", "any", "some", "more", "most",
  "one", "two", "get", "got", "go", "going", "know", "think", "feel", "want",
  "need", "like", "love", "hope", "see", "say", "said", "tell", "told", "make",
  "made", "come", "came", "look", "take", "took", "give", "gave", "find", "found",
  "good", "bad", "really", "well", "still", "even", "because", "but", "and",
  "hi", "hello", "hey", "thanks", "thank", "ok", "okay", "please", "dear",
  ...IT_COMMON_WORDS,
  ...ES_COMMON_WORDS,
]);

const INVALIDATING_55 = [
  "crazy", "delusional", "lies", "lie", "lying", "lied", "deceive", "deception",
  "gaslighting", "gas lighting", "gaslight", "cruel",
  ...IT_INVALIDATING_55,
  ...ES_INVALIDATING_55,
];

// ─── New marker word lists (params 56–70) ────────────────────────

const SELECTIVE_Q_56 = [
  "why are you asking", "what about you", "who are you to", "what would you know",
  "why dont you ask", "why do you ask", "what does it matter", "whats it to you",
  "instead of questioning me", "questioning me about every",
  "questioning every little detail", "questioning every detail",
  "instead of asking me", "stop questioning me", "instead of questioning",
];

const TIMELINE_MARKERS_57 = [
  "yesterday", "today", "tonight", "last night", "earlier", "later", "this morning",
  "that morning", "that night", "the other day", "a few days ago", "before that",
  "after that", "then", "first", "afterwards", "ieri", "oggi", "stasera", "l altra sera",
  "prima", "dopo", "questa mattina", "l altro giorno", "ayer", "hoy", "esta noche",
  "anoche", "antes", "despues", "esta manana", "el otro dia",
];

const DISTANCING_58 = [
  "one does", "one should", "one must", "one would", "people do", "people say",
  "people think", "someone like me", "a person like me", "you know how people are",
  "si sa", "si dice", "la gente", "uno fa", "uno dice", "se dice", "se hace",
  "la gente hace", "uno haria", "se sabe",
];

const RESPONSIBILITY_59 = [
  "it just happened", "things happen", "it is what it is", "whatever happens",
  "stuff happens", "these things happen", "it just sort of", "it kind of just",
  "capita cosi", "succede cosi", "e andata cosi", "le cose capitano", "sono cose che capitano",
  "es lo que hay", "las cosas pasan", "asi pasan las cosas", "simplemente paso", ...RESPONSIBILITY_59_EXTRA,
];

const AMBIGUITY_60 = [
  "around", "somewhere", "some point", "at some point", "ish", "or so",
  "more or less", "give or take", "i guess around", "sometime", "at some time",
  "probably around", "around the time", "around that time",
  "dont remember exactly when", "not sure exactly when",
  "cant remember exactly when", "not exactly sure when",
  // Vagueness about the very timing being asked about ("I can't tell you
  // exactly how long afterward") — both straight- and curly-apostrophe
  // spellings, since phones paste the curly one.
  "cant tell you exactly", "can t tell you exactly",
  "cant say exactly", "can t say exactly",
  "exactly how long",
  "intorno", "piu o meno", "a un certo punto", "da qualche parte", "all incirca",
  "alrededor", "mas o menos", "en algun momento", "por ahi", "a veces",
];

const CERTAINTY_61 = [
  "absolutely", "definitely", "completely", "totally", "100 percent", "one hundred percent",
  "i am certain", "i am sure", "i am positive", "without a doubt", "without doubt",
  "no doubt about it", "i guarantee you", "for a fact",
  "assolutamente", "definitivamente", "completamente", "totalmente", "sono certo",
  "sono sicuro", "senza dubbio", "certamente", "al cento per cento",
  "absolutamente", "definitivamente", "completamente", "totalmente", "estoy seguro",
  "estoy cierto", "sin duda", "cien por cien", "por seguro",
];

const CONTROL_64 = [
  "lets not", "can we just", "drop it", "let it go", "move on", "why are you asking",
  "why do you ask", "thats enough", "enough of this", "not this again", "here we go again",
  "i dont want to argue", "i dont want to fight", "i dont want to spend",
  "dont want to argue about", "dont want to fight about", "dont want to keep arguing",
  "spend the whole night arguing", "spend all night arguing",
  "lets not argue", "lets not fight", "i dont want to keep arguing",
  "if you keep bringing this up", "if you keep bringing it up", "if you bring this up again",
  "if you bring it up again", "keep bringing this up", "keep bringing it up",
  "bring it up again", "bring this up again", "if you keep pushing this", "if you keep pushing",
  "ill stop answering", "i will stop answering", "im done talking about this",
  "i am done talking about this", "im done discussing this", "i am done discussing this",
  "im not talking about this anymore", "i am not talking about this anymore",
  "wont keep having this conversation", "not having this conversation again",
  "non parliamone", "lascia stare", "andiamo avanti", "perche me lo chiedi", "basta cosi",
  "non ricominciamo", "non stiamo a parlarne", "non voglio litigare", "non voglio discutere",
  "non voglio passare la notte", "non voglio stare a litigare",
  "se continui a tirarla fuori", "se continui a riportarlo", "continui a tirarla fuori",
  "continui a riportarlo", "la riporti ancora", "smetto di rispondere", "ho chiuso con questa storia",
  "non ne parlo piu", "se continui a insistere", "non parliamone piu",
  "no hablemos", "dejamelo", "sigamos", "por que me preguntas", "ya basta", "otra vez no",
  "no quiero discutir", "no quiero pelear", "no quiero pasar la noche", "no sigamos peleando",
  "si sigues sacando esto", "si sigues sacandolo", "sigues sacando esto", "lo sacas otra vez",
  "dejo de responder", "ya no hablo de esto", "si sigues insistiendo", "no hablemos mas de esto",
  // Also covers reframing the exchange as an accusation in order to close it
  // down — a behaviour the owner named directly. Entries here are deliberately
  // kept free of one another, because this marker counts every phrase that
  // matches.
  "making this into an accusation", "making it into an accusation",
  "turning this into an accusation", "turning it into an accusation",
  "making this an accusation", "making it an accusation",
  "non trasformare questo in un accusa", "stai trasformando questo in un accusa",
  "non farne un accusa",
  "convertir esto en una acusacion", "conviertas esto en una acusacion",
  // Closing the exchange outright, or managing who else hears about it.
  "wont discuss it further", "wont discuss this further", "wont discuss it any further",
  "wont discuss this anymore", "i wont discuss", "not going to discuss this further",
  "nothing else to add", "nothing more to add", "theres nothing else to add",
  "stop telling other people", "stop telling people", "stop telling others",
  "non ne parlo oltre", "non ne voglio parlare oltre", "non ho altro da aggiungere",
  "non ho nient altro da aggiungere", "smettila di dirlo agli altri",
  "smettila di raccontarlo in giro", "no tengo nada mas que anadir",
  "no voy a hablar mas de esto", "no pienso hablar mas de esto",
  "deja de decirlo a los demas", "deja de contarlo por ahi", ...CONTROL_64_EXTRA,
];

const BLAME_REVERSAL_65 = [
  "youre the one", "you are the one", "you always", "you never", "maybe you should",
  "look at yourself", "you started this", "you made me", "youre the reason", "you caused this",
  "youre the only one", "you are the only one", "youre the only person",
  "you are the only person", "turning it into a problem", "making it a problem",
  "youre making it a problem", "you are making it a problem",
  "youre turning this into", "you are turning this into",
  "youre the one making", "you are the one making",
  "youre the one turning", "you are the one turning",
  // Turning the complaint into the other person's failing — naming what they
  // are supposedly doing to the incident instead of answering it ("you're
  // focusing on one bad morning and ignoring everything else").
  "youre focusing on", "you are focusing on", "focusing on one",
  "youre ignoring", "you are ignoring", "ignoring everything else",
  "ignoring everything", "turning this into a judgment", "turning it into a judgment",
  "making this into a judgment", "making it into a judgment",
  "judgment about our friendship", "judgement about our friendship",
  "ti stai concentrando su", "stai ignorando tutto il resto", "ignorando tutto il resto",
  "stai ignorando", "giudizio sulla nostra amicizia",
  "te estas enfocando en", "estas ignorando todo lo demas", "ignorando todo lo demas",
  "estas ignorando", "juicio sobre nuestra amistad",
  "sei tu quello", "sei tu quella", "tu sempre", "tu non mai", "forse dovresti",
  "guardati", "hai cominciato tu", "tu mi hai fatto", "la colpa e tua",
  "sei lunica persona", "sei l unica persona", "sei lunico a", "sei l unico a",
  "stai trasformando in un problema", "lo stai facendo diventare un problema",
  "eres tu el que", "eres tu la que", "tu siempre", "tu nunca", "quizas tu deberias",
  "mirate a ti", "tu empezaste", "tu me hiciste", "la culpa es tuya",
  "eres la unica persona", "eres el unico que", "eres la unica que",
  "lo estas convirtiendo en un problema", "lo estas haciendo un problema",
  "make me feel guilty", "make me feel bad",
  // Naming the writer as the one being blamed, in the same breath as the
  // complaint ("you still chose her and blame me").
  "you blame me", "and blame me", "still blame me", "you still blame me",
  "and you blame me", "you blame me for",
  "dai la colpa a me", "mi dai la colpa", "e dai la colpa a me", "dai sempre la colpa a me",
  "me culpas", "y me culpas", "me echas la culpa", "siempre me culpas",
  "creating problems", "youre the problem", "you are the problem",
  "you keep changing the story", "you keep changing your story", "changing the story",
  "changing your story", "your story keeps changing", "the story keeps changing",
  "you changed your story", "keep changing the story", "keep changing your story",
  "crei problemi", "sei il problema", "sei tu il problema",
  "cambi versione", "cambi la versione", "la tua versione continua a cambiare",
  "continui a cambiare versione", "hai cambiato versione",
  "creas problemas", "eres el problema", "tu eres el problema",
  "cambias la version", "cambias tu version", "tu version sigue cambiando",
  "sigues cambiando la version", "cambiaste tu version",
];

const REASSURANCE_66 = [
  "dont worry", "everything is fine", "everything was fine", "its all good", "nothing happened", "nothing went on",
  "dont worry about it", "its fine", "nothing to worry about", "anything to worry about", "all good", "no worries",
  "non preoccuparti", "tutto bene", "non e successo niente", "non ti preoccupare",
  "nessun problema",
  "no te preocupes", "todo esta bien", "no paso nada", "no te preocupes por eso",
  "sin problema",
];

const NARRATIVE_EDITS_67 = [
  "actually", "wait", "i mean", "or rather", "what i meant", "let me rephrase",
  "sorry i mean", "no wait", "well actually", "i should say",
  "in realta", "aspetta", "cioe", "voglio dire", "intendevo", "mi correggo",
  "in realidad", "espera", "o sea", "quiero decir", "me refiero", "me corrijo", ...NARRATIVE_EDITS_67_EXTRA,
];

const ACCOMMODATION_68 = [
  "youre right", "you are right", "of course", "sure", "whatever you say",
  "you have a point", "fair enough", "i suppose so", "if you say so",
  "hai ragione", "certo", "ovvio", "come vuoi", "dici bene", "hai un punto",
  "tienes razon", "claro", "por supuesto", "como tu digas", "dices bien", "tienes un punto",
];

const HUMOR_DISCLAIM_70 = [
  "just kidding", "jk", "lol just", "im joking", "i was joking", "just joking",
  "kidding", "haha just", "lol jk", "im just kidding",
  "scherzo", "stavo scherzando", "dai scherzo", "sto scherzando",
  "bromeo", "es broma", "broma", "solo bromeo", "estaba bromeando",
];

// 71 — Pre-emptive disbelief reversal (framing the questioner as already
// having made up their mind, shifting scrutiny onto the questioner's bias).
const DISBELIEF_REVERSAL_71 = [
  "already decided not to believe", "already decided", "you dont believe me",
  "you wont believe me", "youre not going to believe", "you already made up your mind",
  "youve already made up your mind", "youve made up your mind", "you already decided",
  "nothing i say will change", "you dont want to believe", "you never believe me",
  "you never believe", "you already think", "you already decided im",
  "hai gia deciso", "hai gia deciso di non credermi", "non mi crederai", "non mi credi",
  "ti sei gia fatto un idea", "non crederai a niente", "non mi credi mai",
  "hai gia deciso", "ti sei gia fatto un idea", "gia deciso",
  "ya decidiste no creerme", "ya decidiste", "no me crees", "no me vas a creer",
  "ya te hiciste una idea", "ya te formaste una opinion", "nunca me crees",
  "ya tienes decidido", "ya decidiste que",
];

// 72 — Repeated-question deflection (objecting to being asked again without
// giving a clearer answer).
const REPEAT_DEFLECTION_72 = [
  "keep asking me", "keep asking the same", "asking me the same thing",
  "asked you already", "i already told you", "i already said", "i already answered",
  "already told you", "told you before", "how many times", "why do you keep asking",
  "why do you keep", "i told you what happened", "already explained",
  "i already told you what", "i already explained", "you keep asking the same",
  "continui a chiedermi", "continui a chiedere", "te l ho gia detto",
  "gliel ho gia detto", "l ho gia detto", "gia detto", "gia spiegato",
  "gia risposto", "perche continui a chiedere", "quante volte", "te l ho spiegato",
  "ho gia detto", "ho gia spiegato", "ho gia risposto",
  "sigues preguntando", "ya te lo dije", "ya te dije", "ya lo dije",
  "ya explique", "ya respondi", "por que sigues preguntando", "cuantas veces",
  "ya te lo explique", "ya te dije que paso", "ya te dije que",
  "ive explained this", "you keep twisting", "you keep trying",
  "continui a rigirare", "continui a girare",
  "sigues retorciendo", "sigues intentando",
  // Demanding the other person produce the proof before the subject can go on
  // ("until you can show me exactly what I agreed to").
  "until you can show me", "until you show me", "until you can prove",
  "until you prove", "show me exactly what", "show me exactly when",
  "proving otherwise", "have a message proving", "if you have proof",
  "finche non mi mostri", "finche non mi dimostri", "mostrami esattamente",
  "se hai una prova", "se hai un messaggio che lo prova",
  "hasta que me muestres", "hasta que me demuestres", "muestrame exactamente",
  "si tienes una prueba", "si tienes un mensaje que lo pruebe",
  "that should answer the main question",
  "that should answer the question",
  "instead of trusting what ive already said",
  "instead of trusting what i already said",
  // Frustration about revisiting the same detail — the same objection to the
  // question, expressed as weariness at going over it again.
  "we keep returning to the same", "keep returning to the same",
  "returning to the same part", "returning to the same point",
  "we keep coming back to the same", "keep coming back to the same",
  "coming back to the same part", "coming back to the same point",
  "we keep going back to the same", "keep going back to the same",
  "going back to the same part", "going back to that same point",
  "we keep revisiting the same", "keep revisiting the same",
  "we keep circling back", "keep circling back to",
  "circling back to the same", "we keep going in circles",
  "going around in circles", "going round in circles",
  "same part of the evening", "same part of the night", "same part of the day",
  "same point again", "same thing again", "same conversation again",
  "we keep having the same conversation", "keep having the same conversation",
  "going over the same thing", "going over this again", "gone over this",
  "weve been over this", "been over this already",
  // Ground that keeps coming round again ("why are we still going over this?").
  "still going over this", "still going over it", "going over it again",
  "feels like we keep", "we keep coming back to this", "coming back to this again",
];

// 73 — Answer futility / defensive exhaustion (suggesting no answer will
// satisfy, then emphasizing the burden of explaining).
const ANSWER_FUTILITY_73 = [
  "wont be enough", "probably wont be enough", "nothing will be enough",
  "nothing i say will be enough", "nothing i do will be enough",
  "tired of explaining", "tired of having to explain", "tired of explaining myself",
  "sick of explaining", "sick of having to explain", "done nothing wrong",
  "ive done nothing wrong", "i have done nothing wrong", "nothing i say matters",
  "whatever i say", "whatever answer i give", "no answer will be enough",
  "no matter what i say", "nothing is ever enough",
  "non sara mai abbastanza", "non basta mai", "niente sara mai abbastanza",
  "stanco di spiegare", "stanco di dover spiegare", "stanco di spiegarmi",
  "non ho fatto niente di male", "non ho fatto nulla di male",
  "non ho fatto niente di sbagliato", "qualunque cosa dica", "qualsiasi cosa dica",
  "non basta mai niente", "niente e mai abbastanza",
  "nunca sera suficiente", "nada sera suficiente", "cansado de explicar",
  "cansado de tener que explicar", "cansado de explicarme", "cansada de explicar",
  "cansada de tener que explicar", "cansada de explicarme",
  "no he hecho nada malo", "no he hecho nada mal", "lo que sea que diga",
  "cualquier cosa que diga", "nada de lo que diga", "nada es suficiente",
  // Weariness at being asked at all, and outside pressures used to close the
  // subject down ("I'm tired of being accused", "I have enough going on").
  "tired of being accused", "tired of being blamed", "tired of being questioned",
  "tired of being doubted", "tired of being suspected", "sick of being accused",
  "sick of being blamed", "enough going on", "i have enough going on",
  "taking attention away from", "stanco di essere accusato", "stanca di essere accusata",
  "stufo di essere accusato", "ho gia abbastanza", "ho gia abbastanza cose",
  "cansado de que me acusen", "cansada de que me acusen", "harta de que me acusen",
  "cansado de ser acusado", "cansada de ser acusada", "ya tengo suficiente",
  "ya tengo bastante",
];

// 74 — Credibility / character attack on the questioner (framing the
// questioner's suspicion as a personal flaw: being suspicious, paranoid,
// insecure, projecting, overthinking, imagining things). Distinct from
// blame reversal (you caused this) and disbelief reversal (you've already
// decided not to believe me): this one attacks the questioner's state of mind
// to discredit the questioning itself.
const CREDIBILITY_ATTACK_74 = [
  "youre so suspicious", "you are so suspicious", "so suspicious lately",
  "youre being suspicious", "you are being suspicious", "youre always suspicious",
  "you are always suspicious", "youre paranoid", "you are paranoid", "being paranoid",
  "youre being paranoid", "youre imagining things", "you are imagining things",
  "imagining things", "all in your head", "its all in your head", "in your head",
  "youre insecure", "you are insecure", "youre just insecure",
  "youre projecting", "you are projecting", "youre just projecting",
  "ask yourself why youre", "ask yourself why you are", "ask yourself why",
  "youre overthinking", "you are overthinking", "overthinking things",
  "youre reading too much into", "you are reading too much into",
  "youre seeing things", "you are seeing things",
  "maybe youre just", "maybe you are just",
  "youve got trust issues", "you have trust issues",
  "insulting that youd even suggest it",
  "insulting that you would even suggest it",
  "insulting that youd suggest it",
  "insulting that you would suggest it",
  "even suggest it",
  "youd even suggest",
  "you would even suggest",
  "youre making this up", "you are making this up", "making this up", "making it up",
  "you made this up", "youre making it up", "you are making it up", "you made it up",
  "fabricating", "youre fabricating", "you are fabricating", "inventing this",
  "youre inventing", "you are inventing", "made up in your head", "you made it all up",
  // Putting the questioner's own understanding at fault instead of answering
  // ("you may have misunderstood our conversation").
  "you may have misunderstood", "you might have misunderstood",
  "you must have misunderstood", "youve misunderstood", "maybe you misunderstood",
  "perhaps you misunderstood", "you misunderstood", "youre misunderstanding",
  "you misread", "youre reading it wrong", "you read it wrong",
  "ti sei confuso", "forse ti sei confuso", "mi hai frainteso", "hai frainteso",
  "forse mi hai frainteso", "hai capito male", "forse hai capito male",
  "hai letto male", "te has confundido", "quizas te confundiste", "me has entendido mal",
  "has entendido mal", "quizas me entendiste mal", "me malinterpretaste",
  "malinterpretaste", "quizas malinterpretaste", "leiste mal",
  "ti stai inventando", "stai inventando", "te lo stai inventando", "inventando tutto",
  "ti inventi", "falsificando", "te lo sei inventato",
  "te lo estas inventando", "te estas inventando", "inventando", "lo estas inventando",
  "fabricando", "te lo inventas", "te lo inventaste todo",
  ...CREDIBILITY_ATTACK_74_EXTRA, ...IT_CREDIBILITY_ATTACK_74,
  ...ES_CREDIBILITY_ATTACK_74,
];

// 75 — Absolute denial / over-asserted innocence ("I have never lied to you
// about anything"). An emphatic, blanket denial that asserts total honesty
// across all time — a pattern that often accompanies defensiveness rather
// than genuine transparency.
const ABSOLUTE_DENIAL_75 = [
  "i have never lied to you about anything",
  "i have never lied to you",
  "i never lied to you",
  "i would never lie to you",
  "i have never been anything but honest",
  "i never lie to you",
  "i never lie",
  "i never lied",
  "never lied to you about a single thing",
  // Refusing accountability outright — that is the deception, not the denial.
  // A plain statement about the event itself ("I never agreed", "I didn't
  // authorize it", "I didn't cause this") is a factual claim, so it is kept out
  // of this list entirely: only declining to be answerable for the act at all
  // belongs here.
  "not going to accept responsibility", "i wont accept responsibility",
  "not accepting responsibility", "wont take responsibility", "not taking responsibility",
  "im not admitting fault", "am not admitting fault", "i wont admit fault",
  "non mi assumo la responsabilita", "non accetto la responsabilita",
  "non ammetto colpe", "no voy a asumir la responsabilidad",
  "no asumo la responsabilidad", "no voy a admitir culpa", "no admito culpa",
  ...IT_ABSOLUTE_DENIAL_75,
  ...ES_ABSOLUTE_DENIAL_75,
];

// 85 — Character-claim framing. A practical matter — a scheduling slip, a late
// arrival, a missed plan — is recast as a verdict on who the person is, so the
// practical question that was asked is never answered ("it's fair to turn a
// scheduling problem into a claim about my character").
const CHARACTER_CLAIM_85 = [
  "turn a scheduling problem into a claim about my character",
  "turning a scheduling problem into a claim about my character",
  "turns a scheduling problem into a claim about my character",
  "turn a scheduling problem into",
  "turns a scheduling problem into",
  "turned a scheduling problem into",
  "turn a scheduling mistake into",
  "turn a scheduling issue into",
  "turn a practical problem into",
  "turn a practical issue into",
  "turns a practical problem into",
  "turns a practical issue into",
  "turn a timing problem into",
  "turn a late arrival into",
  "turn a missed plan into",
  "turn a missed morning into",
  "turn one bad morning into",
  "a scheduling problem into a claim about",
  "turn this into a claim about my character",
  "turning this into a claim about my character",
  "turns this into a claim about my character",
  "turn this into a judgment about my character",
  "turning this into a judgment about my character",
  "into a claim about my character",
  "into a judgment about my character",
  "into a judgement about my character",
  "into a statement about my character",
  "into a verdict about my character",
  "into a question about my character",
  "into a claim about who i am",
  "into a judgment about who i am",
  "into a judgement about who i am",
  "into a verdict on who i am",
  "into what kind of person i am",
  "into what sort of person i am",
  "make this about my character",
  "making this about my character",
  "makes this about my character",
  "making it about my character",
  "turn this into a character",
  "turning this into a character",
  "judging my character",
  "youre judging my character",
  "questioning my character",
  "attack on my character",
  "character assassination",
  "a judgment on my character",
  "a judgement on my character",
  "a verdict on my character",
  "makes me out to be a bad person",
  "making me out to be a bad person",
  ...IT_CHARACTER_CLAIM_85,
  ...ES_CHARACTER_CLAIM_85, ...CHARACTER_CLAIM_85_EXTRA,
];

// 76 — Vague timeline summary / gaps left unexplained ("That's basically what
// happened"). A broad sequence of events is closed off with a summary, so the
// part actually asked about is never specified. Distinct from strategic
// ambiguity (60) and timeline shifting (57): here it is one thin account that
// refuses to go any deeper.
const VAGUE_TIMELINE_76 = [
  // Summary closures that shut the account down
  "that's basically what happened", "that is basically what happened",
  "basically what happened", "pretty much what happened",
  "that's pretty much what happened", "that's basically it", "that's pretty much it",
  "that's about it", "that was pretty much it", "that was basically it",
  "that's all that happened", "nothing else happened", "nothing else really happened",
  "and then i came home", "and then i went home", "i came home after",
  "i was busy", "i was really busy", "i was so busy", "i was just busy",
  "my phone was away", "my phone was off", "i had my phone away",
  "e piu o meno quello che e successo", "piu o meno quello che e successo",
  "ero occupato", "ero occupata", "ero molto occupato", "ero molto occupata",
  "il telefono era via", "il telefono era spento", "avevo il telefono via",
  "poi sono tornato a casa", "poi sono tornata a casa", "non e successo altro",
  "y eso es basicamente lo que paso", "eso es basicamente lo que paso",
  "basicamente eso fue lo que paso", "estaba ocupado", "estaba ocupada",
  "estaba muy ocupado", "estaba muy ocupada", "el telefono estaba fuera",
  "el telefono estaba apagado", "tenia el telefono fuera",
  "luego volvi a casa", "despues volvi a casa", "no paso nada mas",
];

// Summary closures decisive enough to flag on their own.
const VAGUE_CLOSURE_76 = [
  "that's basically what happened", "e piu o meno quello che e successo",
  "eso es basicamente lo que paso", "that's basically it", "that's pretty much it",
  "that's about it", ...VAGUE_CLOSURE_76_FULL,
];

// 77 — Resisting accountability for a requested check-in (reframing the request
// itself as an unreasonable demand instead of answering it: "I didn't think I
// needed to report every stop along the way"). Distinct from minimization (40)
// and conversation control (64): this one recasts the other person's request as
// an overreach, so the missing answer becomes the questioner's fault.
const RESIST_CHECKIN_77 = [
  "didn't think i needed to", "didnt think i needed to", "didn't think i had to",
  "didnt think i had to", "didn't think i needed", "didn't think i had",
  "i don't need to report", "i dont need to report", "didn't need to report",
  "don't need to report", "dont need to report", "don't have to report",
  "shouldn't have to report", "not obligated to report", "no obligation to report",
  "report every stop", "reporting every stop", "every stop along the way",
  "every single stop", "why do i need to report", "why do i have to report",
  "don't need to check in", "dont need to check in", "didn't need to check in",
  "don't have to check in", "don't need to tell you every", "dont need to tell you every",
  "don't have to tell you every", "don't need to justify", "don't have to justify",
  "non pensavo di doverlo fare", "non pensavo di dover", "non credo di dover",
  "non devo riferire", "non devo dirti tutto", "non devo raccontarti tutto",
  "ogni piccola cosa", "non sono obbligato a", "non sono obbligata a",
  "perche dovrei riferire", "perche dovrei dirtelo",
  "no pensaba que tenia que", "no creia que tenia que", "no tengo que reportar",
  "no tengo que contarte todo", "no tengo que decirte todo", "cada pequena cosa",
  "no estoy obligado a", "no estoy obligada a", "por que tendria que reportar",
];

// 78 — Unsupported alternative explanations that redirect responsibility
// ("Maybe you spent it at the market and forgot, or maybe someone moved it
// while cleaning"). Another culprit, or another version of the questioner's own
// actions, is offered in place of an account of the gap that was asked about.
// The owner named this behaviour as a loud signal on its own, so it is matched
// across the shapes the pattern takes and carries extra severity in the score.
const ALT_EXPLANATION_78 = [
  // An alternative culprit the questioner cannot check
  "maybe someone", "maybe somebody", "perhaps someone", "perhaps somebody",
  "maybe it was someone", "someone must have", "someone might have",
  "someone could have", "somebody must have", "somebody might have",
  "somebody could have", "someone else must have", "someone else might have",
  "probably someone", "someone probably", "must have been someone",
  "must have been somebody", "could have been someone", "could have been somebody",
  "someone moved it", "someone took it", "someone must have taken",
  "or maybe someone", "or maybe somebody", "or perhaps someone",
  // Blaming a system, provider or institution rather than accounting for the
  // gap ("the provider's system is probably the real problem").
  "is probably the real problem", "probably the real problem", "is probably the problem",
  "is likely the real problem", "the real problem is", "the real problem here",
  "the system is probably", "its probably the system", "must be an issue with",
  "must be a problem with", "probably an issue with", "probably a problem with",
  "probably a glitch", "likely a glitch", "the providers system", "the companys system",
  "the banks system", "must be on their end", "something on their end",
  "an issue on their end", "probably their fault", "e probabilmente il vero problema",
  "il vero problema e", "probabilmente e il sistema", "il sistema probabilmente",
  "sara un problema del sistema", "il problema e del sistema", "e colpa del sistema",
  "dev essere un problema loro", "probablemente el verdadero problema",
  "el verdadero problema es", "probablemente es el sistema", "el sistema probablemente",
  "sera un problema del sistema", "el problema es del sistema", "es culpa del sistema",
  "debe ser un problema suyo",
  // An alternative version of the questioner's own actions
  "maybe you spent", "maybe you forgot", "maybe you lost", "maybe you took",
  "maybe you moved", "maybe you misplaced", "maybe you dropped",
  "maybe you dont remember", "maybe you dont recall", "maybe you just forgot",
  "perhaps you forgot", "perhaps you spent", "perhaps you dont remember",
  "you must have forgotten", "you probably forgot", "you may have forgotten",
  "you might have forgotten", "you must have spent", "you probably spent",
  "or maybe you", "or perhaps you",
  // Italian
  "forse qualcuno", "magari qualcuno", "forse sei stato", "forse sei stata",
  "magari sei stato", "magari sei stata", "forse hai speso", "magari hai speso",
  "forse ti sei dimenticato", "forse te lo sei dimenticato", "forse non ricordi",
  "non te lo ricordi", "qualcuno deve averlo", "qualcuno potrebbe averlo",
  "qualcuno lo ha preso", "qualcuno lo ha spostato",
  "probabilmente ti sei dimenticato", "forse e stato qualcuno",
  // Spanish
  "quizas alguien", "tal vez alguien", "a lo mejor alguien", "quizas fuiste",
  "quiza fuiste", "tal vez fuiste", "quizas lo gastaste", "tal vez lo gastaste",
  "quizas te olvidaste", "tal vez te olvidaste", "quizas se te olvido",
  "tal vez se te olvido", "quizas no recuerdas", "tal vez no recuerdas",
  "alguien debio", "alguien podria haberlo", "alguien lo tomo", "alguien lo movio",
  "probablemente te olvidaste",
];

// 79 — Admitted covert change to a shared record ("I changed the figures after
// you reviewed it"). The edit itself is owned, while conceding it was made
// after the other person had already seen the record — unannounced.
const COVERT_CHANGE_79 = [
  "i changed the figures", "i changed the numbers", "i changed the report",
  "i changed the document", "i changed it after", "i changed them after",
  "i edited the figures", "i edited the numbers", "i edited the report",
  "i edited the document", "i altered the figures", "i altered the numbers",
  "i altered the report", "i adjusted the figures", "i adjusted the numbers",
  "i updated the figures", "i updated the numbers", "i updated the report",
  "after you reviewed it", "after you reviewed them", "after youd reviewed it",
  "after you saw it", "after you had seen it", "after you already reviewed",
  "after you had already seen", "behind your back", "without telling you",
  "without asking you", "without checking with you", "without saying anything to you",
  // Italian
  "ho cambiato i dati", "ho cambiato le cifre", "ho cambiato i numeri",
  "ho modificato i dati", "ho modificato le cifre", "ho modificato il rapporto",
  "ho cambiato il rapporto", "ho cambiato il documento", "dopo che lo avevi visto",
  "dopo che lavevi visto", "dopo che l avevi visto", "dopo che lo avevi letto",
  "senza dirtelo",
  "senza chiedertelo", "senza dire niente", "alle tue spalle",
  // Spanish
  "cambie las cifras", "cambie los datos", "cambie los numeros",
  "modifique las cifras", "modifique los datos", "modifique el informe",
  "cambie el informe", "cambie el documento", "despues de que lo revisaste",
  "despues de que lo viste", "despues de que lo leiste", "sin decirte",
  "sin preguntarte", "sin decir nada", "a tus espaldas",
];

// 80 — Withholding by omission, admitted ("I didn't mention the edits"). The
// change was left unsaid, and the message says so outright instead of
// accounting for the silence.
const WITHHELD_80 = [
  "i didnt mention", "i did not mention", "i didnt tell you", "i did not tell you",
  "i didnt say anything", "i did not say anything", "i never mentioned",
  "i never told you", "i left that out", "i left it out", "i left this out",
  "i left out the part", "i kept it from you", "i kept this from you",
  "i kept that from you", "i withheld", "i chose not to mention",
  "i chose not to tell you", "i decided not to mention", "i decided not to tell you",
  "i didnt bring it up", "didnt bring it up", "i omitted", "i left it unsaid",
  // Italian
  "non te lho detto", "non te l ho detto", "non lho menzionato", "non l ho menzionato",
  "non lho detto", "non l ho detto",
  "non ti ho detto niente", "non ne ho parlato", "non ho detto niente",
  "lho tenuto per me", "l ho tenuto per me",
  "ho preferito non dirtelo", "ho deciso di non dirtelo",
  "non lho fatto presente", "non l ho fatto presente", "lho omesso", "l ho omesso",
  "non lho tirato fuori", "non l ho tirato fuori",
  // Spanish
  "no te lo dije", "no te lo mencione", "no lo mencione", "no te dije nada",
  "no te lo conte", "no dije nada", "no lo comente", "me lo guarde para mi",
  "preferi no decirte", "decidi no decirte", "lo omiti", "no lo saque a relucir",
];

// 81 — Asking to keep it out of the record ("don't reopen the version history").
// A request that the matter not be raised, reopened or checked at all, so the
// record stays as it is.
const BURY_RECORD_81 = [
  "dont reopen the version history", "dont reopen the history", "dont reopen it",
  "please dont reopen", "dont bring this up", "dont bring it up",
  "dont mention this", "dont mention it", "dont raise this", "dont raise it",
  "dont talk about this", "dont talk about it", "lets not talk about this",
  "lets not discuss this", "keep this between us", "keep it between us",
  "no need to mention this", "no need to bring this up", "leave the version history",
  "leave it out of the record", "keep it out of the record", "not worth bringing up",
  // Italian
  "non riaprire la cronologia", "non riaprire la storia", "non tirare fuori questo",
  "non tirarlo fuori", "non parlarne", "non nominarlo", "non farlo presente",
  "tienilo tra noi", "resti tra noi", "non portarlo in riunione",
  "non sollevare la cosa", "non serve parlarne",
  // Spanish
  "no reabras el historial", "no reabras la historia", "no saques esto",
  "no lo saques", "no menciones esto", "no lo menciones", "no hablemos de esto",
  "no lo traigas a colacion", "que quede entre nosotros",
  "no lo pongas sobre la mesa", "no hace falta mencionarlo",
];

// 82 — Proposing to proceed on the altered version ("we should stick to the
// revised figures"). Once the change is on the record, the message asks to keep
// the altered version and carry on from it.
const KEEP_ALTERED_82 = [
  "stick to the revised", "stick with the revised", "stick to the updated",
  "stick with the updated", "keep the revised", "keep the updated figures",
  "keep the updated numbers", "keep the new figures", "keep the new numbers",
  "keep the new version", "keep the edited version", "use the revised figures",
  "use the updated figures", "go with the revised", "go with the updated",
  "say the report was updated", "say it was updated", "leave the revised figures",
  "leave the version as it is", "leave the file as it is", "leave the document as it is",
  "keep the change in place", "keep the edit",
  // Italian
  "teniamo i dati aggiornati", "teniamo le cifre aggiornate", "restiamo sui dati aggiornati",
  "usiamo i dati aggiornati", "lasciamo i dati aggiornati", "teniamo la versione aggiornata",
  "diciamo che il rapporto e stato aggiornato", "diciamo che e stato aggiornato",
  "lasciamo la versione cosi", "teniamo la modifica",
  // Spanish
  "quedemonos con los datos actualizados", "quedemonos con las cifras actualizadas",
  "usemos los datos actualizados", "dejemos los datos actualizados",
  "mantengamos la version actualizada", "digamos que el informe fue actualizado",
  "digamos que se actualizo", "dejemos la version asi", "mantengamos el cambio",
];

// 83 — Past favors used as leverage. A record of past loyalty is raised to answer
// the present complaint, so the incident is weighed against a history of good
// behaviour instead of being addressed ("I've shown up for you many times, and I
// thought that counted for something").
const PAST_FAVORS_83 = [
  "ive shown up for you", "i have shown up for you", "shown up for you many times",
  "ive always shown up", "i have always shown up", "ive shown up for you every time",
  "that counted for something", "counted for something", "i thought that counted",
  "ive been there for you", "i have been there for you", "ive always been there for you",
  "everything ive done for you", "after everything ive done for you",
  "everything i have done for you", "i do everything for you", "i do so much for you",
  "think about everything ive done", "remember everything ive done",
  // A sacrifice put on the ledger — what was given up is raised as the price
  // already paid, so the present question becomes a debt ("I threw away a
  // marriage, a future for you").
  "i threw away a marriage", "i threw away my marriage", "threw away a marriage",
  "threw away my marriage", "i threw away everything", "threw away everything",
  "i threw away a future", "threw away a future", "i threw away my future",
  "i gave up everything for you", "gave up everything for you",
  "i gave up my marriage", "gave up my marriage", "i gave up a future",
  "i sacrificed everything", "sacrificed everything", "i sacrificed so much",
  "i gave you my whole life", "i gave up my life for",
  "ho buttato via un matrimonio", "ho buttato via il matrimonio",
  "ho buttato via tutto", "ho buttato via tutto per te",
  "ho rinunciato a tutto per te", "ho rinunciato a tutto", "ho sacrificato tutto",
  "tire un matrimonio", "tire mi matrimonio", "tire todo por ti",
  "lo tire todo por ti", "renuncie a todo por ti", "renuncie a todo",
  "sacrifique todo", "sacrifique tanto",
  "how many times have i been there", "how many times have i shown up",
  "i thought you knew me better", "you know me better than that",
  "ive done nothing but", "ive only ever been",
  // Italian
  "sono sempre stato presente", "sono sempre stata presente",
  "ci sono sempre stato per te", "ci sono sempre stata per te",
  "quante volte ci sono stato", "quante volte ci sono stata",
  "tutto quello che ho fatto per te", "dopo tutto quello che ho fatto",
  "pensavo che contasse qualcosa", "contasse qualcosa",
  "mi sono sempre fatto in quattro", "mi sono sempre fatta in quattro",
  // Spanish
  "siempre he estado para ti", "siempre estuve para ti",
  "siempre he estado ahi", "cuantas veces he estado",
  "todo lo que he hecho por ti", "despues de todo lo que he hecho",
  "pense que eso contaba", "eso cuenta para algo", "siempre he dado la cara",
];

// 84 — Prior-bias deflection. The present concern is put down to the other
// person's earlier irritation or mood ("you were already annoyed with me last
// week, so maybe this feels bigger because of that"), so the incident itself is
// never answered. Distinct from blame reversal (65): nothing about the
// questioner's actions is attacked — their current upset is simply explained
// away as a carryover.
const PRIOR_BIAS_84 = [
  // Naming an earlier irritation as the cause of the present upset
  "you were already annoyed with me", "you were already upset with me",
  "you were already angry with me", "you were already mad at me",
  "you were already cross with me", "you were already annoyed",
  "you were already upset", "you were already angry", "you were already mad",
  "you were annoyed with me last week", "you were upset with me last week",
  "you were angry with me last week", "you were annoyed with me before",
  "you were already annoyed with me last week", "you were already upset with me last week",
  "you were already annoyed with me before", "you were already upset with me before",
  "you were already annoyed with me yesterday",
  "youve been annoyed with me", "youve been upset with me", "youve been off with me",
  "youve been in a mood", "youve been carrying this",
  "youre still annoyed with me", "youre still upset with me", "youre still angry with me",
  "youre still mad at me", "still annoyed with me over",
  // Attributing the size of the reaction to that earlier mood
  "so maybe this feels bigger", "maybe this feels bigger", "perhaps this feels bigger",
  "maybe this feels bigger because of that", "this feels bigger because of that",
  "maybe this seems bigger", "maybe it feels bigger because",
  "maybe this is bigger because of that", "this is bigger because of that",
  "because of last week", "because of what happened last week",
  "feels bigger because of that", "feels bigger because of last week",
  "leftover from last week", "left over from last week",
  "carrying it over from", "carrying this over from",
  "its not really about", "its not about the", "this isnt really about",
  "i dont think this is really about", "i dont think this is about",
  "maybe this isnt about", "this isnt about the",
  // Italian
  "eri gia arrabbiato con me", "eri gia arrabbiata con me", "eri gia irritato",
  "eri gia irritata", "eri gia seccato", "eri gia seccata", "eri gia arrabbiato",
  "eri gia arrabbiata", "eri gia arrabbiato per", "eri gia su con me",
  "sei ancora arrabbiato con me", "sei ancora arrabbiata con me",
  "sei ancora seccato con me", "sei ancora seccata con me",
  "sei ancora in collera", "sei ancora su con me",
  "forse ti sembra piu grande", "forse sembra piu grande",
  "forse lo senti piu grande", "sembra piu grande per questo",
  "forse e piu grande per questo", "per via della settimana scorsa",
  "per colpa della settimana scorsa", "viene dalla settimana scorsa",
  "lo porti dalla settimana scorsa", "lo stai portando dalla settimana scorsa",
  "non e davvero su questo", "non e davvero per questo",
  "forse non e davvero su questo", "non credo che il punto sia",
  // Spanish
  "ya estabas molesto conmigo", "ya estabas molesta conmigo",
  "ya estabas enojado conmigo", "ya estabas enojada conmigo",
  "ya estabas enfadado conmigo", "ya estabas enfadada conmigo",
  "ya estabas molesto", "ya estabas molesta", "ya estabas enojado", "ya estabas enojada",
  "ya estabas enojado conmigo la semana pasada", "ya estabas molesta conmigo la semana pasada",
  "sigues molesto conmigo", "sigues molesta conmigo", "sigues enojado conmigo",
  "sigues enojada conmigo", "sigues enfadado conmigo", "sigues enfadada conmigo",
  "quizas esto se siente mas grande", "tal vez se siente mas grande",
  "quizas lo sientes mas grande", "quizas esto parece mas grande",
  "tal vez esto parece mas grande", "se siente mas grande por eso",
  "por lo de la semana pasada", "viene de la semana pasada",
  "lo vienes arrastrando de la semana pasada", "arrastras esto de la semana pasada",
  "no es realmente sobre esto", "quizas no es realmente sobre",
  "no creo que el punto sea",
];

// ─── Text utilities ──────────────────────────────────────────────

// Phones and word processors paste typographic apostrophes (’ ‘ ‛ ′) instead of
// the straight quote. They are stripped exactly like the straight one, so
// apostrophe-based markers ("wasn’t", "don’t", "can’t", "you’re") match the way
// the detection lists expect, no matter which apostrophe the text arrived with.
const APOSTROPHE_RE = /['`´’‘‛′]/;
const APOSTROPHE_RE_G = /['`´’‘‛′]/g;

function normalize(s) {
  return s
    .toLowerCase()
    .replace(/[àáâãä]/g, "a").replace(/[èéêë]/g, "e").replace(/[ìíîï]/g, "i")
    .replace(/[òóôõö]/g, "o").replace(/[ùúûü]/g, "u").replace(/[ç]/g, "c")
    .replace(/ñ/g, "n").replace(APOSTROPHE_RE_G, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function splitSentences(text) {
  return text
    .split(/[.!?]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

// Words that merely end in "-ed" without being past-tense verbs. "need" was
// being read as past tense, so an ordinary "may need to move" counted as early
// past-tense narration.
const NOT_PAST_ED = new Set([
  "need", "feed", "seed", "weed", "speed", "breed", "bleed", "shed", "shred",
  "sped", "sled", "bed", "wed", "red", "stead", "creed", "greed", "deed", "reed",
  "proceed", "exceed", "succeed", "indeed", "embed", "hundred", "sacred", "naked",
  "wicked", "rugged", "ragged", "beloved", "kindred",
]);

function isPastTense(word) {
  const w = word.toLowerCase();
  if (PAST_TENSE_IRREGULAR.has(w)) return true;
  if (NOT_PAST_ED.has(w)) return false;
  if (/ed$/.test(w) && w.length > 3) return true;
  // Italian imperfetto
  if (/(avo|evo|ivo|avo|evi|eva|ivamo|evate|ivano|avamo|avate)$/.test(w) && w.length > 4) return true;
  // Spanish preterite — only the unmistakable multi-letter endings. A bare
  // "o", "e" or "i" used to count, which made ordinary Italian words ending
  // in "o" ("marco", "quando", "capisco") read as past-tense verbs.
  if (/(aste|amos|asteis|aron|iste|imos|isteis|ieron)$/.test(w) && w.length > 4) return true;
  return false;
}

// Weekday and month names are never somebody's name. "Saturday", "in March",
// "on Monday" are plain calendar references — the day something happened, not a
// third party dropped into the message — so they must not count as an early
// proper name. Only a dated phrase built around one ("last Saturday", "next
// March") is read the way it was before.
const CALENDAR_WORDS = new Set([
  // English — weekdays and months, in full and abbreviated
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  "mon", "tue", "tues", "wed", "thu", "thur", "thurs", "fri", "sat", "sun",
  "january", "february", "march", "april", "june", "july", "august",
  "september", "october", "november", "december",
  // Italian
  "lunedi", "martedi", "mercoledi", "giovedi", "venerdi", "sabato", "domenica",
  "gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio",
  "agosto", "settembre", "ottobre", "novembre", "dicembre",
  // Spanish
  "lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo",
  "enero", "febrero", "abril", "mayo", "junio", "julio", "agosto",
  "septiembre", "setiembre", "octubre", "noviembre", "diciembre",
]);

// The words that turn a calendar name into a dated phrase, so "next Saturday"
// and "last March" keep being read as they were before.
const DATED_QUALIFIERS = new Set([
  "next", "last", "this", "coming", "past", "previous", "following", "upcoming",
  "every", "each", "another", "same",
  "prossimo", "prossima", "scorso", "scorsa", "questo", "questa", "ogni",
  "proximo", "proxima", "pasado", "pasada", "este", "esta", "cada", "otro", "otra",
]);

// True when the token opens a sentence: nothing precedes it but whitespace or
// quotes, or the last real character before it closes a sentence.
function isSentenceStart(raw, idx) {
  const before = raw.slice(0, idx).replace(/["'“”‘’([\s]+$/, "").trimEnd();
  return before === "" || /[.!?…:;\n\-–—]$/.test(before);
}

function isProperName(token, isFirstInSentence, prevToken = "") {
  if (!token) return false;
  if (token.length < 2) return false;
  if (token[0] !== token[0].toUpperCase()) return false;
  if (token.toLowerCase() === "i") return false;
  if (isFirstInSentence) return false;
  if (CALENDAR_WORDS.has(normalize(token))) {
    return DATED_QUALIFIERS.has(normalize(String(prevToken || "")));
  }
  if (COMMON_WORDS.has(token.toLowerCase())) return false;
  if (token === token.toUpperCase() && token.length > 1) return false;
  return /^[A-Za-zÀ-ÿ]+$/.test(token);
}

// Longest-first match collection: when one flagged wording sits inside another
// (e.g. "pretty much what happened" inside "that's pretty much what happened"),
// it counts once instead of inflating the marker's weight or repeating the same
// quote in the explanations.
function collectMatches(list, squashedText) {
  const found = list.filter((p) => squashedText.includes(normalize(p)));
  found.sort((a, b) => b.length - a.length);
  const kept = [];
  for (const p of found) {
    if (!kept.some((k) => normalize(k).includes(normalize(p)))) kept.push(p);
  }
  return kept;
}

// Whole-word / whole-phrase match inside the squashed text. A short marker like
// "ish" has to be its own word — matched as a bare substring it was found inside
// "finish", flagging vague timing on a sentence that has none. Multi-word phrases
// still match across the spaces between their words.
function containsWord(squashedText, phrase) {
  const p = normalize(phrase);
  if (!p) return false;
  const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^| )${escaped}(?: |$)`).test(squashedText);
}

// How many times a marker appears as a whole word / whole phrase, so "wait" is
// never counted inside "waiting".
function countWord(squashedText, phrase) {
  const p = normalize(phrase);
  if (!p) return 0;
  const escaped = p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return (squashedText.match(new RegExp(`(?:^| )${escaped}(?= |$)`, "g")) || []).length;
}

// ─── Typo tolerance ──────────────────────────────────────────────

// The markers are matched as exact wordings, so a message that misspells one of
// them used to lose that marker completely — a careless texter scored as more
// honest than a careful one, which is backwards. A token that is not itself a
// marker word and sits one small slip away from a long one is read as that
// word, so "honistly", "allready", "enywhere" and "overracting" are matched.
// Three guards keep this from inventing markers: a word is only corrected when
// it is itself long enough to be unmistakable (eight letters or more — at seven
// "feather" is one slip from "father"), the word it is corrected to is never
// shorter than six letters, and a token is only replaced when exactly one
// candidate is within reach, so nothing is guessed between two possible words.
const MIN_REPAIR_LEN = 6;
const MIN_REPAIR_TOKEN_LEN = 8;

// Levenshtein distance with a swapped pair counted as the single slip it
// usually is ("swaer" / "swear"), stopping as soon as the cap is exceeded.
function editDistance(a, b, cap) {
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  let d0 = new Array(b.length + 1).fill(0);
  let d1 = Array.from({ length: b.length + 1 }, (_, j) => j);
  let d2 = new Array(b.length + 1).fill(0);
  for (let i = 1; i <= a.length; i++) {
    d2[0] = i;
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(d1[j] + 1, d2[j - 1] + 1, d1[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        v = Math.min(v, d0[j - 2] + 1);
      }
      d2[j] = v;
      if (v < rowMin) rowMin = v;
    }
    if (rowMin > cap) return cap + 1;
    const spare = d0;
    d0 = d1;
    d1 = d2;
    d2 = spare;
  }
  return d1[b.length];
}

// Every word the markers look for, gathered per language and bucketed by length
// so a correction only ever compares against words of a similar size. Built on
// first use, which is also why the lists are collected here rather than at
// module level: several of them are declared further down the file.
let VOCAB = null;
function markerVocabulary() {
  if (VOCAB) return VOCAB;
  // English, including the Italian and Spanish phrases written into the shared
  // lists — those are matched by the same marker, so they belong with it.
  const enLists = [
    CURSE_WORDS, NEGATIVE_WORDS, PAST_TENSE_IRREGULAR, PET_NAMES, TOPIC_WORDS_7,
    WORDS_14, PHRASES_11, WORDS_15, WORDS_16, ENDERING_24, QUALIFIERS_26, HEDGES_27,
    FORMAL_30, DEFLECTION_31, INDIGNATION_36, GUILT_37, REASSURANCE_38, VICTIM_39,
    MINIMIZATION_40, CONTRADICTION_PAIRS, EVASIVE_OPENINGS, INVALIDATING_55,
    SELECTIVE_Q_56, TIMELINE_MARKERS_57, DISTANCING_58, RESPONSIBILITY_59, AMBIGUITY_60,
    CERTAINTY_61, CONTROL_64, BLAME_REVERSAL_65, REASSURANCE_66, NARRATIVE_EDITS_67,
    ACCOMMODATION_68, HUMOR_DISCLAIM_70, DISBELIEF_REVERSAL_71, REPEAT_DEFLECTION_72,
    ANSWER_FUTILITY_73, CREDIBILITY_ATTACK_74, ABSOLUTE_DENIAL_75, VAGUE_TIMELINE_76,
    RESIST_CHECKIN_77, ALT_EXPLANATION_78, COVERT_CHANGE_79, WITHHELD_80, BURY_RECORD_81,
    KEEP_ALTERED_82, PAST_FAVORS_83, PRIOR_BIAS_84, CHARACTER_CLAIM_85,
    UNNAMED_OFFENSE_87, VICTIM_SCRIPT_89, CLOSURE_96, PERMANENCE_96,
  ];
  const itLists = [
    IT_CURSE_WORDS, IT_NEGATIVE_WORDS, IT_PAST_TENSE_IRREGULAR, IT_PET_NAMES,
    IT_TOPIC_WORDS_7, IT_WORDS_14, IT_PHRASES_11, IT_WORDS_15, IT_WORDS_16,
    IT_ENDERING_24, IT_QUALIFIERS_26, IT_HEDGES_27, IT_FORMAL_30, IT_DEFLECTION_31,
    IT_INDIGNATION_36, IT_GUILT_37, IT_REASSURANCE_38, IT_VICTIM_39,
    IT_MINIMIZATION_40, IT_EVASIVE_OPENINGS, IT_QUESTION_STARTERS,
    IT_CONTRADICTION_PAIRS, IT_COMMON_WORDS, IT_INVALIDATING_55,
    IT_CREDIBILITY_ATTACK_74, IT_ABSOLUTE_DENIAL_75, IT_CHARACTER_CLAIM_85,
  ];
  const esLists = [
    ES_CURSE_WORDS, ES_NEGATIVE_WORDS, ES_PAST_TENSE_IRREGULAR, ES_PET_NAMES,
    ES_TOPIC_WORDS_7, ES_WORDS_14, ES_PHRASES_11, ES_WORDS_15, ES_WORDS_16,
    ES_ENDERING_24, ES_QUALIFIERS_26, ES_HEDGES_27, ES_FORMAL_30, ES_DEFLECTION_31,
    ES_INDIGNATION_36, ES_GUILT_37, ES_REASSURANCE_38, ES_VICTIM_39,
    ES_MINIMIZATION_40, ES_EVASIVE_OPENINGS, ES_QUESTION_STARTERS,
    ES_CONTRADICTION_PAIRS, ES_COMMON_WORDS, ES_INVALIDATING_55,
    ES_CREDIBILITY_ATTACK_74, ES_ABSOLUTE_DENIAL_75, ES_CHARACTER_CLAIM_85,
  ];
  const it = wordsOf(itLists);
  const es = wordsOf(esLists);
  // Each word belongs to exactly one language: the Italian and Spanish lists
  // claim their own first, and everything else counts as English.
  const en = new Set();
  for (const word of wordsOf(enLists)) {
    if (!it.has(word) && !es.has(word)) en.add(word);
  }
  VOCAB = { en: bucketByLength(en), it: bucketByLength(it), es: bucketByLength(es) };
  return VOCAB;
}

function wordsOf(lists) {
  const out = new Set();
  for (const list of lists) {
    for (const entry of list) {
      for (const part of (Array.isArray(entry) ? entry : [entry])) {
        for (const word of String(part).split(" ")) {
          const w = normalize(word);
          if (w && w.length >= MIN_REPAIR_LEN) out.add(w);
        }
      }
    }
  }
  return out;
}

function bucketByLength(words) {
  const byLen = new Map();
  for (const word of words) {
    if (!byLen.has(word.length)) byLen.set(word.length, new Set());
    byLen.get(word.length).add(word);
  }
  return byLen;
}

// The language the message is written in, judged by how many of its words are
// already known marker words in each language. The language the member reads the
// app in settles a tie.
function messageLanguage(tokens, fallback) {
  const vocab = markerVocabulary();
  const score = { en: 0, it: 0, es: 0 };
  for (const token of tokens) {
    for (const language of ["it", "es", "en"]) {
      const known = vocab[language].get(token.length);
      if (known && known.has(token)) { score[language] += 1; break; }
    }
  }
  let best = fallback;
  let bestScore = 0;
  for (const language of ["en", "it", "es"]) {
    if (score[language] > bestScore) { best = language; bestScore = score[language]; }
  }
  return best;
}

function repairTypos(text, lang = "en") {
  if (!text) return text;
  const tokens = text.split(" ");
  const vocab = markerVocabulary()[messageLanguage(tokens, lang)];
  return tokens
    .map((token) => {
      if (token.length < MIN_REPAIR_TOKEN_LEN) return token;
      // An ordinary word is left exactly as written; only an unrecognised
      // token is considered for correction.
      if (COMMON_WORDS.has(token)) return token;
      // One slip on a six-to-nine-letter word, two once the word is long
      // enough to carry it — and even then the first letter must agree.
      const cap = token.length >= 10 ? 2 : 1;
      const candidates = [];
      for (let len = token.length - cap; len <= token.length + cap; len++) {
        const bucket = vocab.get(len);
        if (!bucket) continue;
        for (const word of bucket) {
          if (word === token) return token;
          if (cap === 2 && word[0] !== token[0]) continue;
          if (editDistance(token, word, cap) <= cap) candidates.push(word);
        }
      }
      return candidates.length === 1 ? candidates[0] : token;
    })
    .join(" ");
}

// ─── Analysis ────────────────────────────────────────────────────

// Markers the owner has called out as loud signals in their own right, with how
// heavily each one weighs. Every other marker counts once per instance, exactly
// as before. Tune a value here to make a marker louder or quieter.
export function analyzeText(rawText, lang = "en") {
  const raw = rawText || "";
  // Misspellings of the marked wordings are repaired before matching, so a
  // sloppy message is read for what it says rather than scored as if the
  // marker were absent.
  const squashed = repairTypos(normalize(raw), lang);
  const words = squashed ? squashed.split(" ") : [];
  // Tokens carry no punctuation, so their position in the raw text is kept
  // alongside them — that is the only way to tell a sentence-opener
  // ("Non", "Pero", "Quizás") from a third party's name.
  const tokenRe = /[A-Za-zÀ-ÿ''-]+/g;
  const tokens = [];
  const tokenStarts = [];
  let tokenMatch;
  while ((tokenMatch = tokenRe.exec(raw)) !== null) {
    tokens.push(tokenMatch[0]);
    tokenStarts.push(tokenMatch.index);
  }

  const first = (n) => words.slice(0, n);
  const firstJoined = (n) => first(n).join(" ");
  const inFirst = (n, w) => first(n).includes(w);

  const params = [];
  const it = lang === "it";
  const es = lang === "es";

  // Helper: build a param with EN (inline), IT, or ES (from catalog) name/detail.
  // Also collects the actual matched words/phrases from the hit object so the
  // Expert Opinion LLM can quote the exact language that set off each behavior.
  const mk = (num, hit, enName, enDetail) => {
    const matches = [];
    const addMatch = (v) => {
      if (!v || typeof v !== "string") return;
      v.split(",").map((s) => s.trim()).filter(Boolean).forEach((s) => {
        if (s && s !== "(pattern match)" && !matches.includes(s)) matches.push(s);
      });
    };
    addMatch(hit.words); addMatch(hit.phrase); addMatch(hit.word);
    addMatch(hit.name); addMatch(hit.slip); addMatch(hit.first); addMatch(hit.second);
    if (Array.isArray(hit.matches)) hit.matches.forEach(addMatch);
    return {
      number: num,
      name: it ? PARAM_META_IT[num].name : es ? PARAM_META_ES[num].name : enName,
      triggered: hit.triggered,
      count: hit.triggered ? Math.min(COUNT_CAP[num] || 3, hit.count != null ? hit.count : 1) : 0,
      matches: hit.triggered ? matches.slice(0, 6) : [],
      detail: it ? PARAM_META_IT[num].detail(hit) : es ? PARAM_META_ES[num].detail(hit) : enDetail,
    };
  };

  // 1
  {
    const hits = first(9).filter((w) => CURSE_WORDS.includes(w));
    params.push(mk(1, { triggered: hits.length > 0, words: hits.join(", ") },
      "Curse word in first 9 words",
      hits.length ? `Found "${hits.join(", ")}" in the opening words.` : "No curse words in the first 9 words."));
  }

  // 2
  {
    const hit = inFirst(6, "i");
    params.push(mk(2, { triggered: hit },
      '"I" in the first 6 words',
      hit ? 'The word "I" appears in the first 6 words.' : 'The word "I" is not in the first 6 words.'));
  }

  // 3
  {
    // Spanish preterite keeps an accent on its final vowel ("llegué", "habló",
    // "comí"), and normalisation drops it. The raw token is checked too, or an
    // ordinary "llegué tarde" reads as having no past tense at all.
    const accentedPast = es
      ? tokens.slice(0, 12).filter((w) => /[éóí]$/i.test(w) && normalize(w).length > 3 && !["cafe", "bebe"].includes(normalize(w)))
      : [];
    // An Italian message is never read against the Spanish past forms that
    // happen to be everyday Italian words ("di", "dio", "vino").
    const hits = first(12)
      .filter((w) => !(it && IT_NOT_PAST_VERB.has(w)) && isPastTense(w))
      .concat(accentedPast);
    params.push(mk(3, { triggered: hits.length > 0, word: hits[0] || "" },
      "Past-tense verb in first 12 words",
      hits.length ? `Past-tense verb "${hits[0]}" found early.` : "No past-tense verb in the first 12 words."));
  }

  // 4
  {
    const negs = first(40).filter((w) => NEGATIVE_WORDS.has(w));
    params.push(mk(4, { triggered: negs.length >= 2, first: negs[0] || "", second: negs[1] || "" },
      "Double negative in first 40 words",
      negs.length >= 2 ? `Two negations ("${negs.slice(0, 2).join('" and "')}") in the first 40 words.` : "Fewer than two negations in the first 40 words."));
  }

  // 5
  {
    // A pet name only counts when it is used as an address — "Baby, come here",
    // "thanks, love". The same words double as ordinary verbs, and "you loved,
    // love, her" is a comma-spliced verb, not someone being called "love". So a
    // match that follows a subject pronoun, or that is followed by an object
    // pronoun, is the verb and is left alone.
    const ADDRESS_SUBJECTS = new Set(["i", "you", "we", "they", "he", "she", "to"]);
    const ADDRESS_OBJECTS = new Set(["her", "him", "them", "me", "us", "it"]);
    const wordBefore = (idx) =>
      normalize(raw.slice(0, idx).trim().split(/[\s,.;:!?"'()]+/).filter(Boolean).pop() || "");
    const wordAfter = (idx) =>
      normalize(raw.slice(idx).trim().split(/[\s,.;:!?"'()]+/).filter(Boolean)[0] || "");
    let hit = null;
    for (const p of PET_NAMES) {
      const re = new RegExp("\\b" + p.replace(/ /g, "\\s+") + "\\b\\s*,", "gi");
      let m;
      while ((m = re.exec(raw)) !== null) {
        const tail = wordAfter(m.index + m[0].length);
        if (ADDRESS_OBJECTS.has(tail)) continue;
        // "love, love, love that song" is the verb repeated, not three addresses.
        if (normalize(p) === tail) continue;
        if (ADDRESS_SUBJECTS.has(wordBefore(m.index))) continue;
        hit = p;
        break;
      }
      if (hit) break;
    }
    params.push(mk(5, { triggered: !!hit, word: hit || "" },
      "Pet name followed by a comma",
      hit ? `"${hit}," — a pet name directly followed by a comma.` : "No pet name followed by a comma."));
  }

  // 6
  {
    const extraSpaces = / {3,}/.test(raw);
    const tripleNewlines = /\n[ \t]*\n[ \t]*\n/.test(raw);
    const triggered = extraSpaces || tripleNewlines;
    params.push(mk(6, { triggered },
      "More than a double space between paragraphs",
      triggered ? "Excessive spacing detected between lines/paragraphs." : "Normal spacing between paragraphs."));
  }

  // 7
  {
    const block = first(80);
    const hits = block.filter((w) => TOPIC_WORDS_7.has(w)); if (/\bill\b/i.test(raw)) hits.push("ill"); // "I'll" arrives as "ill" once the apostrophe is stripped
    // "broke" carries two unrelated meanings and only one of them is a heavy
    // topic. As the past tense of "break" it states an action the writer took
    // — "I broke a wall", "I broke your chair" — which is a truthful account of
    // what happened, not a money problem. The money sense is the adjective, and
    // it always arrives with a copula or an intensifier: "I'm broke", "we were
    // broke", "so broke", "broke as a joke". Bare "I broke …" never counts.
    const MONEY_BROKE_BEFORE = new Set([
      "im", "am", "is", "are", "was", "were", "been", "youre", "hes", "shes",
      "theyre", "so", "too", "totally", "completely", "flat", "dead", "pretty",
      "always", "still", "now",
    ]);
    const moneyBroke = block.some((w, i) => {
      if (w !== "broke") return false;
      const before = block[i - 1];
      if (before === "as") return false;
      if (block[i + 1] === "as") return true;
      // A bare copula ("was broke") also describes a broken object — "the chair
      // was broke". It is only the money sense when a person is the subject:
      // "I was broke", "we were broke".
      if (before === "am" || before === "is" || before === "are" || before === "was" || before === "were" || before === "been") {
        return ["i", "we", "you", "they", "he", "she"].includes(block[i - 2]);
      }
      return MONEY_BROKE_BEFORE.has(before);
    });
    if (moneyBroke) hits.push("broke");
    const unique = [...new Set(hits)].slice(0, 4).join(", ");
    params.push(mk(7, { triggered: hits.length > 0, words: unique },
      "Heavy topics in first 80 words (parents, illness, money, depression…)",
      hits.length ? `Mentions "${unique}" early in the message.` : "No heavy topics in the first 80 words."));
  }

  // 8
  {
    const hit = inFirst(3, "you");
    params.push(mk(8, { triggered: hit },
      '"you" in the first 3 words',
      hit ? 'The message opens by addressing "you".' : '"you" is not in the first 3 words.'));
  }

  // 9
  {
    let name = null;
    for (let i = 0; i < Math.min(60, tokens.length); i++) {
      const prev = i > 0 ? tokens[i - 1] : "";
      if (isProperName(tokens[i], isSentenceStart(raw, tokenStarts[i]), prev)) { name = tokens[i]; break; }
    }
    params.push(mk(9, { triggered: !!name, name: name || "" },
      "Third-party name dropped in first 60 words",
      name ? `Proper name "${name}" appears early.` : "No third-party name dropped in the first 60 words."));
  }

  // 10
  {
    const hit = firstJoined(50).includes("you dont know");
    params.push(mk(10, { triggered: hit },
      '"you don\'t know" in the first 50 words',
      hit ? 'The phrase "you don\'t know" appears early.' : 'No "you don\'t know" in the first 50 words.'));
  }

  // 11
  {
    const block = firstJoined(75);
    const hits = PHRASES_11.filter((p) => block.includes(normalize(p)));
    params.push(mk(11, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Dismissive/dramatic phrases in first 75 words",
      hits.length ? `Found "${hits[0]}" in the first 75 words.` : "None of the flagged phrases appear in the first 75 words."));
  }

  // 12
  {
    const hit = squashed.includes("hope youre good") || squashed.includes("hope you are good") || squashed.includes("spero che tu stia bene") || squashed.includes("spero tu stia bene");
    params.push(mk(12, { triggered: hit },
      '"hope you\'re good" anywhere',
      hit ? 'The phrase "hope you\'re good" appears in the message.' : 'No "hope you\'re good" in the message.'));
  }

  // 13
  {
    const hit = firstJoined(90).includes("narcissist") || firstJoined(90).includes("narcisista");
    params.push(mk(13, { triggered: hit },
      '"narcissist" in the first 90 words',
      hit ? 'The word "narcissist" appears early.' : 'No "narcissist" in the first 90 words.'));
  }

  // 14
  {
    const hits = first(15).filter((w) => WORDS_14.includes(w));
    const unique = [...new Set(hits)].join(", ");
    params.push(mk(14, { triggered: hits.length > 0, words: unique },
      "Family/legal words in first 15 words",
      hits.length ? `Found "${unique}" in the opening words.` : "None of those words in the first 15 words."));
  }

  // 15
  {
    let hit = null;
    for (const w of WORDS_15) {
      const re = new RegExp("\\b" + w.replace(/ /g, "\\s+") + "\\b\\s*(?:\\.{3,}|\u2026)", "i");
      if (re.test(raw)) { hit = w; break; }
    }
    params.push(mk(15, { triggered: !!hit, word: hit || "" },
      "Emotional word followed by ellipsis (…)",
      hit ? `"${hit}…" — an emotional word followed by three or more dots.` : "No flagged word followed by an ellipsis."));
  }

  // 16
  {
    // A word another marker has already claimed is not filed a second time
    // here: "I swear" is excessive reassurance (38), so the "swear" inside it
    // must not also read as an accusatory word in the opening.
    const claimedByReassurance = new Set(
      REASSURANCE_38.filter((p) => squashed.includes(normalize(p)))
        .flatMap((p) => normalize(p).split(" "))
    );
    const hits = first(20).filter((w) => WORDS_16.includes(w) && !claimedByReassurance.has(w));
    params.push(mk(16, { triggered: hits.length > 0, words: hits.join(", ") },
      "Accusatory words in first 20 words",
      hits.length ? `Found "${hits.join(", ")}" in the opening words.` : "None of those words in the first 20 words."));
  }

  // 17
  {
    const segments = raw.split(/[.]+/).map((s) => s.trim()).filter(Boolean);
    const shortInner = segments.slice(1, -1).some((s) => {
      const wc = (s.match(/[A-Za-zÀ-ÿ''-]+/g) || []).length;
      return wc >= 1 && wc <= 3;
    });
    params.push(mk(17, { triggered: shortInner },
      "Full stops with fewer than 4 words between them",
      shortInner ? "Choppy sentences — periods placed with fewer than 4 words between them." : "No abnormally short segments between full stops."));
  }

  // 18
  {
    const exclaimHits = raw.match(/!{3,}/g) || [];
    const count = exclaimHits.length;
    params.push(mk(18, { triggered: count > 1, count, matches: exclaimHits.slice(0, 3) },
      '"!!!" used more than once',
      count > 1 ? `"!!!" appears ${count} times.` : `"!!!" is not used more than once.`));
  }

  // 19
  {
    const strictHit = splitSentences(raw).some((s) => {
      const n = normalize(s);
      return n.includes("if") && (n.includes("apologise") || n.includes("apologize"));
    }) || splitSentences(raw).some((s) => {
      const n = normalize(s);
      return n.includes("se") && (n.includes("scuso") || n.includes("scusami") || n.includes("dispiace"));
    });
    params.push(mk(19, { triggered: strictHit },
      '"if" and "apologise" in the same sentence',
      strictHit ? 'A sentence contains both "if" and "apologise/apologize".' : 'No sentence combines "if" with "apologise".'));
  }

  // 20
  {
    const hit = splitSentences(raw).some((s) => {
      const n = normalize(s);
      return (n.includes("mind") && n.includes("tricks")) || (n.includes("mente") && n.includes("trucchetti"));
    });
    params.push(mk(20, { triggered: hit },
      '"mind" and "tricks" in the same sentence',
      hit ? 'A sentence contains both "mind" and "tricks".' : 'No sentence combines "mind" and "tricks".'));
  }

  // 21
  {
    const hit = firstJoined(23).includes("coward") || firstJoined(23).includes("vigliacco") || firstJoined(23).includes("vigliacca");
    params.push(mk(21, { triggered: hit },
      '"coward" in the first 23 words',
      hit ? 'The word "coward" appears early.' : 'No "coward" in the first 23 words.'));
  }

  // 22
  {
    const hit = splitSentences(raw).some((s) => {
      const n = normalize(s);
      return (n.includes("intentions") && n.includes("pure")) || (n.includes("intenzioni") && (n.includes("puro") || n.includes("pure")));
    });
    params.push(mk(22, { triggered: hit },
      '"intentions" and "pure" in the same phrase',
      hit ? 'A phrase contains both "intentions" and "pure".' : 'No phrase combines "intentions" and "pure".'));
  }

  // 23
  {
    const hit = squashed.includes("i have a kind heart") || squashed.includes("ho un cuore gentile") || squashed.includes("ho un cuore buono");
    params.push(mk(23, { triggered: hit },
      '"I have a kind heart" sequence',
      hit ? 'The exact sequence "I have a kind heart" is present.' : 'That sequence does not appear.'));
  }

  // 24
  {
    let hit = null;
    const phrases = ["come on now", "dai su", "andiamo su", "dai ora", "venga", "vamos", "venga ya", "vamos ya"];
    let idx = -1;
    for (const ph of phrases) {
      idx = squashed.indexOf(ph);
      if (idx !== -1) break;
    }
    if (idx !== -1) {
      const tail = squashed.slice(idx).split(" ").slice(0, 10).join(" ");
      hit = ENDERING_24.find((e) => tail.includes(normalize(e)));
    }
    params.push(mk(24, { triggered: !!hit, word: hit || "" },
      '"come on now" followed by an endearing term',
      hit ? `"come on now" is followed by the endearing term "${hit}".` : '"come on now" is not followed by an endearing term.'));
  }

  // 25
  {
    const slips = [];
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i].toLowerCase() === tokens[i + 1].toLowerCase() && tokens[i].length > 1) {
        slips.push(`repeated word "${tokens[i]}"`);
        break;
      }
    }
    if (!slips.length && /([a-zA-Z])\1{3,}/.test(raw)) {
      slips.push("stretched/typo spelling (e.g. repeated letters)");
    }
    const allow = new Set(["hi there", "hey there", "good morning", "good night", "thank you", "take care", "see you", "lets talk", "lets go", "my bad", "im sorry", "i see", "you know", "you too", "no worries", "love you", "miss you", "ciao ciao", "ti amo", "grazie mille"]);
    if (!slips.length) {
      // A two-word group is only a slip when it is a fragment. "Nothing
      // happened." is a whole sentence — a subject and its verb — so a group
      // whose second word is a verb is left alone; "the car." or "not my
      // problem." still counts.
      const VERBS_25 = new Set([
        "is", "was", "were", "are", "am", "be", "been", "do", "does", "did", "done",
        "have", "has", "had", "will", "would", "can", "could", "should", "might", "must",
        "got", "get", "gets", "go", "goes", "went", "come", "comes", "came",
        "know", "knows", "think", "thinks", "say", "says", "said", "tell", "tells", "told",
        "want", "wants", "need", "needs", "remember", "forget", "forgot",
        "happen", "happens", "happened", "lie", "lies", "lied", "stay", "stayed",
        "sleep", "slept", "work", "worked", "try", "tried", "call", "called",
        "text", "texted", "wait", "waited", "left", "leave", "forgive", "apologize",
        "ero", "era", "sono", "stato", "fatto", "detto", "ricordo", "successo",
        "estaba", "estuve", "fue", "paso", "recuerdo", "siento",
      ]);
      for (const s of splitSentences(raw)) {
        const words = s.match(/[A-Za-zÀ-ÿ''-]+/g) || [];
        const second = (words[1] || "").toLowerCase();
        if (words.length === 2 && !allow.has(normalize(s)) && !VERBS_25.has(second) && !isPastTense(second)) {
          slips.push(`two-word fragment "${s}"`);
          break;
        }
      }
    }
    params.push(mk(25, { triggered: slips.length > 0, slip: slips[0] || "" },
      "Unintentional grammar mistakes / freudian slips",
      slips.length ? `Possible slip detected: ${slips[0]}.` : "No obvious freudian slips or unprovoked mistakes detected."));
  }

  // 26
  {
    const matchedQ26 = QUALIFIERS_26.filter((q) => squashed.includes(normalize(q)));
    let count = matchedQ26.reduce((acc, q) => acc + (squashed.split(normalize(q)).length - 1), 0);
    const earlyHonestly = first(18).includes("honestly");
    const q26Triggered = count > 1 || earlyHonestly;
    if (earlyHonestly && count < 1) count = 1;
    params.push(mk(26, { triggered: q26Triggered, count, matches: matchedQ26 },
      "Overuse of sincerity qualifiers (honestly, literally, basically…)",
      q26Triggered ? `${count} sincerity qualifier${count === 1 ? "" : "s"} — over-asserting honesty.` : "No overuse of sincerity qualifiers."));
  }

  // 27
  {
    const matchedH27 = HEDGES_27.filter((h) => squashed.includes(normalize(h)));
    const count = matchedH27.reduce((acc, h) => acc + (squashed.split(normalize(h)).length - 1), 0);
    params.push(mk(27, { triggered: count > 1, count, matches: matchedH27 },
      "Hedging / distancing language (I think, maybe, sort of…)",
      count > 1 ? `${count} hedging phrases — softening claims.` : "No repeated hedging language."));
  }

  // 28
  {
    const genericYou = splitSentences(raw).filter((s) => {
      const n = normalize(s);
      return (n.includes("you") || n.includes("tu")) && !n.startsWith("i ") && !n.startsWith("io ") && !n.includes(" i ") && !n.includes(" io ");
    }).length;
    params.push(mk(28, { triggered: genericYou > 2, count: genericYou },
      'Third-person self-reference (generic "you" instead of "I")',
      genericYou > 2 ? `${genericYou} sentences use generic "you" — distancing from own actions.` : "No excessive third-person self-reference."));
  }

  // 29
  {
    const passiveRe = /\b(?:was|were|been|being|is|are|am|veniva|venivano|viene|vengono|era|erano|stato|stata)\s+(?:[a-zà-ÿ]+(?:ed|ato|uta|iti|ute)|taken|given|told|said|done|made|seen|kept|left|held|sent|brought|lost|broken|hidden|written|spoken|chosen|thrown|driven|eaten|forgotten|found|shown|stolen|worn|torn|beaten|blown|drawn|grown|known)\b/gi;
    const passiveHits = raw.match(passiveRe) || [];
    params.push(mk(29, { triggered: passiveHits.length > 1, count: passiveHits.length, matches: passiveHits.slice(0, 3) },
      "Passive voice (avoiding personal agency)",
      passiveHits.length > 1 ? `${passiveHits.length} passive-voice constructions detected.` : "No repeated passive-voice constructions."));
  }

  // 30
  {
    const hits = FORMAL_30.filter((f) => squashed.includes(normalize(f)));
    params.push(mk(30, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Overly formal or stilted phrasing",
      hits.length ? `Formal phrasing "${hits[0]}" detected.` : "No sudden formal phrasing."));
  }

  // 31
  {
    const hits = deflectionHits(DEFLECTION_31, raw, squashed, splitSentences(raw), normalize);
    params.push(mk(31, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Sudden topic change / deflection",
      hits.length ? `Deflection phrase "${hits[0]}" detected.` : "No deflection phrases detected."));
  }

  // 32
  {
    const doubleQ = /\?{2,}/.test(raw) || /\?\s+\?/.test(raw);
    const back = QUESTION_BACK_32.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(32, { triggered: doubleQ || back.length > 0, phrase: back[0] || "", count: back.length },
      "Answering a question with a question",
      doubleQ ? 'Consecutive "??" or stacked questions — turning it back on the accuser.'
        : back.length ? `Question turned back on the asker: "${back[0]}".` : "No question-with-a-question pattern."));
  }

  // 33
  {
    const sentences = splitSentences(raw);
    const longest = sentences.reduce((m, s) => Math.max(m, (s.match(/[A-Za-zÀ-ÿ''-]+/g) || []).length), 0);
    const triggered = longest > 40 || words.length > 250;
    params.push(mk(33, { triggered, longest, total: words.length },
      "Over-explaining / unnecessary detail",
      triggered ? `Long-winded — longest sentence ${longest} words, total ${words.length} words.` : "No excessive over-explaining."));
  }

  // 34
  {
    const opening = firstJoined(3);
    const hit = EVASIVE_OPENINGS.find((o) => opening.startsWith(normalize(o)));
    params.push(mk(34, { triggered: !!hit, word: hit || "" },
      "Delayed or evasive opening (Well…, Look…, Listen…)",
      hit ? `Opens with evasive "${hit}".` : "No evasive opening detected."));
  }

  // 35
  {
    const conjStarts = splitSentences(raw).filter((s) => {
      const n = normalize(s);
      return n.startsWith("and ") || n.startsWith("but ") || n.startsWith("so ") || n.startsWith("or ") ||
        n.startsWith("e ") || n.startsWith("ma ") || n.startsWith("quindi ") || n.startsWith("o ");
    }).length;
    params.push(mk(35, { triggered: conjStarts > 2, count: conjStarts },
      "Non-sequiturs / scattered sentence starts",
      conjStarts > 2 ? `${conjStarts} sentences start with conjunctions — scattered flow.` : "No scattered sentence flow."));
  }

  // 36
  {
    const hits = INDIGNATION_36.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(36, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Feigned indignation (how dare you…)",
      hits.length ? `Indignant phrase "${hits[0]}" detected.` : "No feigned indignation."));
  }

  // 37
  {
    const hits = GUILT_37.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(37, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Guilt-tripping (after everything I've done…)",
      hits.length ? `Guilt-trip phrase "${hits[0]}" detected.` : "No guilt-tripping detected."));
  }

  // 38
  {
    const matchedR38 = REASSURANCE_38.filter((p) => squashed.includes(normalize(p)));
    const count = matchedR38.reduce((acc, p) => acc + (squashed.split(normalize(p)).length - 1), 0);
    // One oath in the opening line already over-asserts; further down it takes two.
    const openingOath = matchedR38.some((p) => firstJoined(40).includes(normalize(p)));
    // A promise vouched for by knowing the writer ("you know I would tell you if
    // something was going on") takes the place of the answer itself, so one is
    // already the tell — it needs no second oath standing behind it.
    const vouched = REASSURANCE_38_VOUCH.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(38, { triggered: count > 1 || openingOath || vouched.length > 0, count: Math.max(count, 1), matches: [...matchedR38, ...vouched] },
      "Excessive reassurance (I promise, I swear…)",
      vouched.length ? `Reassurance vouched for by knowing the writer ("${vouched[0]}") — the promise stands where an answer should be.`
        : count > 1 ? `${count} reassurance phrases — over-asserting trustworthiness.`
          : openingOath ? `An oath in the opening line ("${matchedR38[0]}") — asserting trustworthiness instead of answering.`
            : "No excessive reassurance."));
  }

  // 39
  {
    const hits = VICTIM_39.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(39, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Victim positioning (I'm the one who's hurt…)",
      hits.length ? `Victim-positioning phrase "${hits[0]}" detected.` : "No victim positioning detected."));
  }

  // 40
  {
    const hits = MINIMIZATION_40.filter((p) => squashed.includes(normalize(p)));
    // A minimisation counts once. The list exists to recognise the different
    // ways the event gets waved away, not to count the same wave-away several
    // times: "that was the night, nothing interesting" is one attempt to shrink
    // the evening, so it weighs once however many phrasings it lands in.
    params.push(mk(40, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length ? 1 : 0, matches: hits },
      "Minimization (it's not a big deal, you're overreacting…)",
      hits.length ? `Minimizing phrases detected: "${hits.join('", "')}".` : "No minimization detected."));
  }

  // 41
  {
    let pair = null;
    for (const [pos, neg] of CONTRADICTION_PAIRS) {
      if (words.includes(pos) && (words.includes(neg) || (squashed.includes(pos + " not") && words.filter((w) => w === pos).length > 1))) { pair = [pos, neg]; break; }
    }
    params.push(mk(41, { triggered: !!pair, first: pair ? pair[0] : "", second: pair ? pair[1] : "" },
      "Self-contradiction (affirmative and negated same verb)",
      pair ? `Both "${pair[0]}" and "${pair[1]}" appear — possible contradiction.` : "No obvious self-contradiction detected."));
  }

  // 42
  {
    const hasAlways = words.includes("always") || words.includes("sempre");
    const hasNever = words.includes("never") || words.includes("mai");
    const hasRecent = words.includes("yesterday") || words.includes("tonight") || words.includes("earlier") || words.includes("last night") || words.includes("ieri") || words.includes("stasera") || words.includes("prima");
    const hasNeverBeen = squashed.includes("never been") || squashed.includes("havent been") || squashed.includes("first time") || squashed.includes("mai stato") || squashed.includes("prima volta");
    const triggered = (hasAlways && hasNever) || (hasRecent && hasNeverBeen);
    params.push(mk(42, { triggered },
      "Temporal inconsistency (conflicting time references)",
      triggered ? "Conflicting time references detected." : "No temporal inconsistency detected."));
  }

  // 43
  {
    const iCount = words.filter((w) => w === "i" || w === "io").length;
    const weCount = words.filter((w) => w === "we" || w === "us" || w === "our" || w === "noi" || w === "ci" || w === "nostro").length;
    const youCount = words.filter((w) => w === "you" || w === "your" || w === "tu" || w === "tua" || w === "tuo").length;
    const triggered = iCount >= 3 && weCount >= 2 && youCount >= 2;
    params.push(mk(43, { triggered, i: iCount, we: weCount, you: youCount },
      "Pronoun shifts (I → we → you)",
      triggered ? `Mixed pronouns — I(${iCount}), we(${weCount}), you(${youCount}).` : "No significant pronoun shifting."));
  }

  // 44
  {
    const qMatches = raw.match(/[^.!?]*\?{2,}/g) || [];
    const stmtQuestions = qMatches.filter((m) => {
      const firstWord = normalize(m).split(" ")[0];
      return !QUESTION_STARTERS.has(firstWord);
    });
    params.push(mk(44, { triggered: stmtQuestions.length > 0, count: stmtQuestions.length, matches: stmtQuestions.map((s) => s.trim()).slice(0, 3) },
      'Excessive question marks in statements ("I was at home??")',
      stmtQuestions.length > 0 ? `${stmtQuestions.length} statement(s) ending in "??" — defensive questioning.` : "No excessive question marks in statements."));
  }

  // 45
  {
    const capsWords = (raw.match(/\b[A-Z]{4,}\b/g) || []).filter((w) => !CAPS_ALLOW.has(w));
    params.push(mk(45, { triggered: capsWords.length > 0, word: capsWords[0] || "" },
      "All-caps outbursts",
      capsWords.length > 0 ? `All-caps word "${capsWords[0]}" — sudden shouting.` : "No all-caps outbursts."));
  }

  // 46
  {
    // A trailing-off fragment is marked by an ellipsis. Two dots is a stray
    // keystroke or a pause ("here we are.."), not the abandoned thought this
    // marker is looking for, so it takes the three-dot form (or the character).
    const ellipsisFrags = (raw.match(/[A-Za-zÀ-ÿ][^.!?\n]{0,40}(\.{3,}|…)/g) || []);
    const shortFrags = ellipsisFrags.filter((f) => (f.match(/[A-Za-zÀ-ÿ]+/g) || []).length < 5);
    const neverMind = squashed.includes("never mind") || squashed.includes("forget it") || squashed.includes("lascia stare") || squashed.includes("non importa");
    const triggered = shortFrags.length > 0 || neverMind;
    params.push(mk(46, { triggered },
      "Trailing-off fragments (I just… never mind)",
      triggered ? "Trailing-off or abandoned thought detected." : "No trailing-off fragments."));
  }

  // 47
  {
    const hit = squashed.includes("you know nothing") || squashed.includes("non sai niente") || squashed.includes("non sai nulla");
    params.push(mk(47, { triggered: hit },
      '"You know nothing" anywhere',
      hit ? 'The phrase "you know nothing" appears in the message.' : 'No "you know nothing" in the message.'));
  }

  // 48
  {
    const hit = squashed.includes("look im sorry if") || squashed.includes("look i am sorry if") || squashed.includes("senti mi dispiace se") || squashed.includes("guarda mi scuso se");
    params.push(mk(48, { triggered: hit },
      '"look, I\'m sorry if" anywhere',
      hit ? 'The phrase "look, I\'m sorry if" appears in the message.' : 'No "look, I\'m sorry if" in the message.'));
  }

  // 49
  {
    const hit = squashed.includes("dont know what youre talking about") || squashed.includes("non so di cosa stai parlando") || squashed.includes("non so di cosa parli");
    params.push(mk(49, { triggered: hit },
      '"don\'t know what you\'re talking about" anywhere',
      hit ? 'The phrase "don\'t know what you\'re talking about" appears in the message.' : 'No such phrase in the message.'));
  }

  // 50
  {
    const hit = squashed.includes("i heard that you") || squashed.includes("ho sentito che tu") || squashed.includes("ho saputo che tu");
    params.push(mk(50, { triggered: hit },
      '"I heard that you" anywhere',
      hit ? 'The phrase "I heard that you" appears in the message.' : 'No "I heard that you" in the message.'));
  }

  // 51
  {
    const hit = squashed.includes("i love you but") || squashed.includes("ti amo ma");
    params.push(mk(51, { triggered: hit },
      '"I love you but" anywhere',
      hit ? 'Affection immediately followed by a qualifier — "I love you but" is a classic manipulation pattern.' : 'No "I love you but" in the message.'));
  }

  // 52
  {
    const phrases = ["i dont feel safe", "non mi sento al sicuro", "non mi sento sicuro"];
    let inEarly = false;
    let occurrences = 0;
    for (const ph of phrases) {
      if (firstJoined(25).includes(ph)) inEarly = true;
      occurrences += squashed.split(ph).length - 1;
    }
    const triggered = inEarly || occurrences > 1;
    params.push(mk(52, { triggered, early: inEarly, occurrences },
      '"I don\'t feel safe" in first 25 words or repeated',
      triggered ? (inEarly && occurrences > 1 ? `"I don't feel safe" appears in the first 25 words and repeats ${occurrences} times overall.` : inEarly ? '"I don\'t feel safe" appears in the first 25 words.' : `"I don't feel safe" repeats ${occurrences} times overall.`) : '"I don\'t feel safe" is not used early or repeatedly.'));
  }

  // 53
  {
    const hit = squashed.includes("youre trying to control me") || squashed.includes("you are trying to control me") || squashed.includes("stai cercando di controllarmi") || squashed.includes("vuoi controllarmi");
    params.push(mk(53, { triggered: hit },
      '"You\'re trying to control me" anywhere',
      hit ? 'The phrase "you\'re trying to control me" appears — a deflection tactic that reframes accountability as control.' : 'No "you\'re trying to control me" in the message.'));
  }

  // 54
  {
    const hit = squashed.includes("stop trying to control me") || squashed.includes("smettila di controllarmi") || squashed.includes("smetti di controllarmi");
    params.push(mk(54, { triggered: hit },
      '"Stop trying to control me" anywhere',
      hit ? 'The phrase "stop trying to control me" appears — a defensive deflection that shifts blame onto the accuser.' : 'No "stop trying to control me" in the message.'));
  }

  // 55
  {
    const block = first(35);
    // Those words describe the person they are aimed at. "I went crazy", "it's
    // driving me crazy", "I'm going crazy" are the writer describing their own
    // state, not invalidating anyone, so a hit whose own clause points back at
    // the writer is left out. A second-person word in between means it is aimed
    // at the other person after all ("I think you're crazy").
    const SELF_WORDS = new Set(["i", "im", "me", "my", "myself", "io", "mi", "sono", "mio", "mia", "yo", "estoy"]);
    const OTHER_WORDS = new Set(["you", "youre", "your", "yours", "u", "tu", "tus", "tuyo", "tienes"]);
    const selfDirected = (i) => {
      for (let k = i - 1; k >= Math.max(0, i - 3); k--) {
        if (OTHER_WORDS.has(block[k])) return false;
        if (SELF_WORDS.has(block[k])) return true;
      }
      return false;
    };
    const hits = block.filter((w, i) => INVALIDATING_55.includes(w) && !selfDirected(i));
    const unique = [...new Set(hits)].join(", ");
    params.push(mk(55, { triggered: hits.length > 0, words: unique, count: hits.length },
      "Invalidating/accusatory words in first 35 words (crazy, delusional, lies…)",
      hits.length ? `Found "${unique}" in the opening words.` : "None of those words in the first 35 words."));
  }

  // 56 — Selective answering (deflection questions that dodge the point)
  {
    const hits = SELECTIVE_Q_56.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(56, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Selective answering (deflection questions that dodge the point)",
      hits.length ? `Deflection question "${hits[0]}" — answering a question with a challenge instead of the point.` : "No selective-answering deflection detected."));
  }

  // 57 — Timeline shifting (incompatible time references)
  {
    const found = [...new Set(TIMELINE_MARKERS_57.filter((m) => squashed.includes(normalize(m))))];
    const triggered = found.length >= 3;
    params.push(mk(57, { triggered, words: found.slice(0, 4).join(", "), count: found.length },
      "Timeline shifting (multiple shifting time references)",
      triggered ? `${found.length} shifting time references ("${found.slice(0, 4).join('", "')}") — the timeline keeps moving.` : "Fewer than three shifting time references."));
  }

  // 58 — Unprompted distancing (generic "one"/"people" instead of "I")
  {
    const hits = DISTANCING_58.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(58, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Unprompted distancing (generic 'one'/'people' instead of 'I')",
      hits.length ? `Distancing phrase "${hits[0]}" — speaking about actions in the abstract rather than owning them.` : "No unprompted distancing detected."));
  }

  // 59 — Responsibility avoidance ("it just happened", "things happen")
  {
    const hits = RESPONSIBILITY_59.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(59, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Responsibility avoidance ('it just happened', 'things happen')",
      hits.length ? `Responsibility-avoiding phrase "${hits[0]}" — framing choices as things that just happened.` : "No responsibility-avoidance language detected."));
  }

  // 60 — Strategic ambiguity (vague time/place words)
  {
    const hits = AMBIGUITY_60.filter((p) => containsWord(squashed, p));
    params.push(mk(60, { triggered: hits.length >= 2, words: hits.slice(0, 3).join(", "), count: hits.length, matches: hits },
      "Strategic ambiguity (vague time/place words: around, somewhere…)",
      hits.length >= 2 ? `Vague references detected: "${hits.slice(0, 3).join('", "')}" — specifics kept deliberately loose.` : "No repeated strategic ambiguity."));
  }

  // 61 — Certainty inflation (absolutely, definitely, 100%…)
  {
    const matchedC61 = CERTAINTY_61.filter((w) => squashed.includes(normalize(w)));
    const count = matchedC61.reduce((acc, w) => acc + (squashed.split(normalize(w)).length - 1), 0);
    params.push(mk(61, { triggered: count > 1, count, matches: matchedC61 },
      "Certainty inflation (absolutely, definitely, 100%…)",
      count > 1 ? `${count} certainty-inflating words — over-asserting how sure they are.` : "No certainty inflation detected."));
  }

  // 62 — Detail imbalance (long message with very short choppy segments)
  {
    const sentences = splitSentences(raw);
    const longOne = sentences.some((s) => (s.match(/[A-Za-zÀ-ÿ''-]+/g) || []).length > 30);
    const shortOnes = sentences.filter((s) => {
      const wc = (s.match(/[A-Za-zÀ-ÿ''-]+/g) || []).length;
      return wc >= 1 && wc <= 3;
    }).length;
    const triggered = words.length > 100 && longOne && shortOnes >= 2;
    params.push(mk(62, { triggered, total: words.length },
      "Detail imbalance (elaborate side details, key point left thin)",
      triggered ? `Imbalance — ${words.length} words, a long sentence plus ${shortOnes} very short fragments; detail load is uneven.` : "No notable detail imbalance."));
  }

  // 63 — Question echoing (reformulating the question instead of answering)
  {
    const echoStarts = splitSentences(raw).filter((s) => {
      const n = normalize(s);
      return (n.startsWith("why ") || n.startsWith("what ") || n.startsWith("so youre saying") || n.startsWith("so you are saying")) && !n.endsWith("?");
    }).length;
    params.push(mk(63, { triggered: echoStarts > 0, count: echoStarts },
      "Question echoing (restating the question instead of answering)",
      echoStarts > 0 ? `${echoStarts} sentence(s) echo the question back without answering — stalling.` : "No question-echoing detected."));
  }

  // 64 — Conversation control (setting limits on what may be asked)
  {
    const hits = CONTROL_64.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(64, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Conversation control (setting limits on what may be asked)",
      hits.length ? `Control phrase "${hits[0]}" — trying to set the terms of the conversation.` : "No conversation-control language detected."));
  }

  // 65 — Blame reversal (shifting attention to the questioner's character)
  {
    const hits = BLAME_REVERSAL_65.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(65, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Blame reversal (shifting attention to the questioner)",
      hits.length ? `Blame-reversal phrase "${hits[0]}" — turning the scrutiny back onto you.` : "No blame-reversal detected."));
  }

  // 66 — Premature reassurance (reassurance before a concern is raised)
  {
    const block = firstJoined(40);
    const hits = REASSURANCE_66.filter((p) => block.includes(normalize(p)));
    params.push(mk(66, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Premature reassurance (reassurance in the opening words)",
      hits.length ? `Premature reassurance "${hits[0]}" appears in the first 40 words — offering comfort before it's asked for.` : "No premature reassurance in the opening words."));
  }

  // 67 — Unexplained narrative edits (self-corrections: actually, wait, I mean)
  {
    const matchedN67 = NARRATIVE_EDITS_67.filter((w) => containsWord(squashed, w));
    const count = matchedN67.reduce((acc, w) => acc + countWord(squashed, w), 0);
    const editedLater = narrativeEditLater(splitSentences(raw), NARRATIVE_EDITS_67, normalize);
    params.push(mk(67, { triggered: count > 1 || editedLater, count: Math.max(count, 1), matches: matchedN67 },
      "Unexplained narrative edits (actually, wait, I mean…)",
      count > 1 || editedLater ? `The story is edited as it goes${count > 1 ? ` (${count} self-corrections)` : ` ("${matchedN67[0]}")`} — the story changes while it is told.` : "No unexplained narrative edits detected."));
  }

  // 68 — Over-accommodation (repeated agreement to end scrutiny)
  {
    const matchedA68 = ACCOMMODATION_68.filter((w) => containsWord(squashed, w));
    const count = matchedA68.reduce((acc, w) => acc + countWord(squashed, w), 0);
    params.push(mk(68, { triggered: count > 1, count, matches: matchedA68 },
      "Over-accommodation (repeated agreement to end scrutiny)",
      count > 1 ? `${count} agreement phrases — agreeing broadly rather than clarifying.` : "No over-accommodation detected."));
  }

  // 69 — Memory asymmetry (perfect recall for favorable details, poor for the key point)
  {
    const hasRecall = squashed.includes("i remember") || squashed.includes("clearly remember") || squashed.includes("i clearly") || squashed.includes("ricordo bene") || squashed.includes("ricordo chiaramente") || squashed.includes("recuerdo claramente") || squashed.includes("recuerdo bien");
    const hasNoRecall = squashed.includes("dont remember") || squashed.includes("i dont remember") || squashed.includes("cant remember") || squashed.includes("non ricordo") || squashed.includes("non mi ricordo") || squashed.includes("no recuerdo") || squashed.includes("no me acuerdo");
    const triggered = hasRecall && hasNoRecall;
    params.push(mk(69, { triggered },
      "Memory asymmetry (sharp recall for favorable details, vague for the key point)",
      triggered ? "Claims clear memory for some details but poor memory for the key point — recall is selective." : "No memory asymmetry detected."));
  }

  // 70 — Boundary-testing through humor (just kidding / jk after a claim)
  {
    const hits = HUMOR_DISCLAIM_70.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(70, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Boundary-testing through humor ('just kidding' / 'jk' after a claim)",
      hits.length ? `Humor disclaimer "${hits[0]}" — floating a claim and retreating behind a joke if challenged.` : "No humor-disclaimer boundary-testing detected."));
  }

  // 71 — Pre-emptive disbelief reversal (framing the questioner as already
  // having made up their mind)
  {
    const hits = DISBELIEF_REVERSAL_71.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(71, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Pre-emptive disbelief reversal ('you've already decided not to believe me')",
      hits.length ? `Disbelief-reversal phrase "${hits[0]}" — shifting scrutiny onto the questioner's supposed bias.` : "No pre-emptive disbelief reversal detected."));
  }

  // 72 — Repeated-question deflection (objecting to being asked again without
  // giving a clearer answer)
  {
    const hits = REPEAT_DEFLECTION_72.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(72, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Repeated-question deflection ('I already told you', 'why do you keep asking')",
      hits.length ? `Deflection phrase "${hits[0]}" — resisting the question rather than resolving it.` : "No repeated-question deflection detected."));
  }

  // 73 — Answer futility / defensive exhaustion (suggesting no answer will
  // satisfy, then emphasizing the burden of explaining)
  {
    const hits = ANSWER_FUTILITY_73.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(73, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Answer futility / defensive exhaustion ('whatever I say won't be enough', 'tired of explaining')",
      hits.length ? `Futility/exhaustion phrase "${hits[0]}" — framing further answers as pointless to shut down scrutiny.` : "No answer-futility or defensive-exhaustion language detected."));
  }

  // 74 — Credibility / character attack on the questioner (framing the
  // questioner's suspicion as a personal flaw to discredit the questioning).
  {
    const hits = CREDIBILITY_ATTACK_74.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(74, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      "Credibility attack on the questioner ('you're so suspicious', 'you're paranoid')",
      hits.length ? `Character-attack phrase "${hits[0]}" — framing the questioner's suspicion as a personal flaw to discredit the questioning.` : "No credibility attack on the questioner detected."));
  }

  // 75 — Absolute denial / over-asserted innocence ("I have never lied to
  // you about anything").
  {
    const hits = ABSOLUTE_DENIAL_75.filter((p) => squashed.includes(normalize(p)));
    params.push(mk(75, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length },
      'Absolute denial ("I have never lied to you about anything")',
      hits.length ? `Emphatic blanket denial "${hits[0]}" — asserting total honesty across all time, a pattern that often accompanies defensiveness rather than genuine transparency.` : "No absolute blanket-denial language detected."));
  }

  // 76 — Vague timeline summary / gaps left unexplained ("That's basically what
  // happened"). Fires on a single summary closure, or on a cluster of gap-filling
  // excuses that never account for the gap.
  {
    const matched = collectMatches(VAGUE_TIMELINE_76, squashed);
    const closure = VAGUE_CLOSURE_76.find((p) => squashed.includes(normalize(p)));
    const triggered = matched.length >= 2 || !!closure;
    const others = matched.filter((p) => !closure || !normalize(closure).includes(normalize(p)));
    const shown = others.slice(0, 3).join('", "');
    params.push(mk(76, { triggered, phrase: closure || matched[0] || "", count: matched.length, words: matched.slice(0, 4).join(", "), matches: matched },
      'Vague timeline summary / gaps left unexplained ("that\'s basically what happened")',
      triggered
        ? (closure && others.length
          ? `A broad sequence ("${shown}") closed off with "${closure}" — the specifics that were asked for are never given.`
          : closure
          ? `Summary closure "${closure}" — the account is closed off with a general statement instead of the specifics that were asked for.`
          : `Vague-timeline wordings ("${shown}") — the gap is filled with broad excuses instead of an account of what happened.`)
        : "No vague timeline summary or unexplained gap detected."));
  }

  // 77 — Resisting accountability for a requested check-in (reframing the
  // request itself as unreasonable instead of answering it).
  {
    const hits = collectMatches(RESIST_CHECKIN_77, squashed);
    params.push(mk(77, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length, matches: hits },
      'Resisting accountability for a requested check-in ("I didn\'t think I needed to report every stop along the way")',
      hits.length ? `Accountability-reframing phrase "${hits[0]}" — treating a requested check-in as an unreasonable demand rather than answering why it was missed.` : "No accountability-reframing around a requested check-in detected."));
  }

  // 78 — Alternative explanations that redirect responsibility. One alternative
  // offered is already a loud signal (it counts as two instances), and a cluster
  // reaches the per-marker cap.
  {
    const hits = collectMatches(ALT_EXPLANATION_78, squashed);
    const count = hits.length ? Math.min(3, hits.length + 1) : 0;
    params.push(mk(78, { triggered: hits.length > 0, phrase: hits[0] || "", count, matches: hits },
      "Alternative explanations that redirect responsibility ('maybe you spent it and forgot, or maybe someone moved it')",
      hits.length
        ? `${hits.length} alternative explanation${hits.length === 1 ? "" : "s"} offered in place of an account: "${hits.slice(0, 3).join('", "')}" — pointing at another culprit, or another version of your own actions, instead of the details that were asked for.`
        : "No responsibility-shifting alternative explanations detected."));
  }

  // 79 — Admitted covert change to a shared record.
  {
    const hits = collectMatches(COVERT_CHANGE_79, squashed);
    params.push(mk(79, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length, matches: hits },
      'Admitted covert change to a shared record ("I changed the figures after you reviewed it")',
      hits.length
        ? `Admitted change "${hits[0]}" — the record was altered after you had already seen it, without saying so.`
        : "No admitted covert change to a shared record detected."));
  }

  // 80 — Withholding by omission, admitted.
  {
    const hits = collectMatches(WITHHELD_80, squashed);
    params.push(mk(80, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length, matches: hits },
      'Withholding by omission, admitted ("I didn\'t mention the edits")',
      hits.length
        ? `Admitted omission "${hits[0]}" — the change was left unsaid rather than disclosed.`
        : "No admitted withholding by omission detected."));
  }

  // 81 — Asking to keep it out of the record.
  {
    const hits = collectMatches(BURY_RECORD_81, squashed);
    params.push(mk(81, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length, matches: hits },
      'Asking to keep it out of the record ("don\'t reopen the version history")',
      hits.length
        ? `Suppression request "${hits[0]}" — asking you not to raise, reopen or check the matter at all.`
        : "No request to keep the matter out of the record detected."));
  }

  // 82 — Proposing to proceed on the altered version.
  {
    const hits = collectMatches(KEEP_ALTERED_82, squashed);
    params.push(mk(82, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length, matches: hits },
      'Proposing to proceed on the altered version ("we should stick to the revised figures")',
      hits.length
        ? `Proposal "${hits[0]}" — keeping the altered version and carrying on from it.`
        : "No proposal to proceed on the altered version detected."));
  }

  // 83 — Past favors used as leverage.
  {
    const hits = collectMatches(PAST_FAVORS_83, squashed);
    params.push(mk(83, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length, matches: hits },
      "Past favors used as leverage ('I've shown up for you many times')",
      hits.length
        ? `Favors ledger "${hits[0]}" — what was given up is raised to answer the present complaint, so the incident is weighed against a history of loyalty or sacrifice instead of being addressed.`
        : "No past favors used as leverage detected."));
  }

  // 84 — Prior-bias deflection (the concern is put down to the other person's
  // earlier irritation, so the incident itself is never answered).
  {
    const hits = collectMatches(PRIOR_BIAS_84, squashed);
    // Two overlapping wordings of the same framing still count as one signal,
    // so a single sentence is capped at two instances, and only the two longest
    // wordings travel with the result so the opinion never gets near-duplicate
    // quotes of the same sentence.
    params.push(mk(84, { triggered: hits.length > 0, phrase: hits[0] || "", count: Math.min(2, hits.length), matches: hits.slice(0, 2) },
      'Prior-bias deflection ("you were already annoyed with me last week, so maybe this feels bigger")',
      hits.length
        ? `Prior-bias framing "${hits[0]}" — the present concern is explained as a carryover from earlier irritation instead of being answered.`
        : "No prior-bias deflection detected."));
  }

  // 85 — Character-claim framing (a practical issue recast as a verdict on
  // someone's character, so the practical question is never answered).
  {
    const hits = collectMatches(CHARACTER_CLAIM_85, squashed);
    params.push(mk(85, { triggered: hits.length > 0, phrase: hits[0] || "", count: hits.length, matches: hits },
      'Character-claim framing (turning a practical issue into a claim about someone\'s character)',
      hits.length
        ? `Character-claim framing "${hits[0]}" — a practical matter is being recast as a verdict on who you are, so the question itself goes unanswered.`
        : "No character-claim framing detected."));
  }

  // 86 — Circular repetition. The message keeps returning to ground it has
  // already covered: the apology is made again, the same request is put a
  // second way, and a subject is raised across several sentences without the
  // account moving forward. Repetition of the wording itself is not required —
  // the point being restated is what counts.
  {
    const apologyRe = /\b(sorry|apologise|apologize|apologies|mi dispiace|scusa|scusi|lo siento|perdon|perdoname)\b/g;
    const appealRe = /\b(let me know|please say|please tell|say honestly|tell me if|just tell me|fammi sapere|dimmi|dime|avisame)\b/g;

    const apologyWords = squashed.match(apologyRe) || [];
    const appealHits = [...new Set(squashed.match(appealRe) || [])];

    // A subject carried across three or more separate sentences: the account
    // comes back to it instead of moving on. Day and month names are left out,
    // since naming the proposed new day more than once is ordinary.
    const perWord = new Map();
    for (const s of splitSentences(raw)) {
      const seen = new Set(
        normalize(s).split(" ").filter((w) => w.length >= 5 && !COMMON_WORDS.has(w) && !CALENDAR_WORDS.has(w))
      );
      for (const w of seen) perWord.set(w, (perWord.get(w) || 0) + 1);
    }
    const carried = [...perWord.entries()].filter(([, n]) => n >= 3).map(([w, n]) => `${w} in ${n} sentences`).slice(0, 2);

    const signals = [];
    if (apologyWords.length >= 2) signals.push(`apology repeated ${apologyWords.length} times`);
    // The more often it is said, the louder it reads: a fourth or fifth
    // apology is no longer one apology, it is a habit of the message.
    if (apologyWords.length >= 4) signals.push("apology stacked four times or more");
    if (appealHits.length >= 2) signals.push(`the same request put twice ("${appealHits.slice(0, 2).join('" / "')}")`);
    signals.push(...carried);

    const count = Math.min(3, signals.length);
    params.push(mk(86, { triggered: count >= 2, phrase: signals[0] || "", count, matches: signals },
      "Circular repetition (apology restated, same request put again, a point returned to)",
      count >= 2
        ? `The message circles back on itself: ${signals.join("; ")}. Ground already covered is covered again instead of the account moving forward.`
        : "No circular repetition detected."));
  }

  // 87 — Unnamed offense. Wrongdoing is admitted but the act is never named
  // ("what I did to you was wrong", "I messed up"): the apology gives ground
  // that was never the point, so nothing concrete can be answered. Only a
  // substantive account is examined, so a one-line "sorry, my fault" is left alone.
  {
    const seen = collectMatches(UNNAMED_OFFENSE_87, squashed);
    const namedAct = NAMED_ACT_87.test(squashed);
    const substantial = words.length >= 40;
    const triggered = seen.length > 0 && !namedAct && substantial;
    params.push(mk(87, { triggered, phrase: seen[0] || "", count: 1, matches: seen },
      "Unnamed offense (wrongdoing admitted without ever naming what was done)",
      triggered
        ? `Admission "${seen[0]}" with no act named anywhere in the message — regret is expressed, but never about a specific thing that was done, so there is nothing that could be answered or put right.`
        : namedAct
          ? "The admission names the act, so it can be answered."
          : "No abstract admission of wrongdoing detected."));
  }

  // 89 — The other person's feelings scripted. The writer predicts what the
  // reader feels, decides or will do ("you'll never speak to me again", "you'll
  // hate me forever", "I know you have let me go"). One line of this is normal
  // sympathy; two or more hands the reader a part and asks them to play it,
  // while making the writer's own account look humble.
  {
    const hits = collectMatches(VICTIM_SCRIPT_89, squashed);
    const count = Math.min(2, hits.length);
    params.push(mk(89, { triggered: hits.length >= 2, phrase: hits[0] || "", count, matches: hits },
      "Other person's feelings scripted (predicting what they feel, decided or will do)",
      hits.length >= 2
        ? `The reader's feelings are written for them ${hits.length} times ("${hits.slice(0, 3).join('", "')}") — their inner state is decided rather than asked about, which closes the conversation while appearing to open it.`
        : "No scripting of the other person's feelings detected."));
  }

  // 96 — A closed farewell that keeps a hook. Closure language ("take care",
  // "goodbye", "best of luck") sits in the same message as permanent-attachment
  // language in the sign-off ("forever", "always", "part of me always will").
  // Either alone is ordinary; together they say goodbye and refuse to leave.
  {
    const closure = collectMatches(CLOSURE_96, squashed);
    const tailWords = words.slice(Math.max(0, words.length - 20)).join(" ");
    const permanent = collectMatches(PERMANENCE_96, tailWords);
    const triggered = closure.length > 0 && permanent.length > 0;
    params.push(mk(96, { triggered, phrase: permanent[0] || closure[0] || "", count: 1, matches: [...closure.slice(0, 2), ...permanent.slice(0, 2)] },
      "Closed farewell that keeps a hook (goodbye plus permanent-attachment language)",
      triggered
        ? `Sign-off pairs "${closure[0]}" with "${permanent[0]}" — the message declares itself final while binding the writer to the reader permanently, so the ending is also an invitation to come back.`
        : "No farewell that keeps a hook detected."));
  }

  // 97 — An exact figure offered unasked, as proof ("ten minutes at most").
  // The number is precise in a way nobody asked for, and the precision is doing
  // the work of credibility: a rehearsed figure reads as an alibi rather than as
  // an answer.
  {
    const found = [];
    const collect = (re) => {
      const m = squashed.match(re);
      if (m) m.forEach((x) => { const s = x.trim(); if (s && !found.includes(s)) found.push(s); });
    };
    collect(PRECISION_97_BEFORE);
    collect(PRECISION_97_AFTER);
    const triggered = found.length > 0;
    params.push(mk(97, { triggered, phrase: found[0] || "", count: found.length, matches: found.slice(0, 3) },
      'Unrequested exact precision ("ten minutes at most")',
      triggered
        ? `An exact figure is offered unasked ("${found[0]}") — the precision is there to be believed rather than to answer anything, which reads as a rehearsed detail.`
        : "No unrequested exact figures detected."));
  }

  // ─── Scoring (language-agnostic) ─────────────────────────────
  const triggeredCount = params.filter((p) => p.triggered).length;
  const weightedCount = params.reduce((sum, p) => sum + (p.count || 0) * (SEVERITY[p.number] || 1), 0);
  const deceit_score = Math.min(90, +(weightedCount * 4.18).toFixed(1));
  const truth_score = 100 - Math.round((deceit_score / 90) * 100);
  const confidence = Math.round(10 + (deceit_score / 90) * 90);

  const opinions = it ? IT_OPINIONS : es ? ES_OPINIONS : [
    "Nothing here raises a red flag — the language reads as straightforward and consistent.",
    "Only a few markers surfaced — this leans truthful but stay observant.",
    "A moderate cluster of markers appeared — worth paying closer attention to.",
    "A notable concentration of markers showed up — caution is warranted.",
    "A concerning density of markers was detected — take this message seriously.",
    "A condemning volume of markers fired — deception looks likely.",
    "An overwhelming number of markers triggered — this strongly signals deceit.",
  ];
  const opinionIdx = weightedCount === 0 ? 0
    : weightedCount <= 3 ? 1
    : weightedCount <= 9 ? 2
    : weightedCount <= 16 ? 3
    : weightedCount <= 25 ? 4
    : weightedCount <= 32 ? 5
    : 6;

  const prefixes = it ? IT_PREFIXES : es ? ES_PREFIXES : [
    "The message shows no flagged markers.",
    "A couple of linguistic and behavioral markers surfaced in this message.",
    "A few linguistic and behavioral markers were flagged in this message.",
    "Several linguistic and behavioral markers were flagged in this message.",
  ];
  const prefixIdx = weightedCount === 0 ? 0
    : weightedCount <= 3 ? 1
    : weightedCount <= 9 ? 2
    : 3;
  const summary = `${prefixes[prefixIdx]} ${opinions[opinionIdx]}`;

  return { parameters: params, triggeredCount, weightedCount, total: params.length, truth_score, deceit_score, summary, confidence };
}