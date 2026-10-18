// Soul-level essence of each zodiac sign — the deeper theme the soul
// expresses through that sign, beneath the personality. Used by the
// local Soul reading composer (src/lib/soulReading.js) to build the
// per-planet natal→draconic and ascendant interpretations without an
// LLM call. English is the primary reference; Italian and Spanish
// translations are a follow-up task (the composer falls back to English).

export const SOUL_SIGN = {
  Aries: "Aries is the soul's spark of origin — the courage to begin, to be first, to assert the self into existence without apology. At the soul level it is the pure ignition of will, the fire that says 'I am' before anything else is known.",

  Taurus: "Taurus is the soul's roots — the patience to build, to hold, to make the sacred solid and embodied. At the soul level it is the slow fidelity of the essence to what it values, the devotion that keeps a flame burning through long seasons.",

  Gemini: "Gemini is the soul's voice — the curiosity that names, connects, and weaves meaning between things. At the soul level it is the essence learning to speak across lifetimes, to translate experience into language and carry it forward.",

  Cancer: "Cancer is the soul's memory — the tender holding of feeling, home, and the bonds that root the heart. At the soul level it is the emotional imprint the essence carries, the private sanctuary where the soul remembers what it loved.",

  Leo: "Leo is the soul's radiance — the generosity to shine, to create, to give the self warmly to the world. At the soul level it is the essence's willingness to be seen and to warm others with its light, the creative fire that refuses to hide.",

  Virgo: "Virgo is the soul's craft — the devotion to refine, to serve, to make the small things sacred. At the soul level it is the essence's humility and care, the quiet work of perfecting the vessel so it can hold more light.",

  Libra: "Libra is the soul's harmony — the longing for balance, beauty, and true meeting between self and other. At the soul level it is the essence's understanding that relationship is a sacred art, that justice and grace are two hands of the same gesture.",

  Scorpio: "Scorpio is the soul's depth — the willingness to descend, to transform, to meet the shadow and emerge remade. At the soul level it is the essence's courage to die and be reborn, to hold power without corruption and intimacy without flight.",

  Sagittarius: "Sagittarius is the soul's quest — the hunger for meaning, for truth, for the horizon that calls the essence onward. At the soul level it is the soul's faith that the journey itself is the teacher, that expansion and honesty are the way home.",

  Capricorn: "Capricorn is the soul's mountain — the discipline to climb, to build, to carry weight with dignity over the long arc. At the soul level it is the essence's mastery through time, the willingness to earn the summit and then become the structure others climb.",

  Aquarius: "Aquarius is the soul's vision — the freedom to be original, to serve the collective, to see what others do not yet see. At the soul level it is the essence's individuality held in service to the whole, the future arriving through a single willing heart.",

  Pisces: "Pisces is the soul's ocean — the longing to dissolve, to merge, to remember the unity beneath all forms. At the soul level it is the essence's mystic memory of the source, the compassion that knows no boundary and the dream that never quite wakes.",
};

// The personality-level (natal) expression of each celestial body — what
// the planet describes in the earthly, this-life chart. Paired with the
// soul-level DRACONIC_BODY to explain the natal→draconic shift.
export const NATAL_BODY = {
  Sun: "Your Sun is your conscious identity — the self you are building and shining in this life, the vitality at your core.",
  Moon: "Your Moon is your emotional nature — the needs, instincts, and feeling-patterns you came in with, the inner child you carry.",
  Mercury: "Your Mercury is your mind and voice — how you think, learn, name, and communicate in this life.",
  Venus: "Your Venus is your way of loving — what you value, what you are drawn to, how you connect and create beauty.",
  Mars: "Your Mars is your will and drive — how you assert, pursue, and act, the courage that moves you forward.",
  Jupiter: "Your Jupiter is your faith and meaning — where you seek growth, wisdom, and the larger story you trust.",
  Saturn: "Your Saturn is your discipline and burden — the structures, limits, and responsibilities you came to master.",
  Uranus: "Your Uranus is your freedom and awakening — where you break old forms and insist on being truly yourself.",
  Neptune: "Your Neptune is your dream and longing — the mystic, the ideal, the place you reach for the source.",
  Pluto: "Your Pluto is your transformation — where you are broken down and remade, where you hold power and face the shadow.",
  NorthNode: "Your North Node is your karmic direction — the lesson your soul is reaching toward in this life, the edge of your becoming.",
  Vertex: "Your Vertex is your gate of fate — where destiny arrives unbidden, the encounters you did not plan but cannot avoid.",
  Ascendant: "Your Ascendant is your rising mask — the first impression you give, the way you enter every room and relationship.",
  Descendant: "Your Descendant is your mirror — the bonds you attract and the qualities you meet in others.",
  Midheaven: "Your Midheaven is your calling — the public role and life's work you are building toward.",
  IC: "Your IC is your root — the private foundation, the ancestral and emotional ground beneath your life.",
  Pallas: "Your Pallas is your strategic wisdom — your pattern-recognition and creative intelligence.",
  Juno: "Your Juno is your sacred contracts — the commitment patterns and partnership bonds you carry.",
  Amor: "Your Amor is your capacity for unconditional love — the love that transcends ego and circumstance.",
  Destinn: "Your Destinn is your destiny — the fated events and pre-planned turning points written into your journey.",
  Valentine: "Your Valentine is your romantic devotion — the heart's deepest commitment and the love worth sacrificing for.",
  Karma: "Your Karma is your karmic ledger — the debts and credits, the cause and effect woven through your choices.",
  Aura: "Your Aura is your atmosphere — the energetic field you carry, the feeling you leave in every room you enter.",
};

export function soulSignMeaning(sign) {
  return SOUL_SIGN[sign] || null;
}

export function natalBodyMeaning(planet) {
  return NATAL_BODY[planet] || null;
}