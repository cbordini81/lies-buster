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