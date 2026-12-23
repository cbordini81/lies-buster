// Names for celestial bodies and zodiac signs, in Italian and Spanish,
// used across the Soul (Draconic) feature components.

export const PLANET_IT = {
  Sun: "Sole",
  Moon: "Luna",
  Mercury: "Mercurio",
  Venus: "Venere",
  Mars: "Marte",
  Jupiter: "Giove",
  Saturn: "Saturno",
  Uranus: "Urano",
  Neptune: "Nettuno",
  Pluto: "Plutone",
  NorthNode: "Nodo Nord",
  SouthNode: "Nodo Sud",
  Vertex: "Vertice",
  Ascendant: "Ascendente",
  Descendant: "Discendente",
  Midheaven: "Mediocelo",
  IC: "Fondo Cielo",
  Pallas: "Pallas",
  Juno: "Giunone",
  Amor: "Amor",
  Destinn: "Destinn",
  Valentine: "Valentine",
  Karma: "Karma",
  Aura: "Aura",
};

export const PLANET_ES = {
  Sun: "Sol",
  Moon: "Luna",
  Mercury: "Mercurio",
  Venus: "Venus",
  Mars: "Marte",
  Jupiter: "Júpiter",
  Saturn: "Saturno",
  Uranus: "Urano",
  Neptune: "Neptuno",
  Pluto: "Plutón",
  NorthNode: "Nodo Norte",
  SouthNode: "Nodo Sur",
  Vertex: "Vértice",
  Ascendant: "Ascendente",
  Descendant: "Descendente",
  Midheaven: "Medio Cielo",
  IC: "Fondo del Cielo",
  Pallas: "Palas",
  Juno: "Juno",
  Amor: "Amor",
  Destinn: "Destinn",
  Valentine: "Valentine",
  Karma: "Karma",
  Aura: "Aura",
};

export const ZODIAC_IT = {
  Aries: "Ariete",
  Taurus: "Toro",
  Gemini: "Gemelli",
  Cancer: "Cancro",
  Leo: "Leone",
  Virgo: "Vergine",
  Libra: "Bilancia",
  Scorpio: "Scorpione",
  Sagittarius: "Sagittario",
  Capricorn: "Capricorno",
  Aquarius: "Acquario",
  Pisces: "Pesci",
};

export const ZODIAC_ES = {
  Aries: "Aries",
  Taurus: "Tauro",
  Gemini: "Géminis",
  Cancer: "Cáncer",
  Leo: "Leo",
  Virgo: "Virgo",
  Libra: "Libra",
  Scorpio: "Escorpio",
  Sagittarius: "Sagitario",
  Capricorn: "Capricornio",
  Aquarius: "Acuario",
  Pisces: "Piscis",
};

export function planetName(name, lang) {
  if (lang === "it") return PLANET_IT[name] || name;
  if (lang === "es") return PLANET_ES[name] || name;
  return name;
}

// Italian and Spanish put an article in front of the bodies whose names are
// common nouns ("il Sole", "la Luna", "el Nodo Norte"), while the proper names
// stand on their own ("Mercurio", "Venere"). Used wherever a body is the
// subject of a sentence in the composed reading.
const PLANET_SUBJECT_IT = {
  Sun: "il Sole",
  Moon: "la Luna",
  NorthNode: "il Nodo Nord",
  Vertex: "il Vertice",
  Ascendant: "l'Ascendente",
  Descendant: "il Discendente",
  Midheaven: "il Mediocelo",
  IC: "il Fondo Cielo",
};

const PLANET_SUBJECT_ES = {
  Sun: "el Sol",
  Moon: "la Luna",
  NorthNode: "el Nodo Norte",
  Vertex: "el Vértice",
  Ascendant: "el Ascendente",
  Descendant: "el Descendente",
  Midheaven: "el Medio Cielo",
  IC: "el Fondo del Cielo",
};

export function planetSubject(name, lang) {
  if (lang === "it") return PLANET_SUBJECT_IT[name] || planetName(name, "it");
  if (lang === "es") return PLANET_SUBJECT_ES[name] || planetName(name, "es");
  return name;
}

export function zodiacName(sign, lang) {
  if (lang === "it") return ZODIAC_IT[sign] || sign;
  if (lang === "es") return ZODIAC_ES[sign] || sign;
  return sign;
}