import React from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { bodyName } from "@/lib/astroLabels";
import { FULL_MOON_GLOSSARY_IT } from "@/lib/i18n/glossary/fullMoonGlossary.it";
import { FULL_MOON_GLOSSARY_ES } from "@/lib/i18n/glossary/fullMoonGlossary.es";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#eef0f3";
const PARCHMENT_SHADOW = "#c4c9d1";

// What each body IS and how it shapes our lives — the bodies the full Moon can aspect.
// The English wording is the source; the Italian and Spanish glossaries carry
// the translated meanings under src/lib/i18n/glossary/.
const BODIES = {
  Sun: { name: "Sun", meaning: "the vital core — your identity, vitality, ego, and conscious purpose. It governs your sense of self and the life force that drives you to express, create, and shine." },
  Moon: { name: "Moon", meaning: "the emotional self — your feelings, instincts, needs, and memory. It governs how you nurture and seek comfort, and the rhythms of your inner tides." },
  Mercury: { name: "Mercury", meaning: "the mind and messenger — thought, communication, learning, and the exchange of ideas. It governs how you think, speak, write, and make sense of the world." },
  Venus: { name: "Venus", meaning: "the principle of love and value — beauty, affection, attraction, money, and what you cherish. It governs how you relate, what you find beautiful, and how you give and receive love." },
  Mars: { name: "Mars", meaning: "the drive and will — desire, action, courage, anger, and energy. It governs how you pursue what you want, fight for it, and assert yourself in the world." },
  Jupiter: { name: "Jupiter", meaning: "growth and meaning — faith, optimism, abundance, wisdom, and expansion. It governs your beliefs, your luck, and where you reach for more of life." },
  Saturn: { name: "Saturn", meaning: "structure and responsibility — discipline, time, limits, commitment, and authority. It governs your duties, your fears, and what you build to last." },
  Uranus: { name: "Uranus", meaning: "change and freedom — rebellion, originality, awakening, and sudden disruption. It governs where you break the old rules, seek the new, and wake up all at once." },
  Neptune: { name: "Neptune", meaning: "the oceanic — dreams, illusion, mysticism, and the dissolving of boundaries. It governs your imagination, your longing for the unseen, and the porous sensitivity that feels everything." },
  Pluto: { name: "Pluto", meaning: "the underworld transformer — death and rebirth, deep power, and the soul stripped to its core. It governs your buried truths, your hunger for control, and the transformations that remake you." },
  NorthNode: { name: "North Node", meaning: "the soul's forward path — your karmic direction and the growth you came here to embrace. It points toward the future you're meant to grow into, even when it's uncomfortable." },
  SouthNode: { name: "South Node", meaning: "the soul's past — familiar patterns, innate gifts, and what you mastered before this life. It marks what's comfortable but no longer grows you, and what you're here to release." },
  Vertex: { name: "Vertex", meaning: "the gate of fate — destined encounters and electric meetings that arrive unbidden. It marks where destiny walks in, often through other people." },
  Chiron: { name: "Chiron", meaning: "the wounded healer — your core wound and the medicine born of having walked through it. It governs where you hurt and how that hurt, once tended, becomes your gift to others." },
  Pallas: { name: "Pallas", meaning: "wisdom and strategy — pattern recognition, creative intelligence, and counsel. It governs how you see the bigger picture, solve problems, and offer guidance." },
  Juno: { name: "Juno", meaning: "commitment and fidelity — soul-contracts, marriage, and devoted partnership. It governs the bonds you pledge and the faithfulness you honor, in love and in work." },
  Eros: { name: "Eros", meaning: "primal desire — passion, the creative life force, and soul-desire. It governs what pierces and moves you, body and soul, and the hunger that makes life feel alive." },
  Amor: { name: "Amor", meaning: "the heart's true longing — love that sees the soul rather than the surface. It governs what you love at the deepest level, beneath all conditioning and expectation." },
  Destiny: { name: "Destiny", meaning: "the larger purpose — the shared fate and meaning your soul is woven into. It marks the work you came to serve and the thread your life is meant to follow." },
  Atlas: { name: "Atlas", meaning: "endurance and burden — the one who holds up the world. It governs the weight you carry, your stamina, and the question of what is truly yours to bear." },
  Industria: { name: "Industria", meaning: "devotion to work — craftsmanship, diligence, and the dignity of labor. It governs your dedication to your craft and the meaning you find in sustained effort." },
  Fortuna: { name: "Fortuna", meaning: "fortune and abundance — luck, the lot of plenty, and where grace tends to find you. It governs your relationship with ease, receiving, and the flow of good things." },
  Valentine: { name: "Valentine", meaning: "love and devotion — the heart given and received, romance, and heartfelt commitment. It governs your capacity to love wholly, to be loved in return, and to honor the bonds of the heart." },
  Ascendant: { name: "Ascendant", meaning: "the rising sign and the face you wear — your persona, your body, your first impression, and the way you meet the world. It governs how you begin things and how others first see you." },
  Midheaven: { name: "Midheaven", meaning: "the highest point of the chart — your calling, your public standing, your reputation, and the direction you're meant to grow in the world. It governs your vocation and your visibility." },
  Descendant: { name: "Descendant", meaning: "the western horizon — the place of the other, of partnership, encounter, and joining. It governs your bonds, your commitments, and what you seek or attract in another." },
  ImumCoeli: { name: "Imum Coeli", meaning: "the midnight point — your foundation, your home, your family roots, and the private self beneath everything you show the world. It governs where you come from and what holds you up." },
};

const GROUPS = [
  {
    title: "The Luminaries & Planets",
    keys: ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"],
  },
  {
    title: "The Four Angles",
    keys: ["Ascendant", "Midheaven", "Descendant", "ImumCoeli"],
  },
  {
    title: "The Nodes & Fated Points",
    keys: ["NorthNode", "SouthNode", "Vertex"],
  },
  {
    title: "The Asteroids of Soul, Wound & Fate",
    keys: ["Chiron", "Pallas", "Juno", "Eros", "Amor", "Destiny", "Atlas", "Industria", "Fortuna", "Valentine"],
  },
];

const GLOSSARIES = { it: FULL_MOON_GLOSSARY_IT, es: FULL_MOON_GLOSSARY_ES };

function GlossaryEntry({ name, meaning }) {
  return localize(
    <div className="flex flex-col gap-0.5">
      <span className="font-semibold text-[13px]" style={{ fontFamily: SERIF, color: INK }}>
        {name}
      </span>
      <span className="text-[12px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
        {meaning}
      </span>
    </div>
  );
}

export default function FullMoonGlossary() {
  const { lang } = useLanguage();
  const G = GLOSSARIES[lang] || null;

  // English keeps its own wording; the other languages read the translated
  // glossary, falling back to English for anything not yet carried over.
  const bodyNameFor = (key) => (G ? bodyName(key, lang) : BODIES[key].name);
  const meaningFor = (key) => G?.meanings?.[key] || BODIES[key].meaning;

  return localize(
    <div
      className="p-5 rounded-2xl"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 4px 24px rgba(120,130,145,0.08)",
        border: `1px solid ${PARCHMENT_SHADOW}`,
      }}
    >
      <h4 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
        {G?.header?.title || "Celestial Identity"}
      </h4>
      <p className="text-[11px] italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
        {G?.header?.subtitle || "The meaning of every planet, point, and asteroid the full Moon may touch in your chart"}
      </p>

      <div className="space-y-5">
        {GROUPS.map((group) => {
          const entries = group.keys
            .filter((k) => BODIES[k])
            .map((k) => ({ key: k, name: bodyNameFor(k), meaning: meaningFor(k) }));
          if (entries.length === 0) return null;
          return localize(
            <div key={group.title}>
              <p
                className="text-[11px] font-semibold uppercase tracking-wide mb-2 pb-1 border-b"
                style={{ fontFamily: SERIF, color: GOLD, borderColor: PARCHMENT_SHADOW }}
              >
                {G?.titles?.[group.title] || group.title}
              </p>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {entries.map((e) => (
                  <GlossaryEntry key={e.key} name={e.name} meaning={e.meaning} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}