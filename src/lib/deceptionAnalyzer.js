// Deception analyzer — evaluates a text against 25 user-defined parameters.
// Each parameter returns { number, name, triggered, detail }.
// Pure deterministic checks (word positions, phrases, punctuation patterns).

const CURSE_WORDS = [
  "fuck", "shit", "damn", "bitch", "bastard", "crap", "ass", "hell", "dick",
  "piss", "bloody", "bugger", "wanker", "twat", "cunt", "prick", "slut", "whore",
];

const NEGATIVE_WORDS = new Set([
  "not", "no", "never", "none", "nobody", "nothing", "nowhere", "neither", "nor",
  "cannot", "cant", "dont", "doesnt", "didnt", "wont", "wouldnt", "isnt", "arent",
  "wasnt", "werent", "havent", "hasnt", "hadnt", "aint", "barely", "scarcely", "hardly",
]);

const PAST_TENSE_IRREGULAR = new Set([
  "was", "were", "had", "did", "said", "went", "came", "saw", "got", "made",
  "took", "gave", "knew", "thought", "told", "found", "felt", "left", "put",
  "brought", "heard", "let", "kept", "began", "seemed", "meant", "met", "ran",
  "paid", "sat", "spoke", "stood", "taught", "won", "understood", "wrote", "read",
  "broke", "chose", "drove", "fell", "flew", "grew", "held", "hurt", "led",
  "lost", "rode", "rang", "rose", "sang", "sank", "spent", "stole", "threw",
  "woke", "wore", "built", "caught", "fought", "sent", "became", "ate", "drank",
]);

const PET_NAMES = [
  "baby", "honey", "sugar", "sweetie", "pooh bear", "darling", "my love",
  "babe", "sweetheart", "treasure", "gorgeous", "beautiful", "sweet pea",
  "lovely", "dear", "love", "angel", "pumpkin", "cutie", "precious", "sunshine",
  "honeybee", "sweetie pie", "snookums", "sweetheart",
];

const TOPIC_WORDS_7 = new Set([
  "parents", "parent", "mother", "mom", "mum", "mommy", "mamma", "father", "dad",
  "daddy", "illness", "ill", "sick", "disease", "cancer", "health", "job", "work",
  "career", "money", "cash", "broke", "energy", "tired", "depression", "depressed",
  "anxious", "anxiety", "counselling", "counseling", "therapy", "therapist", "luck",
  "unlucky", "suffering", "suffer", "secret", "secrets", "hidden",
]);

const WORDS_14 = ["mom", "dad", "sister", "brother", "cousin", "legal", "trouble"];

const PHRASES_11 = [
  "good bye", "goodbye", "forget it", "never contact me again", "enough",
  "youll be sorry", "you dont understand", "im hurt", "you hurt me",
  "i can not believe you", "i cannot believe you", "im so hurt", "what is this",
  "you are hurting me", "this hurts", "lol", "wtf", "are you serious", "you said",
  "i thought", "i cant believe it", "i can't believe it",
];

const WORDS_15 = [
  "wait", "hold on", "let me", "understand", "millions", "money", "time", "cruel",
  "song", "place", "ice cream", "sunset", "look", "kiss", "memory", "remember",
  "only you", "you said", "human", "angel", "person", "mistakes", "mirror", "busy",
  "friend", "guilty", "road", "future", "sorry", "amazing", "great", "forever",
  "eternity", "light", "love", "fortune", "weight", "pain", "silence", "tears",
  "games", "lies", "trust", "proof", "deceit", "abandoned", "betrayed", "forgotten",
];

const WORDS_16 = [
  "venom", "mistrust", "lies", "bullshit", "bollocks", "betrayal", "trust",
  "heard", "manipulated", "manipulation", "crime", "justice", "honour", "honor", "swear",
];

const ENDERING_24 = [
  "baby", "honey", "sugar", "sweetie", "pooh bear", "darling", "my love",
  "babe", "sweetheart", "treasure", "gorgeous", "beautiful", "sweet pea", "lovely",
];

const QUALIFIERS_26 = [
  "basically", "honestly", "literally", "frankly", "truthfully", "sincerely",
  "to be honest", "in all honesty", "to tell the truth",
];

const HEDGES_27 = [
  "i think", "i believe", "maybe", "sort of", "kind of", "perhaps", "possibly",
  "i guess", "i suppose", "i mean", "i assume", "i imagine",
];

const FORMAL_30 = [
  "furthermore", "moreover", "nevertheless", "notwithstanding", "accordingly",
  "henceforth", "in addition", "with that being said", "that being said",
];

const DEFLECTION_31 = [
  "thats not the point", "the real issue is", "thats beside the point",
  "not the point", "lets focus on", "but the real", "but the thing is",
];

const INDIGNATION_36 = [
  "how dare you", "i cant believe you", "how could you", "the nerve",
  "you have some nerve", "the audacity",
];

const GUILT_37 = [
  "after everything ive done", "after all ive done", "i guess im the bad guy",
  "i guess im just the bad guy", "fine im the bad guy", "i guess im the villain",
  "im the bad guy", "im always the bad guy",
];

const REASSURANCE_38 = [
  "i promise", "i swear", "i would never", "i swear on my", "i give you my word",
  "cross my heart", "i swear to god", "hand on my heart",
];

const VICTIM_39 = [
  "im the one whos hurt", "im the victim", "im the one who got hurt",
  "im the one suffering", "im the one being hurt", "im hurt here",
  "im the injured party",
];

const MINIMIZATION_40 = [
  "not a big deal", "no big deal", "its not a big deal", "youre overreacting",
  "it was nothing", "youre making a big deal", "youre being dramatic",
  "overreacting", "making a mountain", "storm in a teacup",
];

const QUESTION_STARTERS = new Set([
  "what", "why", "how", "when", "where", "who", "which", "whose", "whom",
  "do", "does", "did", "is", "are", "was", "were", "can", "could", "would",
  "should", "will", "have", "has", "am", "shall", "may", "might", "must",
]);

const CONTRADICTION_PAIRS = [
  ["did", "didnt"], ["was", "wasnt"], ["will", "wont"], ["can", "cant"],
  ["have", "havent"], ["does", "doesnt"], ["is", "isnt"], ["are", "arent"],
];

const EVASIVE_OPENINGS = [
  "well", "look", "listen", "okay so", "ok so", "so look", "see here",
  "so you see", "now look",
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
]);

function normalize(s) {
  return s
    .toLowerCase()
    .replace(/['`´]/g, "")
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

function isPastTense(word) {
  const w = word.toLowerCase();
  if (PAST_TENSE_IRREGULAR.has(w)) return true;
  if (/ed$/.test(w) && w.length > 3) return true;
  return false;
}

function isProperName(token, isFirstInSentence) {
  if (!token) return false;
  if (token.length < 2) return false;
  if (token[0] !== token[0].toUpperCase()) return false;
  if (token.toLowerCase() === "i") return false;
  if (isFirstInSentence) return false;
  if (COMMON_WORDS.has(token.toLowerCase())) return false;
  // all-caps (acronyms) don't count as a dropped name
  if (token === token.toUpperCase() && token.length > 1) return false;
  return /^[A-Za-z]+$/.test(token);
}

export function analyzeText(rawText) {
  const raw = rawText || "";
  const squashed = normalize(raw);
  const words = squashed ? squashed.split(" ") : [];
  // original-case tokens for capitalization checks
  const tokens = raw.match(/[A-Za-z''-]+/g) || [];

  const first = (n) => words.slice(0, n);
  const firstJoined = (n) => first(n).join(" ");
  const inFirst = (n, w) => first(n).includes(w);

  const params = [];

  // 1. Curse words in the first 9 words
  {
    const hits = first(9).filter((w) => CURSE_WORDS.includes(w));
    params.push({
      number: 1,
      name: "Curse word in first 9 words",
      triggered: hits.length > 0,
      detail: hits.length ? `Found "${hits.join(", ")}" in the opening words.` : "No curse words in the first 9 words.",
    });
  }

  // 2. "I" in the first 6 words
  {
    const hit = inFirst(6, "i");
    params.push({
      number: 2,
      name: '"I" in the first 6 words',
      triggered: hit,
      detail: hit ? 'The word "I" appears in the first 6 words.' : 'The word "I" is not in the first 6 words.',
    });
  }

  // 3. Past-tense verb in the first 12 words
  {
    const hits = first(12).filter(isPastTense);
    params.push({
      number: 3,
      name: "Past-tense verb in first 12 words",
      triggered: hits.length > 0,
      detail: hits.length ? `Past-tense verb "${hits[0]}" found early.` : "No past-tense verb in the first 12 words.",
    });
  }

  // 4. Double negative in the first 40 words
  {
    const negs = first(40).filter((w) => NEGATIVE_WORDS.has(w));
    params.push({
      number: 4,
      name: "Double negative in first 40 words",
      triggered: negs.length >= 2,
      detail: negs.length >= 2 ? `Two negations ("${negs.slice(0, 2).join('" and "')}") in the first 40 words.` : "Fewer than two negations in the first 40 words.",
    });
  }

  // 5. Pet name followed by a comma
  {
    let hit = null;
    for (const p of PET_NAMES) {
      const re = new RegExp("\\b" + p.replace(/ /g, "\\s+") + "\\b\\s*,", "i");
      if (re.test(raw)) { hit = p; break; }
    }
    params.push({
      number: 5,
      name: "Pet name followed by a comma",
      triggered: !!hit,
      detail: hit ? `"${hit}," — a pet name directly followed by a comma.` : "No pet name followed by a comma.",
    });
  }

  // 6. More than a double space between paragraphs
  {
    const extraSpaces = / {3,}/.test(raw);
    const tripleNewlines = /\n[ \t]*\n[ \t]*\n/.test(raw);
    params.push({
      number: 6,
      name: "More than a double space between paragraphs",
      triggered: extraSpaces || tripleNewlines,
      detail: (extraSpaces || tripleNewlines) ? "Excessive spacing detected between lines/paragraphs." : "Normal spacing between paragraphs.",
    });
  }

  // 7. Sensitive topics in the first 80 words
  {
    const hits = first(80).filter((w) => TOPIC_WORDS_7.has(w));
    params.push({
      number: 7,
      name: "Heavy topics in first 80 words (parents, illness, money, depression…)",
      triggered: hits.length > 0,
      detail: hits.length ? `Mentions "${[...new Set(hits)].slice(0, 4).join(", ")}" early in the message.` : "No heavy topics in the first 80 words.",
    });
  }

  // 8. "you" in the first 3 words
  {
    const hit = inFirst(3, "you");
    params.push({
      number: 8,
      name: '"you" in the first 3 words',
      triggered: hit,
      detail: hit ? 'The message opens by addressing "you".' : '"you" is not in the first 3 words.',
    });
  }

  // 9. Third-party name dropped in the first 60 words
  {
    let name = null;
    for (let i = 0; i < Math.min(60, tokens.length); i++) {
      // isFirstInSentence: previous token ends a sentence (heuristic: preceded by . ! ? or start)
      const prev = i > 0 ? tokens[i - 1] : "";
      const prevEndsSentence = i === 0 || /[.!?]$/.test(prev);
      if (isProperName(tokens[i], prevEndsSentence)) { name = tokens[i]; break; }
    }
    params.push({
      number: 9,
      name: "Third-party name dropped in first 60 words",
      triggered: !!name,
      detail: name ? `Proper name "${name}" appears early.` : "No third-party name dropped in the first 60 words.",
    });
  }

  // 10. "you dont know" in the first 50 words
  {
    const hit = firstJoined(50).includes("you dont know");
    params.push({
      number: 10,
      name: '"you don\'t know" in the first 50 words',
      triggered: hit,
      detail: hit ? 'The phrase "you don\'t know" appears early.' : 'No "you don\'t know" in the first 50 words.',
    });
  }

  // 11. Specific phrases in the first 75 words
  {
    const block = firstJoined(75);
    const hit = PHRASES_11.find((p) => block.includes(normalize(p)));
    params.push({
      number: 11,
      name: "Dismissive/dramatic phrases in first 75 words",
      triggered: !!hit,
      detail: hit ? `Found "${hit}" in the first 75 words.` : "None of the flagged phrases appear in the first 75 words.",
    });
  }

  // 12. "hope you're good" at any stage
  {
    const hit = squashed.includes("hope youre good") || squashed.includes("hope you are good");
    params.push({
      number: 12,
      name: '"hope you\'re good" anywhere',
      triggered: hit,
      detail: hit ? 'The phrase "hope you\'re good" appears in the message.' : 'No "hope you\'re good" in the message.',
    });
  }

  // 13. "narcissist" in the first 90 words
  {
    const hit = firstJoined(90).includes("narcissist");
    params.push({
      number: 13,
      name: '"narcissist" in the first 90 words',
      triggered: hit,
      detail: hit ? 'The word "narcissist" appears early.' : 'No "narcissist" in the first 90 words.',
    });
  }

  // 14. Family/legal words in the first 15 words
  {
    const hits = first(15).filter((w) => WORDS_14.includes(w));
    params.push({
      number: 14,
      name: "Family/legal words in first 15 words",
      triggered: hits.length > 0,
      detail: hits.length ? `Found "${[...new Set(hits)].join(", ")}" in the opening words.` : "None of those words in the first 15 words.",
    });
  }

  // 15. Specific words followed by at least 3 dots
  {
    let hit = null;
    for (const w of WORDS_15) {
      const re = new RegExp("\\b" + w.replace(/ /g, "\\s+") + "\\b\\s*\\.{3,}", "i");
      if (re.test(raw)) { hit = w; break; }
    }
    params.push({
      number: 15,
      name: "Emotional word followed by ellipsis (…)",
      triggered: !!hit,
      detail: hit ? `"${hit}…" — an emotional word followed by three or more dots.` : "No flagged word followed by an ellipsis.",
    });
  }

  // 16. Accusatory words in the first 20 words
  {
    const hits = first(20).filter((w) => WORDS_16.includes(w));
    params.push({
      number: 16,
      name: "Accusatory words in first 20 words",
      triggered: hits.length > 0,
      detail: hits.length ? `Found "${hits.join(", ")}" in the opening words.` : "None of those words in the first 20 words.",
    });
  }

  // 17. Full stops with fewer than 4 words between them
  {
    const segments = raw.split(/[.]+/).map((s) => s.trim()).filter(Boolean);
    // inner segments (have a period before and after)
    const inner = segments.slice(1, -1).concat(segments.length > 2 ? [] : []);
    const shortInner = segments.slice(1, -1).some((s) => {
      const wc = (s.match(/[A-Za-z''-]+/g) || []).length;
      return wc >= 1 && wc <= 3;
    });
    params.push({
      number: 17,
      name: "Full stops with fewer than 4 words between them",
      triggered: shortInner,
      detail: shortInner ? "Choppy sentences — periods placed with fewer than 4 words between them." : "No abnormally short segments between full stops.",
    });
  }

  // 18. "!!!" more than once
  {
    const count = (raw.match(/!{3,}/g) || []).length;
    params.push({
      number: 18,
      name: '"!!!" used more than once',
      triggered: count > 1,
      detail: count > 1 ? `"!!!" appears ${count} times.` : `"!!!" is not used more than once.`,
    });
  }

  // 19. "if" and "apologise" in the same sentence
  {
    const hit = splitSentences(raw).some((s) => {
      const n = normalize(s);
      return n.includes("if") && (n.includes("apologise") || n.includes("apologize") || n.includes("sorry"));
    });
    // note: rule says "apologise"; we also accept "apologize" as a spelling variant
    const strictHit = splitSentences(raw).some((s) => {
      const n = normalize(s);
      return n.includes("if") && (n.includes("apologise") || n.includes("apologize"));
    });
    params.push({
      number: 19,
      name: '"if" and "apologise" in the same sentence',
      triggered: strictHit,
      detail: strictHit ? 'A sentence contains both "if" and "apologise/apologize".' : 'No sentence combines "if" with "apologise".',
    });
  }

  // 20. "mind" and "tricks" in the same sentence
  {
    const hit = splitSentences(raw).some((s) => {
      const n = normalize(s);
      return n.includes("mind") && n.includes("tricks");
    });
    params.push({
      number: 20,
      name: '"mind" and "tricks" in the same sentence',
      triggered: hit,
      detail: hit ? 'A sentence contains both "mind" and "tricks".' : 'No sentence combines "mind" and "tricks".',
    });
  }

  // 21. "coward" in the first 23 words
  {
    const hit = firstJoined(23).includes("coward");
    params.push({
      number: 21,
      name: '"coward" in the first 23 words',
      triggered: hit,
      detail: hit ? 'The word "coward" appears early.' : 'No "coward" in the first 23 words.',
    });
  }

  // 22. "intentions" and "pure" in the same phrase
  {
    const hit = splitSentences(raw).some((s) => {
      const n = normalize(s);
      return n.includes("intentions") && n.includes("pure");
    });
    params.push({
      number: 22,
      name: '"intentions" and "pure" in the same phrase',
      triggered: hit,
      detail: hit ? 'A phrase contains both "intentions" and "pure".' : 'No phrase combines "intentions" and "pure".',
    });
  }

  // 23. "I have a kind heart" sequence anywhere
  {
    const hit = squashed.includes("i have a kind heart");
    params.push({
      number: 23,
      name: '"I have a kind heart" sequence',
      triggered: hit,
      detail: hit ? 'The exact sequence "I have a kind heart" is present.' : 'That sequence does not appear.',
    });
  }

  // 24. "come on now" followed by an endearing term
  {
    let hit = null;
    const idx = squashed.indexOf("come on now");
    if (idx !== -1) {
      const tail = squashed.slice(idx).split(" ").slice(0, 10).join(" ");
      hit = ENDERING_24.find((e) => tail.includes(normalize(e)));
    }
    params.push({
      number: 24,
      name: '"come on now" followed by an endearing term',
      triggered: !!hit,
      detail: hit ? `"come on now" is followed by the endearing term "${hit}".` : '"come on now" is not followed by an endearing term.',
    });
  }

  // 25. Unintentional grammar mistakes / freudian slips
  {
    const slips = [];
    // repeated adjacent word
    for (let i = 0; i < tokens.length - 1; i++) {
      if (tokens[i].toLowerCase() === tokens[i + 1].toLowerCase() && tokens[i].length > 1) {
        slips.push(`repeated word "${tokens[i]}"`);
        break;
      }
    }
    // 3+ repeated letters (emphasis/typo) e.g. "soooo", "ahhhh"
    if (!slips.length && /([a-zA-Z])\1{3,}/.test(raw)) {
      slips.push("stretched/typo spelling (e.g. repeated letters)");
    }
    // two-word sentence fragment that isn't a greeting/closing
    const allow = new Set(["hi there", "hey there", "good morning", "good night", "thank you", "take care", "see you", "lets talk", "lets go", "my bad", "im sorry", "i see", "you know", "you too", "no worries", "love you", "miss you"]);
    if (!slips.length) {
      for (const s of splitSentences(raw)) {
        const wc = (s.match(/[A-Za-z''-]+/g) || []).length;
        if (wc === 2 && !allow.has(normalize(s))) {
          slips.push(`two-word fragment "${s}"`);
          break;
        }
      }
    }
    params.push({
      number: 25,
      name: "Unintentional grammar mistakes / freudian slips",
      triggered: slips.length > 0,
      detail: slips.length ? `Possible slip detected: ${slips[0]}.` : "No obvious freudian slips or unprovoked mistakes detected.",
    });
  }

  // 26. Overuse of sincerity qualifiers
  {
    const count = QUALIFIERS_26.reduce((acc, q) => acc + (squashed.split(normalize(q)).length - 1), 0);
    params.push({
      number: 26,
      name: "Overuse of sincerity qualifiers (honestly, literally, basically…)",
      triggered: count > 1,
      detail: count > 1 ? `${count} sincerity qualifiers — over-asserting honesty.` : "No overuse of sincerity qualifiers.",
    });
  }

  // 27. Hedging / distancing language
  {
    const count = HEDGES_27.reduce((acc, h) => acc + (squashed.split(normalize(h)).length - 1), 0);
    params.push({
      number: 27,
      name: "Hedging / distancing language (I think, maybe, sort of…)",
      triggered: count > 1,
      detail: count > 1 ? `${count} hedging phrases — softening claims.` : "No repeated hedging language.",
    });
  }

  // 28. Third-person self-reference (generic "you" instead of "I")
  {
    const genericYou = splitSentences(raw).filter((s) => {
      const n = normalize(s);
      return n.includes("you") && !n.startsWith("i ") && !n.includes(" i ");
    }).length;
    params.push({
      number: 28,
      name: 'Third-person self-reference (generic "you" instead of "I")',
      triggered: genericYou > 2,
      detail: genericYou > 2 ? `${genericYou} sentences use generic "you" — distancing from own actions.` : "No excessive third-person self-reference.",
    });
  }

  // 29. Passive voice (avoiding personal agency)
  {
    const passiveRe = /\b(was|were|been|being|is|are|am)\s+[a-z]+ed\b/gi;
    const matches = (raw.match(passiveRe) || []).length;
    params.push({
      number: 29,
      name: "Passive voice (avoiding personal agency)",
      triggered: matches > 1,
      detail: matches > 1 ? `${matches} passive-voice constructions detected.` : "No repeated passive-voice constructions.",
    });
  }

  // 30. Overly formal or stilted phrasing
  {
    const hits = FORMAL_30.filter((f) => squashed.includes(normalize(f)));
    params.push({
      number: 30,
      name: "Overly formal or stilted phrasing",
      triggered: hits.length > 0,
      detail: hits.length ? `Formal phrasing "${hits[0]}" detected.` : "No sudden formal phrasing.",
    });
  }

  // 31. Sudden topic change / deflection
  {
    const hits = DEFLECTION_31.filter((d) => squashed.includes(normalize(d)));
    params.push({
      number: 31,
      name: "Sudden topic change / deflection",
      triggered: hits.length > 0,
      detail: hits.length ? `Deflection phrase "${hits[0]}" detected.` : "No deflection phrases detected.",
    });
  }

  // 32. Answering a question with a question
  {
    const doubleQ = /\?{2,}/.test(raw) || /\?\s+\?/.test(raw);
    params.push({
      number: 32,
      name: "Answering a question with a question",
      triggered: doubleQ,
      detail: doubleQ ? 'Consecutive "??" or stacked questions — turning it back on the accuser.' : "No question-with-a-question pattern.",
    });
  }

  // 33. Over-explaining / unnecessary detail
  {
    const sentences = splitSentences(raw);
    const longest = sentences.reduce((m, s) => Math.max(m, (s.match(/[A-Za-z''-]+/g) || []).length), 0);
    params.push({
      number: 33,
      name: "Over-explaining / unnecessary detail",
      triggered: longest > 40 || words.length > 250,
      detail: (longest > 40 || words.length > 250) ? `Long-winded — longest sentence ${longest} words, total ${words.length} words.` : "No excessive over-explaining.",
    });
  }

  // 34. Delayed or evasive openings
  {
    const opening = firstJoined(3);
    const hit = EVASIVE_OPENINGS.find((o) => opening.startsWith(normalize(o)));
    params.push({
      number: 34,
      name: "Delayed or evasive opening (Well…, Look…, Listen…)",
      triggered: !!hit,
      detail: hit ? `Opens with evasive "${hit}".` : "No evasive opening detected.",
    });
  }

  // 35. Non-sequiturs / scattered sentence starts
  {
    const conjStarts = splitSentences(raw).filter((s) => {
      const n = normalize(s);
      return n.startsWith("and ") || n.startsWith("but ") || n.startsWith("so ") || n.startsWith("or ");
    }).length;
    params.push({
      number: 35,
      name: "Non-sequiturs / scattered sentence starts",
      triggered: conjStarts > 2,
      detail: conjStarts > 2 ? `${conjStarts} sentences start with conjunctions — scattered flow.` : "No scattered sentence flow.",
    });
  }

  // 36. Feigned indignation
  {
    const hits = INDIGNATION_36.filter((p) => squashed.includes(normalize(p)));
    params.push({
      number: 36,
      name: "Feigned indignation (how dare you…)",
      triggered: hits.length > 0,
      detail: hits.length ? `Indignant phrase "${hits[0]}" detected.` : "No feigned indignation.",
    });
  }

  // 37. Guilt-tripping
  {
    const hits = GUILT_37.filter((p) => squashed.includes(normalize(p)));
    params.push({
      number: 37,
      name: "Guilt-tripping (after everything I've done…)",
      triggered: hits.length > 0,
      detail: hits.length ? `Guilt-trip phrase "${hits[0]}" detected.` : "No guilt-tripping detected.",
    });
  }

  // 38. Excessive reassurance
  {
    const count = REASSURANCE_38.reduce((acc, p) => acc + (squashed.split(normalize(p)).length - 1), 0);
    params.push({
      number: 38,
      name: "Excessive reassurance (I promise, I swear…)",
      triggered: count > 1,
      detail: count > 1 ? `${count} reassurance phrases — over-asserting trustworthiness.` : "No excessive reassurance.",
    });
  }

  // 39. Victim positioning
  {
    const hits = VICTIM_39.filter((p) => squashed.includes(normalize(p)));
    params.push({
      number: 39,
      name: "Victim positioning (I'm the one who's hurt…)",
      triggered: hits.length > 0,
      detail: hits.length ? `Victim-positioning phrase "${hits[0]}" detected.` : "No victim positioning detected.",
    });
  }

  // 40. Minimization
  {
    const hits = MINIMIZATION_40.filter((p) => squashed.includes(normalize(p)));
    params.push({
      number: 40,
      name: "Minimization (it's not a big deal, you're overreacting…)",
      triggered: hits.length > 0,
      detail: hits.length ? `Minimizing phrase "${hits[0]}" detected.` : "No minimization detected.",
    });
  }

  // 41. Self-contradiction (affirmative + negated same verb)
  {
    let pair = null;
    for (const [pos, neg] of CONTRADICTION_PAIRS) {
      if (words.includes(pos) && words.includes(neg)) { pair = [pos, neg]; break; }
    }
    params.push({
      number: 41,
      name: "Self-contradiction (affirmative and negated same verb)",
      triggered: !!pair,
      detail: pair ? `Both "${pair[0]}" and "${pair[1]}" appear — possible contradiction.` : "No obvious self-contradiction detected.",
    });
  }

  // 42. Temporal inconsistency (conflicting time references)
  {
    const hasAlways = words.includes("always");
    const hasNever = words.includes("never");
    const hasRecent = words.includes("yesterday") || words.includes("tonight") || words.includes("earlier") || words.includes("last night");
    const hasNeverBeen = squashed.includes("never been") || squashed.includes("havent been") || squashed.includes("first time");
    params.push({
      number: 42,
      name: "Temporal inconsistency (conflicting time references)",
      triggered: (hasAlways && hasNever) || (hasRecent && hasNeverBeen),
      detail: ((hasAlways && hasNever) || (hasRecent && hasNeverBeen)) ? "Conflicting time references detected." : "No temporal inconsistency detected.",
    });
  }

  // 43. Pronoun shifts (I → we → you)
  {
    const iCount = words.filter((w) => w === "i").length;
    const weCount = words.filter((w) => w === "we" || w === "us" || w === "our").length;
    const youCount = words.filter((w) => w === "you" || w === "your").length;
    params.push({
      number: 43,
      name: "Pronoun shifts (I → we → you)",
      triggered: iCount >= 3 && weCount >= 2 && youCount >= 2,
      detail: (iCount >= 3 && weCount >= 2 && youCount >= 2) ? `Mixed pronouns — I(${iCount}), we(${weCount}), you(${youCount}).` : "No significant pronoun shifting.",
    });
  }

  // 44. Excessive question marks in statements
  {
    const qMatches = raw.match(/[^.!?]*\?{2,}/g) || [];
    const stmtQuestions = qMatches.filter((m) => {
      const firstWord = normalize(m).split(" ")[0];
      return !QUESTION_STARTERS.has(firstWord);
    });
    params.push({
      number: 44,
      name: 'Excessive question marks in statements ("I was at home??")',
      triggered: stmtQuestions.length > 0,
      detail: stmtQuestions.length > 0 ? `${stmtQuestions.length} statement(s) ending in "??" — defensive questioning.` : "No excessive question marks in statements.",
    });
  }

  // 45. All-caps outbursts
  {
    const capsWords = (raw.match(/\b[A-Z]{4,}\b/g) || []).filter((w) => !CAPS_ALLOW.has(w));
    params.push({
      number: 45,
      name: "All-caps outbursts",
      triggered: capsWords.length > 0,
      detail: capsWords.length > 0 ? `All-caps word "${capsWords[0]}" — sudden shouting.` : "No all-caps outbursts.",
    });
  }

  // 46. Trailing-off fragments
  {
    const ellipsisFrags = (raw.match(/[A-Za-z][^.!?\n]{0,40}(\.{2,}|…)/g) || []);
    const shortFrags = ellipsisFrags.filter((f) => (f.match(/[A-Za-z]+/g) || []).length < 5);
    const neverMind = squashed.includes("never mind") || squashed.includes("forget it");
    params.push({
      number: 46,
      name: "Trailing-off fragments (I just… never mind)",
      triggered: shortFrags.length > 0 || neverMind,
      detail: (shortFrags.length > 0 || neverMind) ? "Trailing-off or abandoned thought detected." : "No trailing-off fragments.",
    });
  }

  // 47. "You know nothing" anywhere
  {
    const hit = squashed.includes("you know nothing");
    params.push({
      number: 47,
      name: '"You know nothing" anywhere',
      triggered: hit,
      detail: hit ? 'The phrase "you know nothing" appears in the message.' : 'No "you know nothing" in the message.',
    });
  }

  // 48. "look, I'm sorry if" anywhere
  {
    const hit = squashed.includes("look im sorry if") || squashed.includes("look i am sorry if");
    params.push({
      number: 48,
      name: '"look, I\'m sorry if" anywhere',
      triggered: hit,
      detail: hit ? 'The phrase "look, I\'m sorry if" appears in the message.' : 'No "look, I\'m sorry if" in the message.',
    });
  }

  // 49. "don't know what you're talking about" anywhere
  {
    const hit = squashed.includes("dont know what youre talking about");
    params.push({
      number: 49,
      name: '"don\'t know what you\'re talking about" anywhere',
      triggered: hit,
      detail: hit ? 'The phrase "don\'t know what you\'re talking about" appears in the message.' : 'No such phrase in the message.',
    });
  }

  // 50. "I heard that you" anywhere
  {
    const hit = squashed.includes("i heard that you");
    params.push({
      number: 50,
      name: '"I heard that you" anywhere',
      triggered: hit,
      detail: hit ? 'The phrase "I heard that you" appears in the message.' : 'No "I heard that you" in the message.',
    });
  }

  // 51. "I love you but" anywhere — affection immediately followed by a qualifier
  {
    const hit = squashed.includes("i love you but");
    params.push({
      number: 51,
      name: '"I love you but" anywhere',
      triggered: hit,
      detail: hit ? 'Affection immediately followed by a qualifier — "I love you but" is a classic manipulation pattern.' : 'No "I love you but" in the message.',
    });
  }

  // 52. "I don't feel safe" in the first 25 words OR repeated more than once
  {
    const phrase = "i dont feel safe";
    const inEarly = firstJoined(25).includes(phrase);
    const occurrences = squashed.split(phrase).length - 1;
    const triggered = inEarly || occurrences > 1;
    let detail;
    if (inEarly && occurrences > 1) detail = `"I don't feel safe" appears in the first 25 words and repeats ${occurrences} times overall.`;
    else if (inEarly) detail = '"I don\'t feel safe" appears in the first 25 words.';
    else if (occurrences > 1) detail = `"I don't feel safe" repeats ${occurrences} times overall.`;
    else detail = '"I don\'t feel safe" is not used early or repeatedly.';
    params.push({
      number: 52,
      name: '"I don\'t feel safe" in first 25 words or repeated',
      triggered,
      detail,
    });
  }

  // 53. "you're trying to control me" anywhere
  {
    const hit = squashed.includes("youre trying to control me") || squashed.includes("you are trying to control me");
    params.push({
      number: 53,
      name: '"You\'re trying to control me" anywhere',
      triggered: hit,
      detail: hit ? 'The phrase "you\'re trying to control me" appears — a deflection tactic that reframes accountability as control.' : 'No "you\'re trying to control me" in the message.',
    });
  }

  // 54. "stop trying to control me" anywhere
  {
    const hit = squashed.includes("stop trying to control me");
    params.push({
      number: 54,
      name: '"Stop trying to control me" anywhere',
      triggered: hit,
      detail: hit ? 'The phrase "stop trying to control me" appears — a defensive deflection that shifts blame onto the accuser.' : 'No "stop trying to control me" in the message.',
    });
  }

  // 55. Invalidating/accusatory words in the first 35 words
  {
    const INVALIDATING_55 = [
      "crazy", "delusional", "lies", "lie", "lying", "deceive", "deception",
      "gaslighting", "gas lighting", "gaslight", "cruel",
    ];
    const hits = first(35).filter((w) => INVALIDATING_55.includes(w));
    params.push({
      number: 55,
      name: "Invalidating/accusatory words in first 35 words (crazy, delusional, lies…)",
      triggered: hits.length > 0,
      detail: hits.length ? `Found "${[...new Set(hits)].join(", ")}" in the opening words.` : "None of those words in the first 35 words.",
    });
  }

  const triggeredCount = params.filter((p) => p.triggered).length;
  // Each triggered parameter adds 4.1 degrees of deceit (0 = truthful, 90 = absolute deceit).
  const deceit_score = Math.min(90, +(triggeredCount * 4.18).toFixed(1));
  const truth_score = 100 - Math.round((deceit_score / 90) * 100);
  // Deceiving potential starts at 10% baseline and scales up with the deceit score.
  const confidence = Math.round(10 + (deceit_score / 90) * 90);

  const band = getMarkerBand(triggeredCount);
  const opinions = [
    "Nothing here raises a red flag — the language reads as straightforward and consistent.",
    "Only a few markers surfaced — this leans truthful but stay observant.",
    "A moderate cluster of markers appeared — worth paying closer attention to.",
    "A notable concentration of markers showed up — caution is warranted.",
    "A concerning density of markers was detected — take this message seriously.",
    "A condemning volume of markers fired — deception looks likely.",
    "An overwhelming number of markers triggered — this strongly signals deceit.",
  ];
  const opinionIdx = triggeredCount === 0 ? 0
    : triggeredCount <= 3 ? 1
    : triggeredCount <= 9 ? 2
    : triggeredCount <= 16 ? 3
    : triggeredCount <= 25 ? 4
    : triggeredCount <= 32 ? 5
    : 6;
  const prefix = triggeredCount === 0
    ? "The message shows no flagged markers."
    : triggeredCount <= 3
      ? "A couple of linguistic and behavioral markers surfaced in this message."
      : triggeredCount <= 9
        ? "A few linguistic and behavioral markers were flagged in this message."
        : "Several linguistic and behavioral markers were flagged in this message.";
  const summary = `${prefix} ${opinions[opinionIdx]}`;

  return { parameters: params, triggeredCount, total: params.length, truth_score, deceit_score, summary, confidence };
}

// Returns a plain-word description of how many deceptive markers fired.
export function getMarkerBand(triggeredCount) {
  const n = triggeredCount || 0;
  let phrase;
  if (n <= 3) phrase = "absence of definitive deceptive markers";
  else if (n <= 9) phrase = "slight presence of deceptive markers";
  else if (n <= 16) phrase = "presence of deceptive markers";
  else if (n <= 17) phrase = "substantial presence of deceptive markers";
  else if (n <= 40) phrase = "condemning presence of deceptive markers";
  else phrase = "overwhelming presence of deceptive markers";
  return phrase.charAt(0).toUpperCase() + phrase.slice(1);
}

// Returns { truthful: boolean, label: string } based on the deceit score.
// 0–5% deceit  → "Truthful"
// 75–90%+ deceit → "Deceitful"
// in between   → "Likely Truthful" / "Likely Deceitful" (split at truth_score >= 50)
export function getVerdict(deceit_score, truth_score) {
  if (deceit_score <= 5) return { truthful: true, label: "Truthful" };
  if (deceit_score >= 75) return { truthful: false, label: "Deceitful" };
  const truthful = truth_score >= 50;
  return { truthful, label: truthful ? "Likely Truthful" : "Likely Deceitful" };
}

// All concrete trigger words/phrases used across the parameters.
const TRIGGER_TERMS = [
  ...CURSE_WORDS,
  ...PET_NAMES,
  ...[...TOPIC_WORDS_7],
  ...WORDS_14,
  ...PHRASES_11,
  ...WORDS_15,
  ...WORDS_16,
  ...ENDERING_24,
  ...QUALIFIERS_26,
  ...HEDGES_27,
  ...FORMAL_30,
  ...DEFLECTION_31,
  ...INDIGNATION_36,
  ...GUILT_37,
  ...REASSURANCE_38,
  ...VICTIM_39,
  ...MINIMIZATION_40,
  ...EVASIVE_OPENINGS,
  "narcissist", "coward", "i have a kind heart", "hope youre good",
  "hope you are good", "you dont know", "come on now", "never mind", "forget it",
  "i love you but", "i dont feel safe",
  "youre trying to control me", "you are trying to control me",
  "stop trying to control me",
  "crazy", "delusional", "lies", "lie", "lying", "deceive", "deception",
  "gaslighting", "gas lighting", "gaslight", "cruel",
];

// Builds a normalized version of raw text plus a map from normalized-char index
// back to the original string index (apostrophes removed, non-alnum → space).
function buildNormMap(raw) {
  let norm = "";
  const map = [];
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (ch === "'" || ch === "`" || ch === "´") continue;
    let nc;
    if (/[a-z0-9]/i.test(ch)) nc = ch.toLowerCase();
    else nc = " ";
    if (nc === " " && norm.endsWith(" ")) continue;
    norm += nc;
    map.push(i);
  }
  return { norm: norm.trim(), map };
}

// Returns merged, sorted character spans [{ start, end }] in the original text
// for every trigger term found.
export function getTriggerSpans(rawText) {
  const raw = rawText || "";
  const { norm, map } = buildNormMap(raw);
  if (!norm) return [];

  const spans = [];
  const seen = new Set();
  for (let term of TRIGGER_TERMS) {
    const t = normalize(term);
    if (!t || seen.has(t)) continue;
    seen.add(t);
    let from = 0;
    let idx;
    while ((idx = norm.indexOf(t, from)) !== -1) {
      const startOrig = map[idx];
      const endOrig = idx + t.length - 1 < map.length ? map[idx + t.length - 1] + 1 : raw.length;
      spans.push({ start: startOrig, end: Math.max(startOrig + 1, endOrig) });
      from = idx + t.length;
    }
  }

  spans.sort((a, b) => a.start - b.start || a.end - b.end);
  // merge overlapping
  const merged = [];
  for (const s of spans) {
    const last = merged[merged.length - 1];
    if (last && s.start <= last.end) {
      last.end = Math.max(last.end, s.end);
    } else {
      merged.push({ ...s });
    }
  }
  return merged;
}