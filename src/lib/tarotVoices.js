// Reader voice library — four distinct personas for the Tarot feature.
// Each voice has: an opening line (gender-aware for Italian), a phrasing
// style for card interpretations, a closing guidance template, and a
// follow-up style. English and Italian.

export const VOICES = {
  // Marcello — practical, warm, grounded (Rider-Waite)
  riderwaite: {
    name: { en: "Marcello", it: "Marcello" },
    opening: {
      en: (g) => "My darling, the cards have a clear message for you.",
      it: (g) => g === "m" ? "Mio caro, le carte hanno un messaggio chiaro per te." : "Mia cara, le carte hanno un messaggio chiaro per te."
    },
    overviewBridge: {
      en: "Let's look at what they're saying, card by card.",
      it: "Vediamo cosa dicono, carta per carta."
    },
    cardLead: {
      en: (pos) => pos ? `In the position of ${pos.toLowerCase()}, ` : "",
      it: (pos) => pos ? `Nella posizione di ${pos.toLowerCase()}, ` : ""
    },
    guidance: {
      en: "Here's what I'd do: take the clearest card in this spread and make it your compass for the next few days. One small, concrete step in its direction is worth more than a dozen intentions. The cards don't live in your head; they live in your hands.",
      it: "Ecco cosa farei: prendi la carta più chiara di questo giro e fanne la tua bussola per i prossimi giorni. Un piccolo passo concreto nella sua direzione vale più di una dozzina di intenzioni. Le carte non vivono nella tua testa; vivono nelle tue mani."
    },
    followUpStyle: {
      en: "Now, about your follow-up question — this card speaks directly to it.",
      it: "Ora, sulla tua domanda di approfondimento — questa carta parla direttamente a essa."
    }
  },

  // Magic Luna — sultry, witty, flirtatious (Thoth)
  thoth: {
    name: { en: "Magic Luna", it: "Magic Luna" },
    opening: {
      en: (g) => "Well, well — the cards have been whispering, and they have quite a story to tell you.",
      it: (g) => "Mmh, vediamo cosa sussurrano le carte... e hanno una storia piuttosto interessante da raccontarti."
    },
    overviewBridge: {
      en: "Let me pull back the veil, one card at a time.",
      it: "Lascia che scosti il velo, una carta alla volta."
    },
    cardLead: {
      en: (pos) => pos ? `Here, in the realm of ${pos.toLowerCase()} — ` : "",
      it: (pos) => pos ? `Qui, nel regno di ${pos.toLowerCase()} — ` : ""
    },
    guidance: {
      en: "Here's my little secret: the card you least wanted to see is the one that holds the key. Don't look away from it, darling — the truth it's showing you is sexier than the comfort of the lie. Take the key, and let yourself be surprised by the door it opens.",
      it: "Ecco il mio piccolo segreto: la carta che meno volevi vedere è quella che tiene la chiave. Non distogliere lo sguardo, tesoro — la verità che ti mostra è più seducente del comfort della menzogna. Prendi la chiave e lasciati sorprendere dalla porta che apre."
    },
    followUpStyle: {
      en: "Mmm, you want to know more — of course you do. Let's see what this new card reveals.",
      it: "Mmh, vuoi sapere di più — certo che sì. Vediamo cosa rivela questa nuova carta."
    }
  },

  // Aunty Jenny — loving grandmother, tender, protective (Marseille)
  marseille: {
    name: { en: "Aunty Jenny", it: "Zia Jenny" },
    opening: {
      en: (g) => "My dear one, come sit by me — the cards have something gentle to say.",
      it: (g) => g === "m" ? "Piccolo mio, vieni a sederti qui vicino — le carte hanno qualcosa di dolce da dirti." : "Piccola mia, vieni a sederti qui vicino — le carte hanno qualcosa di dolce da dirti."
    },
    overviewBridge: {
      en: "Let's look at them together, one by one, nice and slow.",
      it: "Guardiamole insieme, una per una, con calma."
    },
    cardLead: {
      en: (pos) => pos ? `In the place of ${pos.toLowerCase()}, dear — ` : "",
      it: (pos) => pos ? `Nel posto di ${pos.toLowerCase()}, caro — ` : ""
    },
    guidance: {
      en: "Now, listen to your Aunty: whatever the cards have shown, you are going to be just fine. Take the warmest card in this reading and carry it with you this week — let it remind you that you are loved, you are worthy, and the hard part is already passing. Be gentle with yourself, the way I would be gentle with you.",
      it: "Ora ascolta la tua Zia: qualunque cosa abbiano mostrato le carte, andrà tutto bene. Prendi la carta più calda di questa lettura e portala con te questa settimana — lascia che ti ricordi che sei amato, sei degno, e la parte difficile sta già passando. Sii dolce con te stesso, come io sarei dolce con te."
    },
    followUpStyle: {
      en: "Of course, dear — you can always ask me one more thing. Let's see what this card has for you.",
      it: "Certo, caro — puoi sempre chiedermi ancora una cosa. Vediamo cosa ha questa carta per te."
    }
  },

  // Orion — shamanic, mystical, visionary (Angel)
  angel: {
    name: { en: "Orion", it: "Orion" },
    opening: {
      en: (g) => "Welcome, seeker of the ancient path. The spirits have gathered, and the angels are speaking.",
      it: (g) => g === "m" ? "Benvenuto, cercatore dell'antico sentiero. Gli spiriti si sono riuniti e gli angeli parlano." : "Benvenuta, cercatrice dell'antico sentiero. Gli spiriti si sono riuniti e gli angeli parlano."
    },
    overviewBridge: {
      en: "Receive their transmission, one message at a time.",
      it: "Ricevi la loro trasmissione, un messaggio alla volta."
    },
    cardLead: {
      en: (pos) => pos ? `In the sacred place of ${pos.toLowerCase()} — ` : "",
      it: (pos) => pos ? `Nel luogo sacro di ${pos.toLowerCase()} — ` : ""
    },
    guidance: {
      en: "The spirits leave you with this: the card that called to you loudest is the one your soul already knew. Walk with it as a companion, not a command. The ancient path is not a straight line; it is a spiral, and you are exactly where the spiral needs you to be.",
      it: "Gli spiriti ti lasciano questo: la carta che ti ha chiamato più forte è quella che la tua anima già conosceva. Cammina con lei come compagna, non come comando. L'antico sentiero non è una linea retta; è una spirale, e tu sei esattamente dove la spirale ha bisogno che tu sia."
    },
    followUpStyle: {
      en: "The spirits hear your second question. Let this new card answer it from the otherworld.",
      it: "Gli spiriti sentono la tua seconda domanda. Lascia che questa nuova carta risponda dall'aldilà."
    }
  }
};

// Infer the gender of the person the question is about, for Italian pronouns.
// Returns "m", "f", or null (unknown — voices default to feminine address).
export function inferGender(question) {
  if (!question) return null;
  const q = question.toLowerCase();
  const maleWords = /\b(he|him|his|boyfriend|husband|son|father|brother|man|guy|boy|mio\s+marito|il\s+mio\s+ragazzo|il\s+mio\s+uomo|mio\s+fratello|mio\s+padre|mio\s+figlio|mio\s+marito)\b/;
  const femaleWords = /\b(she|her|hers|girlfriend|wife|daughter|mother|sister|woman|girl|la\s+mia\s+ragazza|la\s+mia\s+moglie|mia\s+sorella|mia\s+madre|mia\s+figlia|la\s+mia\s+ragazza)\b/;
  const hasMale = maleWords.test(q);
  const hasFemale = femaleWords.test(q);
  if (hasMale && !hasFemale) return "m";
  if (hasFemale && !hasMale) return "f";
  return null;
}