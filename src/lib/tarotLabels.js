// Localized labels for the tarot surface — the spread positions and the
// upright/reversed word under each card.
//
// The reading itself is written in English or Italian: the card meanings and
// the reader voices exist in those two languages only, so a Spanish member
// still reads the paragraphs in English. Everything AROUND the reading (this
// file, the deck descriptions, the spread names) follows the app's language,
// so the screen never shows an English label to someone who chose Italian or
// Spanish.
//
// Positions are keyed by the canonical English name in SPREADS (tarotDeck.js),
// which is what a saved reading stores.

const POSITIONS = {
  "The Card": { it: "La carta", es: "La carta" },
  "Past": { it: "Passato", es: "Pasado" },
  "Present": { it: "Presente", es: "Presente" },
  "Future": { it: "Futuro", es: "Futuro" },
  "1. The Heart of the Matter": { it: "1. Il cuore della questione", es: "1. El corazón del asunto" },
  "2. The Crossing (what challenges it)": { it: "2. Ciò che la attraversa", es: "2. Lo que lo atraviesa" },
  "3. The Foundation (unconscious roots)": { it: "3. Il fondamento (radici inconsce)", es: "3. El fundamento (raíces inconscientes)" },
  "4. The Recent Past": { it: "4. Il passato recente", es: "4. El pasado reciente" },
  "5. Goals & Conscious Focus": { it: "5. Obiettivi e focus consapevole", es: "5. Objetivos y foco consciente" },
  "6. The Near Future": { it: "6. Il futuro prossimo", es: "6. El futuro próximo" },
  "7. Your Self / How you see yourself": { it: "7. Te stesso / come ti vedi", es: "7. Tú mismo / cómo te ves" },
  "8. Environment / How others see you": { it: "8. L'ambiente / come ti vedono gli altri", es: "8. El entorno / cómo te ven los demás" },
  "9. Hopes & Fears": { it: "9. Speranze e paure", es: "9. Esperanzas y miedos" },
  "10. The Outcome": { it: "10. L'esito", es: "10. El desenlace" },
};

const ORIENTATIONS = {
  upright: { it: "dritta", es: "derecha" },
  reversed: { it: "rovesciata", es: "invertida" },
};

export function positionLabel(position, lang = "en") {
  if (!position) return "";
  const entry = POSITIONS[position];
  return (entry && entry[lang]) || position;
}

export function orientationLabel(orientation, lang = "en") {
  if (!orientation) return "";
  const entry = ORIENTATIONS[orientation];
  return (entry && entry[lang]) || orientation;
}

// Card names, read in the member's own language. The libraries keep the
// canonical English name (a saved reading stores it), so the screen translates
// the name it is handed instead of the reading losing its key.
const MAJOR_NAMES = {
  it: {
    "The Fool": "Il Matto", "The Magician": "Il Mago", "The Magus": "Il Mago",
    "The High Priestess": "La Papessa", "The Priestess": "La Sacerdotessa",
    "The Empress": "L'Imperatrice", "The Emperor": "L'Imperatore",
    "The Hierophant": "Il Papa", "The Lovers": "Gli Amanti", "The Chariot": "Il Carro",
    "Strength": "La Forza", "Lust": "La Lussuria", "The Hermit": "L'Eremita",
    "Wheel of Fortune": "La Ruota della Fortuna", "Fortune": "La Fortuna",
    "Justice": "La Giustizia", "Adjustment": "L'Aggiustamento",
    "The Hanged Man": "L'Appeso", "Death": "La Morte", "Temperance": "La Temperanza",
    "Art": "L'Arte", "The Devil": "Il Diavolo", "The Tower": "La Torre",
    "The Star": "La Stella", "The Moon": "La Luna", "The Sun": "Il Sole",
    "Judgement": "Il Giudizio", "The Aeon": "L'Eone", "The World": "Il Mondo",
    "The Universe": "L'Universo", "Guardian Angel": "Angelo Custode",
  },
  es: {
    "The Fool": "El Loco", "The Magician": "El Mago", "The Magus": "El Mago",
    "The High Priestess": "La Suma Sacerdotisa", "The Priestess": "La Sacerdotisa",
    "The Empress": "La Emperatriz", "The Emperor": "El Emperador",
    "The Hierophant": "El Hierofante", "The Lovers": "Los Enamorados",
    "The Chariot": "El Carro", "Strength": "La Fuerza", "Lust": "La Lujuria",
    "The Hermit": "El Ermitaño", "Wheel of Fortune": "La Rueda de la Fortuna",
    "Fortune": "La Fortuna", "Justice": "La Justicia", "Adjustment": "El Ajuste",
    "The Hanged Man": "El Colgado", "Death": "La Muerte", "Temperance": "La Templanza",
    "Art": "El Arte", "The Devil": "El Diablo", "The Tower": "La Torre",
    "The Star": "La Estrella", "The Moon": "La Luna", "The Sun": "El Sol",
    "Judgement": "El Juicio", "The Aeon": "El Eón", "The World": "El Mundo",
    "The Universe": "El Universo", "Guardian Angel": "Ángel Guardián",
  },
};

const RANKS = {
  it: { Ace: "Asso", Two: "Due", Three: "Tre", Four: "Quattro", Five: "Cinque", Six: "Sei", Seven: "Sette", Eight: "Otto", Nine: "Nove", Ten: "Dieci", Page: "Fante", Knight: "Cavaliere", Queen: "Regina", King: "Re" },
  es: { Ace: "As", Two: "Dos", Three: "Tres", Four: "Cuatro", Five: "Cinco", Six: "Seis", Seven: "Siete", Eight: "Ocho", Nine: "Nueve", Ten: "Diez", Page: "Sota", Knight: "Caballero", Queen: "Reina", King: "Rey" },
};

const SUITS = {
  it: { Wands: "Bastoni", Cups: "Coppe", Swords: "Spade", Pentacles: "Denari" },
  es: { Wands: "Bastos", Cups: "Copas", Swords: "Espadas", Pentacles: "Oros" },
};

const ARCHANGELS = {
  it: { Michael: "Michele", Raphael: "Raffaele", Gabriel: "Gabriele", Uriel: "Uriele", Chamuel: "Camael", Jophiel: "Giofiele", Zadkiel: "Zadchiele", Metatron: "Metatron", Sandalphon: "Sandalfon", Raziel: "Raziel", Haniel: "Haniel", Ariel: "Ariel", Azrael: "Azrael", Jeremiel: "Geremiele", Nathaniel: "Natanaele", Raguel: "Raguele", Sariel: "Sariel", Remiel: "Remiele" },
  es: { Michael: "Miguel", Raphael: "Rafael", Gabriel: "Gabriel", Uriel: "Uriel", Chamuel: "Camuel", Jophiel: "Jofiel", Zadkiel: "Zadquiel", Metatron: "Metatrón", Sandalphon: "Sandalphon", Raziel: "Raziel", Haniel: "Haniel", Ariel: "Ariel", Azrael: "Azrael", Jeremiel: "Jeremiel", Nathaniel: "Natanael", Raguel: "Raguel", Sariel: "Sariel", Remiel: "Remiel" },
};

const ANGEL_EPITHETS = {
  it: { Love: "dell'Amore", Peace: "della Pace", Hope: "della Speranza", Joy: "della Gioia", Healing: "della Guarigione", Abundance: "dell'Abbondanza", Clarity: "della Chiarezza", Courage: "del Coraggio", Patience: "della Pazienza", Forgiveness: "del Perdono", Protection: "della Protezione", Wisdom: "della Saggezza", Truth: "della Verità", "New Beginnings": "dei Nuovi Inizi", Release: "del Rilascio", Surrender: "dell'Abbandono", Faith: "della Fede", Light: "della Luce", Mercy: "della Misericordia", Strength: "della Forza", Transformation: "della Trasformazione", Dreams: "dei Sogni", Miracles: "dei Miracoli", Gratitude: "della Gratitudine", Compassion: "della Compassione" },
  es: { Love: "del Amor", Peace: "de la Paz", Hope: "de la Esperanza", Joy: "de la Alegría", Healing: "de la Sanación", Abundance: "de la Abundancia", Clarity: "de la Claridad", Courage: "del Coraje", Patience: "de la Paciencia", Forgiveness: "del Perdón", Protection: "de la Protección", Wisdom: "de la Sabiduría", Truth: "de la Verdad", "New Beginnings": "de los Nuevos Comienzos", Release: "de la Liberación", Surrender: "de la Entrega", Faith: "de la Fe", Light: "de la Luz", Mercy: "de la Misericordia", Strength: "de la Fuerza", Transformation: "de la Transformación", Dreams: "de los Sueños", Miracles: "de los Milagros", Gratitude: "de la Gratitud", Compassion: "de la Compasión" },
};

export function cardName(name, lang = "en") {
  if (!name || !lang || lang === "en") return name || "";
  const majors = MAJOR_NAMES[lang];
  if (majors && majors[name]) return majors[name];

  // Archangels and named angels keep their person, only the title moves.
  const archangel = name.match(/^Archangel\s+(.+)$/);
  if (archangel) {
    const named = ARCHANGELS[lang] && ARCHANGELS[lang][archangel[1]];
    if (named) return (lang === "it" ? "Arcangelo " : "Arcángel ") + named;
  }
  const angel = name.match(/^Angel of\s+(.+)$/);
  if (angel) {
    const epithet = ANGEL_EPITHETS[lang] && ANGEL_EPITHETS[lang][angel[1]];
    if (epithet) return (lang === "it" ? "Angelo " : "Ángel ") + epithet;
  }

  // Minor arcana: "Ace of Wands" → "Asso di Bastoni" / "As de Bastos".
  const minor = name.match(/^(.+?)\s+of\s+(.+)$/);
  if (minor) {
    const rank = RANKS[lang] && RANKS[lang][minor[1]];
    const suit = SUITS[lang] && SUITS[lang][minor[2]];
    if (rank && suit) return `${rank} ${lang === "it" ? "di" : "de"} ${suit}`;
  }

  return name;
}