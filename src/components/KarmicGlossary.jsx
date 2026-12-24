import React from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { planetEssence, bodyLabel } from "@/lib/karmicAspects";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";
const MUTE = "#7a6b8b";
const GOLD = "#c5a059";
const PARCHMENT = "#f0eaf5";
const PARCHMENT_SHADOW = "#d3c8e0";

// The panel's own words, so a member reading in Italian or Spanish is never
// handed an English heading over translated meanings.
const TITLES = {
  en: {
    heading: "Celestial Identity",
    subtitle: "The meaning of every planet, point, angle and asteroid woven into your reading",
  },
  it: {
    heading: "Identità Celeste",
    subtitle: "Il significato di ogni pianeta, punto, angolo e asteroide intrecciato nella tua lettura",
  },
  es: {
    heading: "Identidad Celeste",
    subtitle: "El significado de cada planeta, punto, ángulo y asteroide tejido en tu lectura",
  },
};

// Group the bodies so the glossary reads as a small bestiary, not a flat list.
const GROUPS = [
  {
    title: {
      en: "The Luminaries & Planets",
      it: "I Luminari e i Pianeti",
      es: "Los Luminarios y los Planetas",
    },
    keys: ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"],
  },
  {
    title: {
      en: "The Nodes & Fated Points",
      it: "I Nodi e i Punti del Fato",
      es: "Los Nodos y los Puntos del Destino",
    },
    keys: ["NorthNode", "SouthNode", "Vertex", "PartOfFortune"],
  },
  {
    title: {
      en: "The Four Angles",
      it: "I Quattro Angoli",
      es: "Los Cuatro Ángulos",
    },
    keys: ["Ascendant", "Midheaven", "Descendant", "ImumCoeli"],
  },
  {
    title: {
      en: "The Asteroids of Karma, Love & Soul",
      it: "Gli Asteroidi del Karma, dell'Amore e dell'Anima",
      es: "Los Asteroides del Karma, del Amor y del Alma",
    },
    keys: [
      "Ceres", "Pallas", "Juno", "Vesta", "Karma", "Valentino", "Destiny",
      "Amor", "Psyche", "Nessus", "Apollo", "Zeus", "Machiavelli", "Maria",
      "Mary", "Eros", "Atlantis", "Aura", "Chiron", "Lust", "Isis", "Destinn",
    ],
  },
];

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

export default function KarmicGlossary() {
  const { lang } = useLanguage();
  const copy = TITLES[lang] || TITLES.en;
  const essences = planetEssence(lang);

  return localize(
    <div
      className="mt-5 p-5 rounded-2xl"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 4px 24px rgba(60,40,80,0.08)",
        border: `1px solid ${PARCHMENT_SHADOW}`,
      }}
    >
      <h4 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
        {copy.heading}
      </h4>
      <p className="text-[11px] italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
        {copy.subtitle}
      </p>

      <div className="space-y-5">
        {GROUPS.map((group) => {
          const entries = group.keys
            .filter((k) => essences[k])
            .map((k) => ({
              name: bodyLabel(k, lang),
              meaning: essences[k],
            }));
          if (entries.length === 0) return null;
          const title = group.title[lang] || group.title.en;
          return localize(
            <div key={group.keys[0]}>
              <p
                className="text-[11px] font-semibold uppercase tracking-wide mb-2 pb-1 border-b"
                style={{ fontFamily: SERIF, color: GOLD, borderColor: PARCHMENT_SHADOW }}
              >
                {title}
              </p>
              <div className="grid sm:grid-cols-2 gap-x-6 gap-y-2.5">
                {entries.map((e) => (
                  <GlossaryEntry key={e.name} name={e.name} meaning={e.meaning} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}