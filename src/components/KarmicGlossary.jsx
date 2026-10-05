import React from "react";
import localize from "@/lib/i18n/localize";
import { PLANET_ESSENCE, DISPLAY_NAME } from "@/lib/karmicAspects";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";
const MUTE = "#7a6b8b";
const GOLD = "#c5a059";
const PARCHMENT = "#f0eaf5";
const PARCHMENT_SHADOW = "#d3c8e0";

// Group the bodies so the glossary reads as a small bestiary, not a flat list.
const GROUPS = [
  {
    title: "The Luminaries & Planets",
    keys: ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"],
  },
  {
    title: "The Nodes & Fated Points",
    keys: ["NorthNode", "SouthNode", "Vertex", "PartOfFortune"],
  },
  {
    title: "The Four Angles",
    keys: ["Ascendant", "Midheaven", "Descendant", "ImumCoeli"],
  },
  {
    title: "The Asteroids of Karma, Love & Soul",
    keys: [
      "Ceres", "Pallas", "Juno", "Vesta", "Karma", "Valentino", "Destiny",
      "Amour", "Psyche", "Nessus", "Apollo", "Zeus", "Machiavelli", "Maria",
      "Mary", "Eros", "Atlantis", "Aura", "Chiron", "Lust", "Isis", "Destinn",
      "A111111",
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
        Celestial Identity
      </h4>
      <p className="text-[11px] italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
        The meaning of every planet, point, angle and asteroid woven into your reading
      </p>

      <div className="space-y-5">
        {GROUPS.map((group) => {
          const entries = group.keys
            .filter((k) => PLANET_ESSENCE[k])
            .map((k) => ({
              name: DISPLAY_NAME[k] || k,
              meaning: PLANET_ESSENCE[k],
            }));
          if (entries.length === 0) return null;
          return localize(
            <div key={group.title}>
              <p
                className="text-[11px] font-semibold uppercase tracking-wide mb-2 pb-1 border-b"
                style={{ fontFamily: SERIF, color: GOLD, borderColor: PARCHMENT_SHADOW }}
              >
                {group.title}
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