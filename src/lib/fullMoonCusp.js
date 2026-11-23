// The sign on the cusp of the house a full moon falls in.
//
// The house names the arena of life the full moon illuminates; the sign sitting
// on that house's cusp names the temperament it is approached with, and its
// ruling planet names what the arena answers to. Read together they turn a
// general house reading into one written for this particular chart, which is
// what the house card shows beneath its first line.
//
// EN + IT + ES. Sign keys are the English names used across the app.

import { signName } from "@/lib/astroLabels";

const TEMPLATES = {
  en: "With {sign} on the cusp, this house sits under {ruler}, and what it asks for is {quality}.",
  it: "Con {sign} sulla cuspide, questa casa è sotto {ruler}: ciò che chiede è {quality}.",
  es: "Con {sign} en la cúspide, esta casa está bajo {ruler}: lo que pide es {quality}.",
};

const RULERS = {
  en: {
    Aries: "Mars",
    Taurus: "Venus",
    Gemini: "Mercury",
    Cancer: "the Moon",
    Leo: "the Sun",
    Virgo: "Mercury",
    Libra: "Venus",
    Scorpio: "Pluto (and, by older reckoning, Mars)",
    Sagittarius: "Jupiter",
    Capricorn: "Saturn",
    Aquarius: "Uranus (and, by older reckoning, Saturn)",
    Pisces: "Neptune (and, by older reckoning, Jupiter)",
  },
  it: {
    Aries: "Marte",
    Taurus: "Venere",
    Gemini: "Mercurio",
    Cancer: "la Luna",
    Leo: "il Sole",
    Virgo: "Mercurio",
    Libra: "Venere",
    Scorpio: "Plutone, e per la tradizione più antica Marte",
    Sagittarius: "Giove",
    Capricorn: "Saturno",
    Aquarius: "Urano, e per la tradizione più antica Saturno",
    Pisces: "Nettuno, e per la tradizione più antica Giove",
  },
  es: {
    Aries: "Marte",
    Taurus: "Venus",
    Gemini: "Mercurio",
    Cancer: "la Luna",
    Leo: "el Sol",
    Virgo: "Mercurio",
    Libra: "Venus",
    Scorpio: "Plutón, y por la tradición más antigua Marte",
    Sagittarius: "Júpiter",
    Capricorn: "Saturno",
    Aquarius: "Urano, y por la tradición más antigua Saturno",
    Pisces: "Neptuno, y por la tradición más antigua Júpiter",
  },
};

const QUALITIES = {
  en: {
    Aries: "courage, initiative, and the nerve to go first",
    Taurus: "steadiness, comfort, and things that hold their value",
    Gemini: "words, curiosity, and a mind that refuses to sit still",
    Cancer: "safety, belonging, and care that remembers everything",
    Leo: "warmth, recognition, and the nerve to be seen",
    Virgo: "order, usefulness, and small things done properly",
    Libra: "balance, fairness, and a bond that feels equal",
    Scorpio: "depth, truth, and nothing left half-hidden",
    Sagittarius: "meaning, room to roam, and faith in what comes next",
    Capricorn: "structure, patience, and results that outlast the effort",
    Aquarius: "freedom, community, and ideas larger than one person",
    Pisces: "compassion, imagination, and surrender to something bigger",
  },
  it: {
    Aries: "coraggio, iniziativa e il nervo di partire per primi",
    Taurus: "stabilità, comfort e cose che mantengono il loro valore",
    Gemini: "parole, curiosità e una mente che non sta ferma",
    Cancer: "sicurezza, appartenenza e una cura che ricorda tutto",
    Leo: "calore, riconoscimento e il coraggio di farsi vedere",
    Virgo: "ordine, utilità e le piccole cose fatte bene",
    Libra: "equilibrio, giustizia e un legame che si sente pari",
    Scorpio: "profondità, verità e nulla lasciato a metà",
    Sagittarius: "significato, spazio per muoversi e fiducia in ciò che viene",
    Capricorn: "struttura, pazienza e risultati che durano più della fatica",
    Aquarius: "libertà, comunità e idee più grandi di una persona sola",
    Pisces: "compassione, immaginazione e l'abbandono a qualcosa di più grande",
  },
  es: {
    Aries: "coraje, iniciativa y el nervio de ir primero",
    Taurus: "estabilidad, comodidad y cosas que conservan su valor",
    Gemini: "palabras, curiosidad y una mente que no se queda quieta",
    Cancer: "seguridad, pertenencia y un cuidado que lo recuerda todo",
    Leo: "calidez, reconocimiento y el coraje de dejarse ver",
    Virgo: "orden, utilidad y las cosas pequeñas bien hechas",
    Libra: "equilibrio, justicia y un vínculo que se siente parejo",
    Scorpio: "profundidad, verdad y nada dejado a medias",
    Sagittarius: "significado, espacio para moverse y fe en lo que viene",
    Capricorn: "estructura, paciencia y resultados que duran más que el esfuerzo",
    Aquarius: "libertad, comunidad e ideas más grandes que una sola persona",
    Pisces: "compasión, imaginación y la entrega a algo más grande",
  },
};

// The cusp sentence for a sign, or an empty string when the sign is unknown.
export function cuspReading(sign, lang) {
  const l = QUALITIES[lang] ? lang : "en";
  const quality = QUALITIES[l][sign];
  const ruler = RULERS[l][sign];
  if (!quality || !ruler) return "";
  return TEMPLATES[l]
    .replace("{sign}", signName(sign, l))
    .replace("{ruler}", ruler)
    .replace("{quality}", quality);
}