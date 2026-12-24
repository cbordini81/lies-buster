// Tarot reading composer — builds the full reading locally from the card
// meaning library and reader voices, with no LLM call. Produces the same
// response shape the frontend expects: { overview, cards, guidance } for
// full readings and { interpretation } for follow-ups.

import { MAJOR_BY_NAME } from "@/lib/tarotMajorArcana";
import { composeMinorMeaning } from "@/lib/tarotMinorArcana";
import { ANGEL_BY_NAME } from "@/lib/tarotAngelCards";
import { VOICES, inferGender } from "@/lib/tarotVoices";
import { selectMarcelloOverview } from "@/lib/marcelloOverviews";
import { selectMagicLunaOverview } from "@/lib/magicLunaOverviews";
import { selectAuntyJennyOverview } from "@/lib/auntyJennyOverviews";
import { selectOrionOverview } from "@/lib/orionOverviews";
import { positionLabel } from "@/lib/tarotLabels";
import {
  detectSubject,
  composeThirdPartyReading,
  composeThirdPartyFollowUp
} from "@/lib/tarotThirdParty";
import { ES_MAJOR } from "@/lib/i18n/tarot/esMajor";
import { ES_ANGEL } from "@/lib/i18n/tarot/esAngel";
import { ES_VOICES } from "@/lib/i18n/tarot/esVoices";

// Languages a reading can be written in. Anything else reads in English.
const LANGS = new Set(["it", "es"]);
const resolveLang = (lang) => (LANGS.has(lang) ? lang : "en");

// Spanish text lives in its own files; English and Italian sit inline in the
// libraries as { en, it }. This takes the Spanish line when there is one.
function inLang(texts, l, esText) {
  if (l === "es" && esText) return esText;
  return texts[l] || texts.en;
}

// An essence is written as a sentence of its own. When one is dropped into the
// middle of another sentence the closing stop would double up, so it is trimmed.
const withoutStop = (s) => String(s || "").replace(/\s*\.+$/, "");

// The reader's own lines — lead, opening, bridge, guidance, follow-up — follow
// the same rule, keyed by the voice's English name.
function voiceField(voice, field, l) {
  const es = l === "es" ? ES_VOICES[voice.name.en] : null;
  if (es && es[field] !== undefined) return es[field];
  return voice[field][l] || voice[field].en;
}

// Each reader wraps the card meaning in their own phrasing.
const CARD_WRAPPERS = {
  // Spanish states the essence after a colon: the essences are capitalised
  // sentences, and a preposition in front of one reads wrong ("de El reino").
  riderwaite: {
    en: (n, e, b) => `${n} speaks of ${e}. ${b}`,
    it: (n, e, b) => `${n} parla di ${e}. ${b}`,
    es: (n, e, b) => `${n} habla de esto: ${e}. ${b}`
  },
  thoth: {
    en: (n, e, b) => `${n} — ${e}. ${b}`,
    it: (n, e, b) => `${n} — ${e}. ${b}`,
    es: (n, e, b) => `${n} — ${e}. ${b}`
  },
  marseille: {
    en: (n, e, b) => `${n} reminds us of ${e}. ${b}`,
    it: (n, e, b) => `${n} ci ricorda ${e}. ${b}`,
    es: (n, e, b) => `${n} nos recuerda esto: ${e}. ${b}`
  },
  angel: {
    en: (n, e, b) => `${n} carries the message of ${e}. ${b}`,
    it: (n, e, b) => `${n} porta il messaggio di ${e}. ${b}`,
    es: (n, e, b) => `${n} trae este mensaje: ${e}. ${b}`
  }
};

// Look up a card's meaning by name across all libraries.
// Returns { essence, upright, reversed } in the requested language,
// or a fallback built from the card's keyword string if not found.
function lookupCard(card, lang) {
  const l = resolveLang(lang);
  const name = card.name || "";

  // Angel oracle deck (upright only)
  const angel = ANGEL_BY_NAME[name];
  if (angel) {
    const es = ES_ANGEL[name];
    return {
      essence: inLang(angel.essence, l, es && es.essence),
      upright: inLang(angel.upright, l, es && es.upright),
      reversed: null
    };
  }

  // Major arcana (any deck's name)
  const major = MAJOR_BY_NAME[name.toLowerCase()];
  if (major) {
    const es = ES_MAJOR[major.key];
    return {
      essence: inLang(major.essence, l, es && es.essence),
      upright: inLang(major.upright, l, es && es.upright),
      reversed: inLang(major.reversed, l, es && es.reversed)
    };
  }

  // Minor arcana (composed from suit + rank)
  const minor = composeMinorMeaning(name, l);
  if (minor) {
    return {
      essence: minor.essence,
      upright: minor.upright,
      reversed: minor.reversed
    };
  }

  // Fallback: use the card's keyword string
  const kw = (card.meaning || "").toString();
  return {
    essence: kw,
    upright: kw,
    reversed: kw
  };
}

// Build a per-card interpretation paragraph: voice lead + card meaning,
// tied to the spread position.
function composeCardInterpretation(card, voice, voiceKey, lang) {
  const l = resolveLang(lang);
  const meaning = lookupCard(card, lang);
  const isReversed = card.orientation === "reversed";
  const body = isReversed && meaning.reversed ? meaning.reversed : meaning.upright;

  // The position goes into the lead in the reading's own language: an Italian
  // reading used to say "nella posizione di the heart of the matter".
  const lead = voiceField(voice, "cardLead", l)(
    positionLabel(card.position || "", l),
    card.orientation,
    card.name
  );

  // Each voice wraps the card meaning in its own phrasing.
  const wrap = CARD_WRAPPERS[voiceKey] || CARD_WRAPPERS.angel;
  return `${lead}${wrap[l](card.name, withoutStop(meaning.essence), body)}`;
}

// Compose the overview paragraph: voice opening + a synthesis of the
// spread's dominant themes, tied to the question.
function composeOverview(voice, question, cards, spreadType, lang) {
  const l = resolveLang(lang);

  // Marcello, Magic Luna, Aunty Jenny, and Orion each use a warm, topic-aware
  // catalogue of overview variants keyed to the words in the user's question
  // and woven with the drawn cards. No LLM call; fully local and deterministic.
  // Those catalogues exist in English and Italian only, so a Spanish reading
  // composes its overview below instead of sliding into English prose.
  const catalogued =
    voice === VOICES.riderwaite ||
    voice === VOICES.thoth ||
    voice === VOICES.marseille ||
    voice === VOICES.angel;
  if (catalogued && l !== "es") {
    const enriched = cards.map((c) => ({
      name: c.name,
      essence: lookupCard(c, lang).essence
    }));
    if (voice === VOICES.thoth) return selectMagicLunaOverview(question, enriched, lang);
    if (voice === VOICES.marseille) return selectAuntyJennyOverview(question, enriched, lang);
    if (voice === VOICES.angel) return selectOrionOverview(question, enriched, lang);
    return selectMarcelloOverview(question, enriched, lang);
  }

  const gender = inferGender(question);
  const opening = voiceField(voice, "opening", l)(gender);
  const bridge = voiceField(voice, "overviewBridge", l);

  // Gather the essences of the drawn cards for a brief synthesis.
  const essences = cards.map((c) => {
    const m = lookupCard(c, lang);
    return withoutStop(m.essence);
  }).filter(Boolean);

  // Pick the most significant cards: first, last, and any major arcana.
  const majorCards = cards.filter((c) => {
    const m = lookupCard(c, lang);
    return MAJOR_BY_NAME[(c.name || "").toLowerCase()];
  });

  let synthesis;
  if (l === "es") {
    if (cards.length === 1) {
      synthesis = `La carta que has sacado gira en torno a ${essences[0]}.`;
    } else if (majorCards.length > 0) {
      const names = majorCards.map((c) => c.name).join(", ");
      synthesis = `El corazón de esta lectura es ${names}: los arquetipos mayores que dominan tu tirada. Alrededor de ellos, las demás cartas completan el cuadro: ${essences.slice(0, 3).join("; ")}.`;
    } else {
      synthesis = `Las cartas se mueven juntas a través de ${essences.slice(0, 3).join("; ")}.`;
    }
  } else if (l === "it") {
    if (cards.length === 1) {
      synthesis = `La carta che hai pescato ruota attorno a ${essences[0]}.`;
    } else if (majorCards.length > 0) {
      const names = majorCards.map((c) => c.name).join(", ");
      synthesis = `Il cuore di questa lettura è ${names} — gli archetipi maggiori che dominano il tuo giro. Intorno a loro, le altre carte completano il quadro: ${essences.slice(0, 3).join("; ")}.`;
    } else {
      synthesis = `Le carte si muovono insieme attraverso ${essences.slice(0, 3).join("; ")}.`;
    }
  } else {
    if (cards.length === 1) {
      synthesis = `The card you drew turns on ${essences[0]}.`;
    } else if (majorCards.length > 0) {
      const names = majorCards.map((c) => c.name).join(", ");
      synthesis = `The heart of this reading is ${names} — the major archetypes that dominate your spread. Around them, the other cards fill in the picture: ${essences.slice(0, 3).join("; ")}.`;
    } else {
      synthesis = `The cards move together through ${essences.slice(0, 3).join("; ")}.`;
    }
  }

  return `${opening} ${synthesis} ${bridge}`;
}

// Compose the closing guidance paragraph in the reader's voice.
function composeGuidance(voice, lang) {
  return voiceField(voice, "guidance", resolveLang(lang));
}

// Main entry: compose a full reading.
export function composeReading(question, deckKey, spreadType, cards, lang) {
  const voiceKey = VOICES[deckKey] ? deckKey : "riderwaite";
  const voice = VOICES[voiceKey];

  // A question about someone else is answered about them. Everything below
  // speaks to the person asking, so it is the wrong voice for "what is Jaz
  // feeling" — that reading came back describing the querent.
  const subject = detectSubject(question);
  if (subject) {
    return composeThirdPartyReading({
      name: subject,
      lang: resolveLang(lang),
      cards: cards.map((c) => {
        const meaning = lookupCard(c, lang);
        return {
          name: c.name,
          position: c.position || "",
          // The position is an English key in the deck; the sentence around it
          // is not.
          positionLabel: positionLabel(c.position || "", resolveLang(lang)),
          orientation: c.orientation || "upright",
          essence: meaning.essence,
          // The whole of what the card says, not one line pulled out of it.
          upright: meaning.upright,
          reversed: meaning.reversed
        };
      })
    });
  }

  const overview = composeOverview(voice, question, cards, spreadType, lang);
  const cardInterps = cards.map((c) => ({
    position: c.position || "",
    name: c.name,
    orientation: c.orientation || "upright",
    interpretation: composeCardInterpretation(c, voice, voiceKey, lang)
  }));
  const guidance = composeGuidance(voice, lang);

  return { overview, cards: cardInterps, guidance };
}

// Follow-up entry: compose a single-card answer in context.
export function composeFollowUp(question, followUpQuestion, card, context, deckKey, lang) {
  const voice = VOICES[deckKey] || VOICES.riderwaite;
  const l = resolveLang(lang);
  const meaning = lookupCard(card, lang);

  // Same rule as the full reading: a follow-up that names someone else, or
  // follows a question that did, is answered about that person.
  const subject = detectSubject(followUpQuestion) || detectSubject(question);
  if (subject) {
    return composeThirdPartyFollowUp({
      name: subject,
      card,
      essence: meaning.essence,
      // The full meaning of the card as it fell, not just its essence.
      passage: card.orientation === "reversed" && meaning.reversed ? meaning.reversed : meaning.upright,
      followUpQuestion: followUpQuestion || question,
      lang: l
    });
  }
  const isReversed = card.orientation === "reversed";
  const body = isReversed && meaning.reversed ? meaning.reversed : meaning.upright;

  const style = voiceField(voice, "followUpStyle", l);
  const gender = inferGender(followUpQuestion || question);

  // Tie the card to the follow-up question explicitly.
  let answer;
  const essence = withoutStop(meaning.essence);
  if (l === "es") {
    answer = `${style} ${card.name} — ${essence}. ${body} Lleva esta sabiduría a tu pregunta: "${(followUpQuestion || "").slice(0, 200)}" — la carta responde no con un sí o un no, sino con la dirección hacia la que te invita a mirar.`;
  } else if (l === "it") {
    answer = `${style} ${card.name} — ${essence}. ${body} Porta questa saggezza alla tua domanda: "${(followUpQuestion || "").slice(0, 200)}" — la carta risponde non con un sì o un no, ma con la direzione in cui ti invita a guardare.`;
  } else {
    answer = `${style} ${card.name} — ${essence}. ${body} Bring this wisdom to your question: "${(followUpQuestion || "").slice(0, 200)}" — the card answers not with a yes or a no, but with the direction it invites you to look.`;
  }

  return { interpretation: answer };
}