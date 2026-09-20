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

  // 1. Curse words in the first 6 words
  {
    const hits = first(6).filter((w) => CURSE_WORDS.includes(w));
    params.push({
      number: 1,
      name: "Curse word in first 6 words",
      triggered: hits.length > 0,
      detail: hits.length ? `Found "${hits.join(", ")}" in the opening words.` : "No curse words in the first 6 words.",
    });
  }

  // 2. "I" in the first 5 words
  {
    const hit = inFirst(5, "i");
    params.push({
      number: 2,
      name: '"I" in the first 5 words',
      triggered: hit,
      detail: hit ? 'The word "I" appears in the first 5 words.' : 'The word "I" is not in the first 5 words.',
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

  // 4. Double negative in the first 35 words
  {
    const negs = first(35).filter((w) => NEGATIVE_WORDS.has(w));
    params.push({
      number: 4,
      name: "Double negative in first 35 words",
      triggered: negs.length >= 2,
      detail: negs.length >= 2 ? `Two negations ("${negs.slice(0, 2).join('" and "')}") in the first 35 words.` : "Fewer than two negations in the first 35 words.",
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

  // 16. Accusatory words in the first 8 words
  {
    const hits = first(8).filter((w) => WORDS_16.includes(w));
    params.push({
      number: 16,
      name: "Accusatory words in first 8 words",
      triggered: hits.length > 0,
      detail: hits.length ? `Found "${hits.join(", ")}" in the opening words.` : "None of those words in the first 8 words.",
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

  const triggeredCount = params.filter((p) => p.triggered).length;
  const deceit_score = Math.round((triggeredCount / params.length) * 100);
  const truth_score = 100 - deceit_score;
  const confidence = Math.round(50 + Math.abs(deceit_score - 50) * 0.8);

  let summary;
  if (triggeredCount === 0) {
    summary = "None of the 25 deception indicators were triggered. The message shows no flagged markers, though absence of markers is not proof of truthfulness.";
  } else if (triggeredCount <= 5) {
    summary = `${triggeredCount} of 25 indicators were triggered. A few markers appear, but the overall pattern is not strongly deceptive.`;
  } else if (triggeredCount <= 12) {
    summary = `${triggeredCount} of 25 indicators were triggered. A moderate number of deceptive markers are present — treat with caution.`;
  } else {
    summary = `${triggeredCount} of 25 indicators were triggered. A high number of deceptive markers are present, suggesting the message is likely deceitful.`;
  }

  return { parameters: params, triggeredCount, total: params.length, truth_score, deceit_score, summary, confidence };
}