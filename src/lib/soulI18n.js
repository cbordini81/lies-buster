// Italian translations for celestial body and zodiac sign names,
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

export function planetName(name, lang) {
  if (lang !== "it") return name;
  return PLANET_IT[name] || name;
}

// Italian puts an article in front of the bodies whose names are common nouns
// ("il Sole", "la Luna", "il Nodo Nord"), while the proper names stand on their
// own ("Mercurio", "Venere", "Pallade"). Used wherever a body is the subject of
// a sentence in the composed reading.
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

export function planetSubject(name, lang) {
  if (lang !== "it") return name;
  return PLANET_SUBJECT_IT[name] || planetName(name, "it");
}

export function zodiacName(sign, lang) {
  if (lang !== "it") return sign;
  return ZODIAC_IT[sign] || sign;
}