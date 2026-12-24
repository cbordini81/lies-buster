import React from "react";
import localize from "@/lib/i18n/localize";
import { interpretCompositeAspects } from "@/lib/compositeAspects";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";
const MUTE = "#7a6b8b";
const PARCHMENT_SHADOW = "#d3c8e0";

const ASPECT_TONE = {
  conjunction: "#7a3a8b",
  opposition: "#b06820",
  trine: "#3a7a4b",
  square: "#a04040",
  sextile: "#4a6a8b",
};

const ASPECT_GLYPH = {
  conjunction: "⚭",
  opposition: "☍",
  trine: "△",
  square: "◻",
  sextile: "✶",
};

export default function CompositeAspects({ aspects, lang }) {
  const interpreted = interpretCompositeAspects(aspects, Infinity, lang);
  if (interpreted.length === 0) return null;

  return localize(
    <div className="mt-5">
      <div className="text-center mb-3">
        <h4 className="text-sm font-semibold" style={{ fontFamily: SERIF, color: INK }}>
          {lang === "it" ? "La Lettura Druidica degli Aspetti" : lang === "es" ? "La Lectura Druídica de los Aspectos" : "The Druid's Reading of the Aspects"}
        </h4>
        <p className="text-xs italic mt-0.5" style={{ fontFamily: SERIF, color: MUTE }}>
          {lang === "it" ? "Come i pianeti danno forma al legame stesso" : lang === "es" ? "Cómo los planetas dan forma al vínculo mismo" : "How the planets shape the partnership itself"}
        </p>
      </div>

      <div className="space-y-2.5">
        {interpreted.map((it, i) => {
          const tone = ASPECT_TONE[it.type] || INK;
          return localize(
            <div
              key={i}
              className="rounded-xl px-4 py-3"
              style={{ background: "rgba(90,42,107,0.04)", border: `1px solid ${PARCHMENT_SHADOW}` }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className="text-sm font-semibold flex items-center gap-1.5"
                  style={{ fontFamily: SERIF, color: tone }}
                >
                  <span className="text-base leading-none">{ASPECT_GLYPH[it.type] || "•"}</span>
                  {it.label}
                </span>
                <span className="text-[10px]" style={{ fontFamily: SERIF, color: MUTE }}>
                  {lang === "it" || lang === "es" ? "orbe" : "orb"} {it.orb}°
                </span>
              </div>
              <p className="text-xs leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
                {it.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}