// Shared house meanings for the Full Moon transit feature — the life area
// each natal house governs. Used by both the house-placement card in
// FullMoonTransit.jsx and the narrative composer in fullMoonReading.js, so
// the two always agree. EN + IT (ES falls back to EN, matching the existing
// aspect library's language coverage).

const HOUSE_MEANINGS = [
  { name: "Self & Identity", desc: "your sense of self, physical vitality, and the way you present to the world" },
  { name: "Values & Resources", desc: "your finances, personal possessions, and what you truly value" },
  { name: "Communication & Mind", desc: "your thinking, learning, close surroundings, and exchanges with siblings and neighbours" },
  { name: "Home & Roots", desc: "your family, ancestral foundations, and the private sanctuary of home" },
  { name: "Creativity & Joy", desc: "your self-expression, romance, play, and the children of your heart and mind" },
  { name: "Daily Rhythm & Health", desc: "your work routines, habits, body, and service to others" },
  { name: "Partnership & Bonds", desc: "your committed relationships, marriage, and one-to-one alliances" },
  { name: "Transformation & Intimacy", desc: "shared resources, deep intimacy, endings and rebirths, and what you merge with another" },
  { name: "Beliefs & Horizons", desc: "your worldview, higher learning, travel, and the search for meaning" },
  { name: "Calling & Reputation", desc: "your public role, career, and the legacy you are building in the world" },
  { name: "Community & Wishes", desc: "your friendships, hopes, and the collective circles you move within" },
  { name: "Solitude & the Unseen", desc: "your inner retreat, the unconscious, healing, and what is hidden or yet to be released" },
];

const HOUSE_MEANINGS_IT = [
  { name: "Sé e Identità", desc: "il tuo senso di sé, la vitalità fisica e il modo in cui ti presenti al mondo" },
  { name: "Valori e Risorse", desc: "le tue finanze, i beni personali e ciò che valorizzi davvero" },
  { name: "Comunicazione e Mente", desc: "il tuo pensiero, l'apprendimento, l'ambiente circostante e gli scambi con fratelli e vicini" },
  { name: "Casa e Radici", desc: "la tua famiglia, le fondamenta ancestrali e il santuario privato della casa" },
  { name: "Creatività e Gioia", desc: "la tua autoespressione, la romanità, il gioco e i figli del cuore e della mente" },
  { name: "Ritmo Quotidiano e Salute", desc: "le tue routine di lavoro, le abitudini, il corpo e il servizio agli altri" },
  { name: "Partnership e Legami", desc: "le tue relazioni impegnate, il matrimonio e le alleanze uno-a-uno" },
  { name: "Trasformazione e Intimità", desc: "le risorse condivise, l'intimità profonda, le fini e le rinascite, e ciò che fondi con un altro" },
  { name: "Credenze e Orizzonti", desc: "la tua visione del mondo, l'apprendimento superiore, i viaggi e la ricerca di significato" },
  { name: "Vocazione e Reputazione", desc: "il tuo ruolo pubblico, la carriera e l'eredità che stai costruendo nel mondo" },
  { name: "Comunità e Desideri", desc: "le tue amicizie, le speranze e i circoli collettivi in cui ti muovi" },
  { name: "Solitudine e l'Invisibile", desc: "il tuo ritiro interiore, l'inconscio, la guarigione e ciò che è nascosto o da rilasciare" },
];

export function fullMoonHouseMeaning(house, lang) {
  const idx = (house || 1) - 1;
  if (lang === "it") return HOUSE_MEANINGS_IT[idx] || HOUSE_MEANINGS_IT[0];
  return HOUSE_MEANINGS[idx] || HOUSE_MEANINGS[0];
}