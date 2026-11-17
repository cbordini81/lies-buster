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

// Look up a card's meaning by name across all libraries.
// Returns { essence, upright, reversed } in the requested language,
// or a fallback built from the card's keyword string if not found.
function lookupCard(card, lang) {
  const l = lang === "it" ? "it" : "en";
  const name = card.name || "";

  // Angel oracle deck (upright only)
  const angel = ANGEL_BY_NAME[name];
  if (angel) {
    return {
      essence: angel.essence[l] || angel.essence.en,
      upright: angel.upright[l] || angel.upright.en,
      reversed: null
    };
  }

  // Major arcana (any deck's name)
  const major = MAJOR_BY_NAME[name.toLowerCase()];
  if (major) {
    return {
      essence: major.essence[l] || major.essence.en,
      upright: major.upright[l] || major.upright.en,
      reversed: major.reversed[l] || major.reversed.en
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
function composeCardInterpretation(card, voice, lang) {
  const l = lang === "it" ? "it" : "en";
  const meaning = lookupCard(card, lang);
  const isReversed = card.orientation === "reversed";
  const body = isReversed && meaning.reversed ? meaning.reversed : meaning.upright;

  // The position goes into the lead in the reading's own language: an Italian
  // reading used to say "nella posizione di the heart of the matter".
  const lead = voice.cardLead[l](positionLabel(card.position || "", l), card.orientation, card.name);
  const voiceName = voice.name[l];

  // Each voice wraps the card meaning in its own phrasing.
  let wrapper;
  if (voice === VOICES.riderwaite) {
    wrapper = l === "it"
      ? `${lead}${card.name} parla di ${meaning.essence}. ${body}`
      : `${lead}${card.name} speaks of ${meaning.essence}. ${body}`;
  } else if (voice === VOICES.thoth) {
    wrapper = l === "it"
      ? `${lead}${card.name} — ${meaning.essence}. ${body}`
      : `${lead}${card.name} — ${meaning.essence}. ${body}`;
  } else if (voice === VOICES.marseille) {
    wrapper = l === "it"
      ? `${lead}${card.name} ci ricorda ${meaning.essence}. ${body}`
      : `${lead}${card.name} reminds us of ${meaning.essence}. ${body}`;
  } else {
    // Orion / angel
    wrapper = l === "it"
      ? `${lead}${card.name} porta il messaggio di ${meaning.essence}. ${body}`
      : `${lead}${card.name} carries the message of ${meaning.essence}. ${body}`;
  }

  return wrapper;
}

// Compose the overview paragraph: voice opening + a synthesis of the
// spread's dominant themes, tied to the question.
function composeOverview(voice, question, cards, spreadType, lang) {
  const l = lang === "it" ? "it" : "en";

  // Marcello, Magic Luna, Aunty Jenny, and Orion each use a warm, topic-aware
  // catalogue of overview variants keyed to the words in the user's question
  // and woven with the drawn cards. No LLM call; fully local and deterministic.
  if (
    voice === VOICES.riderwaite ||
    voice === VOICES.thoth ||
    voice === VOICES.marseille ||
    voice === VOICES.angel
  ) {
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
  const opening = voice.opening[l](gender);
  const bridge = voice.overviewBridge[l];

  // Gather the essences of the drawn cards for a brief synthesis.
  const essences = cards.map((c) => {
    const m = lookupCard(c, lang);
    return m.essence;
  }).filter(Boolean);

  // Pick the most significant cards: first, last, and any major arcana.
  const majorCards = cards.filter((c) => {
    const m = lookupCard(c, lang);
    return MAJOR_BY_NAME[(c.name || "").toLowerCase()];
  });

  let synthesis;
  if (l === "it") {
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
  const l = lang === "it" ? "it" : "en";
  return voice.guidance[l];
}

// Main entry: compose a full reading.
export function composeReading(question, deckKey, spreadType, cards, lang) {
  const voice = VOICES[deckKey] || VOICES.riderwaite;
  const l = lang === "it" ? "it" : "en";

  const overview = composeOverview(voice, question, cards, spreadType, lang);
  const cardInterps = cards.map((c) => ({
    position: c.position || "",
    name: c.name,
    orientation: c.orientation || "upright",
    interpretation: composeCardInterpretation(c, voice, lang)
  }));
  const guidance = composeGuidance(voice, lang);

  return { overview, cards: cardInterps, guidance };
}

// Follow-up entry: compose a single-card answer in context.
export function composeFollowUp(question, followUpQuestion, card, context, deckKey, lang) {
  const voice = VOICES[deckKey] || VOICES.riderwaite;
  const l = lang === "it" ? "it" : "en";
  const meaning = lookupCard(card, lang);
  const isReversed = card.orientation === "reversed";
  const body = isReversed && meaning.reversed ? meaning.reversed : meaning.upright;

  const style = voice.followUpStyle[l];
  const gender = inferGender(followUpQuestion || question);

  // Tie the card to the follow-up question explicitly.
  let answer;
  if (l === "it") {
    answer = `${style} ${card.name} — ${meaning.essence}. ${body} Porta questa saggezza alla tua domanda: "${(followUpQuestion || "").slice(0, 200)}" — la carta risponde non con un sì o un no, ma con la direzione in cui ti invita a guardare.`;
  } else {
    answer = `${style} ${card.name} — ${meaning.essence}. ${body} Bring this wisdom to your question: "${(followUpQuestion || "").slice(0, 200)}" — the card answers not with a yes or a no, but with the direction it invites you to look.`;
  }

  return { interpretation: answer };
}