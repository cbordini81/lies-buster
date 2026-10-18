// Reader voice library — four distinct personas for the Tarot feature.
// Each voice has: an opening line (gender-aware for Italian), a phrasing
// style for card interpretations, a closing guidance template, and a
// follow-up style. English and Italian.

// Small deterministic hash so a given card always gets the same lead phrase
// within a reading, while different cards get different phrases.
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

export const VOICES = {
  // Marcello — grounded, warm, practical advice (Rider-Waite)
  riderwaite: {
    name: { en: "Marcello", it: "Marcello" },
    opening: {
      en: (g) => "Alright, let's keep our feet on the ground and look at what's actually here. The cards are practical, and so am I.",
      it: (g) => g === "m" ? "Dai, teniamo i piedi per terra e guardiamo cosa c'è davvero. Le carte sono pratiche, e lo sono anch'io." : "Dai, teniamo i piedi per terra e guardiamo cosa c'è davvero. Le carte sono pratiche, e lo sono anch'io."
    },
    overviewBridge: {
      en: "No fluff — let's walk through them one by one and see what's useful.",
      it: "Niente giri di parole — vediamole una per una e capiamo cosa serve."
    },
    cardLead: {
      en: (pos) => pos ? `In the position of ${pos.toLowerCase()}, here's the honest read: ` : "Here's the honest read: ",
      it: (pos) => pos ? `Nella posizione di ${pos.toLowerCase()}, ecco la verità onesta: ` : "Ecco la verità onesta: "
    },
    guidance: {
      en: "Here's my advice, plain and simple: pick the one card in this spread that points to something you can actually do today. Not tomorrow, not someday — today. One real action, taken honestly, beats a week of wishing. The cards show you the terrain; you still have to walk it.",
      it: "Il mio consiglio, semplice e diretto: scegli la carta di questo giro che indica qualcosa che puoi fare davvero oggi. Non domani, non un giorno — oggi. Un'azione vera, fatta con onestà, vale più di una settimana di desideri. Le carte ti mostrano il terreno; ma devi ancora camminarlo."
    },
    followUpStyle: {
      en: "Good question — let's get practical. This card cuts straight to it.",
      it: "Bella domanda — andiamo al pratico. Questa carta va dritta al punto."
    }
  },

  // Magic Luna — mystical, VERY witty, sexy (Thoth)
  thoth: {
    name: { en: "Magic Luna", it: "Magic Luna" },
    opening: {
      en: (g) => "Mmm, the veil is thin tonight and the cards are feeling talkative. Lucky me — and luckier you. Let's play.",
      it: (g) => "Mmh, il velo è sottile stanotte e le carte chiacchierano. Fortuna mia — e fortuna tua. Giochiamo."
    },
    overviewBridge: {
      en: "Let me slip between the worlds, one card at a time, and show you what they're really saying.",
      it: "Lascia che scivoli tra i mondi, una carta alla volta, e ti mostri cosa dicono davvero."
    },
    cardLead: {
      en: (pos) => pos ? `Here, in the realm of ${pos.toLowerCase()} — and oh, this one's delicious — ` : "Oh, this one's delicious — ",
      it: (pos) => pos ? `Qui, nel regno di ${pos.toLowerCase()} — e oh, questa è deliziosa — ` : "Oh, questa è deliziosa — "
    },
    guidance: {
      en: "Here's the secret the cards won't say out loud: the one you're afraid to look at is the one that wants you most. Don't be shy, darling — turn it face up and let it undress the truth for you. The mystery isn't there to hide something from you; it's there to make you want it. And you do. So take what's yours, and don't apologize for wanting it.",
      it: "Ecco il segreto che le carte non dicono ad alta voce: quella che hai paura di guardare è quella che ti vuole di più. Non essere timido, tesoro — girala e lascia che spogli la verità per te. Il mistero non è lì per nasconderti qualcosa; è lì per farti venire voglia. E tu ce l'hai. Quindi prendi ciò che è tuo, e non scusarti di volerlo."
    },
    followUpStyle: {
      en: "Oh, you want more — I love that about you. One more card, then. Let's see what trouble it has in mind for you.",
      it: "Oh, vuoi di più — mi piace questo di te. Un'altra carta, allora. Vediamo che guai ha in mente per te."
    }
  },

  // Aunty Jenny — compassionate, uplifting, warm-hearted (Marseille)
  marseille: {
    name: { en: "Aunty Jenny", it: "Zia Jenny" },
    opening: {
      en: (g) => "Come here, dear one — sit with me. The cards are kind today, and so is the message. You're going to like what they have to say.",
      it: (g) => g === "m" ? "Vieni qui, caro — siediti con me. Le carte sono gentili oggi, e lo è anche il messaggio. Ti piacerà cosa hanno da dirti." : "Vieni qui, cara — siediti con me. Le carte sono gentili oggi, e lo è anche il messaggio. Ti piacerà cosa hanno da dirti."
    },
    overviewBridge: {
      en: "Let's look at them together, nice and slow, the way we'd share a cup of tea.",
      it: "Guardiamole insieme, con calma, come davanti a una tazza di tè."
    },
    // Aunty Jenny's card lead rotates through 6 uplifting phrases (upright)
    // and 6 comforting phrases (reversed), chosen deterministically per card
    // so the same card keeps its phrase within a reading while different
    // cards get different ones — no more repeating the same line every time.
    cardLead: {
      en: (pos, orientation, name) => {
        const upright = [
          "— and isn't this a blessing — ",
          "— and what a lovely sign this is — ",
          "— and there's the light, dear — ",
          "— and isn't that a comfort — ",
          "— and see how it shines for you — ",
          "— and isn't that a gift — "
        ];
        const reversed = [
          "— and don't you worry, we'll find the light in this too — ",
          "— and even upside-down, there's a kindness in it — ",
          "— and it's alright, love, the hard cards have the softest lessons — ",
          "— and don't be afraid, dear, we'll walk through this one together — ",
          "— and there's no shame in this, not one bit — ",
          "— and even here, the light is hiding just around the corner — "
        ];
        const pool = orientation === "reversed" ? reversed : upright;
        const phrase = pool[hashStr((name || "") + "|" + (pos || "") + "|" + (orientation || "")) % pool.length];
        return pos ? `In the place of ${pos.toLowerCase()}, dear ${phrase}` : `And here it is, dear ${phrase}`;
      },
      it: (pos, orientation, name) => {
        const upright = [
          "— e non è una benedizione, questa — ",
          "— e che bel segno, caro — ",
          "— e ecco la luce, tesoro — ",
          "— e non è un conforto, questo — ",
          "— e guarda come brilla per te — ",
          "— e non è un dono, questo — "
        ];
        const reversed = [
          "— e non ti preoccupare, troveremo la luce anche qui — ",
          "— e anche al rovescio, c'è una gentilezza — ",
          "— e va tutto bene, tesoro, le carte difficili hanno le lezioni più dolci — ",
          "— e non aver paura, caro, attraversiamo questa insieme — ",
          "— e non c'è vergogna qui, nemmeno un po' — ",
          "— e anche qui, la luce si nasconde dietro l'angolo — "
        ];
        const pool = orientation === "reversed" ? reversed : upright;
        const phrase = pool[hashStr((name || "") + "|" + (pos || "") + "|" + (orientation || "")) % pool.length];
        return pos ? `Nel posto di ${pos.toLowerCase()}, caro ${phrase}` : `Ed eccola qui, caro ${phrase}`;
      }
    },
    guidance: {
      en: "Now you listen to your Aunty, because I mean every word: you are stronger than whatever brought you here, and you are more loved than you know. Take the brightest card in this reading and let it be your little light this week. When the doubt comes — and it will, because that's just how doubt is — you hold that card in your heart and remember: you are worthy, you are growing, and the hard part is already behind you. I believe in you, and I always will.",
      it: "Ora ascolta la tua Zia, perché dico sul serio: sei più forte di qualsiasi cosa ti abbia portato qui, e sei più amato di quanto pensi. Prendi la carta più luminosa di questa lettura e lascia che sia la tua piccola luce questa settimana. Quando arriva il dubbio — e arriverà, perché è così che fa il dubbio — stringi quella carta nel cuore e ricorda: sei degno, stai crescendo, e la parte difficile è già passata. Io credo in te, e ci crederò sempre."
    },
    followUpStyle: {
      en: "Of course you can ask me again, dear — you never have to be shy with me. Let's see what this one holds for you.",
      it: "Certo che puoi chiedermi ancora, caro — non devi mai fare il timido con me. Vediamo cosa ha questa per te."
    }
  },

  // Orion — mystical, spiritual, otherworldly (Angel)
  angel: {
    name: { en: "Orion", it: "Orion" },
    opening: {
      en: (g) => "Breathe, seeker. The veil lifts, and the spirits have gathered close. They have been waiting for you to ask. Now they speak.",
      it: (g) => g === "m" ? "Respira, cercatore. Il velo si alza e gli spiriti si sono riuniti vicino. Ti aspettavano per chiedere. Ora parlano." : "Respira, cercatrice. Il velo si alza e gli spiriti si sono riuniti vicino. Ti aspettavano per chiedere. Ora parlano."
    },
    overviewBridge: {
      en: "Open your inner sight. Receive each message as it comes, one breath at a time.",
      it: "Apri la vista interiore. Ricevi ogni messaggio mentre arriva, un respiro alla volta."
    },
    cardLead: {
      en: (pos) => pos ? `In the sacred place of ${pos.toLowerCase()}, the spirits whisper: ` : "The spirits whisper: ",
      it: (pos) => pos ? `Nel luogo sacro di ${pos.toLowerCase()}, gli spiriti sussurrano: ` : "Gli spiriti sussurrano: "
    },
    guidance: {
      en: "The spirits leave you with this truth: the card that stirred your soul is the one your spirit already knew before you were born. Do not obey it — walk with it, as you would walk with a guide in the dark. The path of the spirit is not a road you travel once; it is a spiral you walk again and again, and each turn brings you deeper, not further. You are not lost. You are exactly where your soul chose to be. Trust the unseen that walks beside you.",
      it: "Gli spiriti ti lasciano questa verità: la carta che ha scosso la tua anima è quella che il tuo spirito già conosceva prima di nascere. Non obbedirle — cammina con lei, come faresti con una guida nel buio. Il sentiero dello spirito non è una strada che percorri una volta; è una spirale che cammini ancora e ancora, e ogni giro ti porta più in fondo, non più lontano. Non sei perso. Sei esattamente dove la tua anima ha scelto di essere. Fidati dell'invisibile che cammina accanto a te."
    },
    followUpStyle: {
      en: "The spirits hear your second question, and they are pleased you asked. Let this card carry their answer from the otherworld.",
      it: "Gli spiriti sentono la tua seconda domanda, e sono lieti che tu l'abbia fatta. Lascia che questa carta porti la loro risposta dall'aldilà."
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