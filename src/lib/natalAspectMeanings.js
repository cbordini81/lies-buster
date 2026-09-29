// Meanings for natal chart aspects — both the aspect type (the geometry)
// and the planet combination (the archetypes involved).

export const ASPECT_TYPE_MEANINGS = {
  conjunction: {
    label: "Conjunction",
    glyph: "☌",
    nature: "the energy melts together",
    desc: "two planets merge their powers in the same place, blending and amplifying what each represents — they act as one united force in your chart",
  },
  opposition: {
    label: "Opposition",
    glyph: "☍",
    nature: "a tension of opposites",
    desc: "two planets stand across the wheel from each other, creating a push-pull that asks for balance and integration between their competing needs",
  },
  trine: {
    label: "Trine",
    glyph: "△",
    nature: "complete harmony",
    desc: "two planets in harmonious element, offering ease and natural talent — the gifts between them flow without effort, though they can also be taken for granted",
  },
  square: {
    label: "Square",
    glyph: "□",
    nature: "friction",
    desc: "two planets at right angles, creating friction that demands action — the tension between them is a catalyst for growth, pushing you to resolve their conflict",
  },
  sextile: {
    label: "Sextile",
    glyph: "⚹",
    nature: "a gentle aspect of creative endeavor",
    desc: "two planets in complementary element, offering an opportunity that asks for your participation — a small doorway to the gifts between them, if you choose to step through",
  },
};

// What each celestial body represents — used to build combination meanings.
export const PLANET_MEANINGS = {
  Sun: "your core self, vitality, and the conscious spark of who you are",
  Moon: "your emotional nature, instincts, and what you need to feel safe and nurtured",
  Mercury: "your mind, communication, and how you take in and share information",
  Venus: "what you value, how you love, and what brings you pleasure and beauty",
  Mars: "your drive, courage, and how you assert yourself and pursue desire",
  Jupiter: "your faith, growth, and where you seek meaning and expansion",
  Saturn: "your discipline, responsibility, and where you build structure through patience",
  Uranus: "your need for freedom, originality, and the sudden changes that wake you up and break old forms",
  Neptune: "your dreams, intuition, and the longing to dissolve boundaries — mysticism, imagination, illusion, and the unseen currents beneath waking life",
  Pluto: "your deepest power, transformation, and the soul stripped to its core — death and rebirth, control, and the buried truths that remake you",
  NorthNode: "your karmic direction — the soul lessons you are growing toward in this life",
  SouthNode: "your karmic past — the familiar patterns and gifts you carry from before",
  Chiron: "your core wound and the healing gift it holds for yourself and others",
  Vertex: "the electric gate of fateful encounter — where destiny tends to arrive unbidden",
  Ceres: "how you nurture and are nurtured, and your relationship to loss and return",
  Pallas: "your pattern-seeing wisdom, strategy, and creative intelligence",
  Juno: "your longing for committed partnership and the contracts of the heart",
  Vesta: "where you tend a sacred flame — your devotion, focus, and inner fire",
  Karma: "the threads of cause and consequence woven through your journey",
  Valentino: "the soul's romantic longing and the lessons love brings",
  Destiny: "the larger purpose your soul signed up to walk toward",
  Amor: "the kind of love that sees the soul rather than the surface",
  Eros: "desire, passion, and the creative life force that moves through you",
  Atlas: "the burdens you carry and the strength forged in bearing them",
  Industria: "your capacity for devoted work and the craft you are here to refine",
  Fortuna: "the lot of fortune — where luck and abundance tend to find you",
  // The four angles — the chart's structural cross
  Ascendant: "the Ascendant — your rising sign, the lens through which you meet the world and how others first see you",
  Descendant: "the Descendant — the 7th house cusp, what you seek and attract in partnership and one-to-one bonds",
  Midheaven: "the Midheaven — the 10th house cusp, your calling, public role, and the legacy you build in the world",
  IC: "the IC — the 4th house cusp, your roots, home, ancestry, and the private foundation beneath everything",
};

// Build a human-readable explanation for a single natal aspect,
// combining the aspect type's nature with both planets' archetypes.
export function explainNatalAspect(aspect) {
  const type = ASPECT_TYPE_MEANINGS[aspect.aspect];
  const meaningA = PLANET_MEANINGS[aspect.planetA];
  const meaningB = PLANET_MEANINGS[aspect.planetB];

  if (!type || !meaningA || !meaningB) {
    return `${aspect.planetA} ${aspect.aspect} ${aspect.planetB}`;
  }

  return `With ${aspect.planetA} (${meaningA}) in ${type.nature} with ${aspect.planetB} (${meaningB}), ${type.desc}. This shapes how these two parts of you weave together throughout your life.`;
}