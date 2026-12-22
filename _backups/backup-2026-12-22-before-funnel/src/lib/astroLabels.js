// Localized names for the zodiac signs, the celestial bodies and the five major
// aspects. The chart computations and the interpretation libraries all key on
// the English name, so those stay untouched — only what the reader sees is
// translated here. EN + IT + ES.

const SIGNS = {
  it: {
    Aries: "Ariete", Taurus: "Toro", Gemini: "Gemelli", Cancer: "Cancro",
    Leo: "Leone", Virgo: "Vergine", Libra: "Bilancia", Scorpio: "Scorpione",
    Sagittarius: "Sagittario", Capricorn: "Capricorno", Aquarius: "Acquario", Pisces: "Pesci",
  },
  es: {
    Aries: "Aries", Taurus: "Tauro", Gemini: "Géminis", Cancer: "Cáncer",
    Leo: "Leo", Virgo: "Virgo", Libra: "Libra", Scorpio: "Escorpio",
    Sagittarius: "Sagitario", Capricorn: "Capricornio", Aquarius: "Acuario", Pisces: "Piscis",
  },
};

const BODIES = {
  it: {
    Sun: "Sole", Moon: "Luna", Mercury: "Mercurio", Venus: "Venere", Mars: "Marte",
    Jupiter: "Giove", Saturn: "Saturno", Uranus: "Urano", Neptune: "Nettuno", Pluto: "Plutone",
    NorthNode: "Nodo Nord", SouthNode: "Nodo Sud", Chiron: "Chirone", Lilith: "Lilith",
    Vertex: "Vertice", Ascendant: "Ascendente", Descendant: "Discendente",
    Midheaven: "Mediocielo", ImumCoeli: "Fondo del Cielo", IC: "Fondo del Cielo",
    Pallas: "Pallas", Juno: "Giunone", Eros: "Eros", Amor: "Amor", Valentine: "Valentine",
    Ceres: "Cerere", Vesta: "Vesta", Destiny: "Destino", Atlas: "Atlante",
    Industria: "Industria", Fortuna: "Fortuna", Karma: "Karma",
  },
  es: {
    Sun: "Sol", Moon: "Luna", Mercury: "Mercurio", Venus: "Venus", Mars: "Marte",
    Jupiter: "Júpiter", Saturn: "Saturno", Uranus: "Urano", Neptune: "Neptuno", Pluto: "Plutón",
    NorthNode: "Nodo Norte", SouthNode: "Nodo Sur", Chiron: "Quirón", Lilith: "Lilith",
    Vertex: "Vértice", Ascendant: "Ascendente", Descendant: "Descendente",
    Midheaven: "Medio Cielo", ImumCoeli: "Fondo del Cielo", IC: "Fondo del Cielo",
    Pallas: "Palas", Juno: "Juno", Eros: "Eros", Amor: "Amor", Valentine: "Valentine",
    Ceres: "Ceres", Vesta: "Vesta", Destiny: "Destino", Atlas: "Atlas",
    Industria: "Industria", Fortuna: "Fortuna", Karma: "Karma",
  },
};

const ASPECTS = {
  it: {
    conjunction: "congiunzione", opposition: "opposizione", trine: "trigono",
    square: "quadrato", sextile: "sestile",
  },
  es: {
    conjunction: "conjunción", opposition: "oposición", trine: "trígono",
    square: "cuadrado", sextile: "sextil",
  },
};

export function signName(sign, lang) {
  return SIGNS[lang]?.[sign] || sign;
}

export function bodyName(body, lang) {
  return BODIES[lang]?.[body] || body;
}

export function aspectName(aspect, lang) {
  return ASPECTS[lang]?.[aspect] || aspect;
}