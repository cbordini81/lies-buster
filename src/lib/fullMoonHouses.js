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

const HOUSE_MEANINGS_ES = [
  { name: "Yo e Identidad", desc: "tu sentido de ti mismo, la vitalidad física y la forma en que te presentas al mundo" },
  { name: "Valores y Recursos", desc: "tus finanzas, las posesiones personales y lo que verdaderamente valoras" },
  { name: "Comunicación y Mente", desc: "tu pensamiento, aprendizaje, entorno cercano e intercambios con hermanos y vecinos" },
  { name: "Hogar y Raíces", desc: "tu familia, los cimientos ancestrales y el santuario privado del hogar" },
  { name: "Creatividad y Alegría", desc: "tu autoexpresión, el romance, el juego y los hijos de tu corazón y tu mente" },
  { name: "Ritmo Diario y Salud", desc: "tus rutinas de trabajo, los hábitos, el cuerpo y el servicio a los demás" },
  { name: "Pareja y Vínculos", desc: "tus relaciones comprometidas, el matrimonio y las alianzas uno a uno" },
  { name: "Transformación e Intimidad", desc: "los recursos compartidos, la intimidad profunda, los finales y renacimientos, y lo que fusionas con otro" },
  { name: "Creencias y Horizontes", desc: "tu visión del mundo, el aprendizaje superior, los viajes y la búsqueda de significado" },
  { name: "Vocación y Reputación", desc: "tu rol público, la carrera y el legado que estás construyendo en el mundo" },
  { name: "Comunidad y Deseos", desc: "tus amistades, las esperanzas y los círculos colectivos en los que te mueves" },
  { name: "Soledad y lo Invisible", desc: "tu retiro interior, el inconsciente, la sanación y lo que está oculto o por liberar" },
];

export function fullMoonHouseMeaning(house, lang) {
  const idx = (house || 1) - 1;
  if (lang === "it") return HOUSE_MEANINGS_IT[idx] || HOUSE_MEANINGS_IT[0];
  if (lang === "es") return HOUSE_MEANINGS_ES[idx] || HOUSE_MEANINGS_ES[0];
  return HOUSE_MEANINGS[idx] || HOUSE_MEANINGS[0];
}