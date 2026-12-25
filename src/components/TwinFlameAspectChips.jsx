import React from "react";
import { bodyLabel, ASPECT_WORDS } from "@/lib/karmicAspects";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";

const READABLE = ["conjunction", "opposition", "trine", "square", "sextile"];

const COLORS = {
  trine: { bg: "rgba(90,180,120,0.15)", bd: "rgba(90,180,120,0.3)" },
  square: { bg: "rgba(200,80,80,0.15)", bd: "rgba(200,80,80,0.3)" },
  opposition: { bg: "rgba(200,140,80,0.15)", bd: "rgba(200,140,80,0.3)" },
  conjunction: { bg: "rgba(150,100,200,0.15)", bd: "rgba(150,100,200,0.3)" },
  sextile: { bg: "rgba(74,106,139,0.15)", bd: "rgba(74,106,139,0.3)" },
};

// The pills that sit above the written readings. The names come from the same
// books the readings are written from, so nobody ever meets "PartOfFortune" or
// an English aspect word in the middle of an Italian page.
export default function TwinFlameAspectChips({ aspects, lang, limit = 20 }) {
  if (!Array.isArray(aspects) || aspects.length === 0) return null;
  const words = ASPECT_WORDS[lang] || {};
  const chips = aspects.filter((a) => READABLE.includes(a.aspect)).slice(0, limit);
  if (chips.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {chips.map((a, i) => {
        const c = COLORS[a.aspect];
        return (
          <span
            key={i}
            className="text-xs px-2.5 py-1 rounded-full"
            style={{ fontFamily: SERIF, background: c.bg, color: INK, border: `1px solid ${c.bd}` }}
          >
            {bodyLabel(a.planetA, lang)} {words[a.aspect] || a.aspect} {bodyLabel(a.planetB, lang)}
          </span>
        );
      })}
    </div>
  );
}