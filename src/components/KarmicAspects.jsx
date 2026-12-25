import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { interpretKarmicAspects, bodyLabel } from "@/lib/karmicAspects";
import { salientAspects } from "@/lib/salientAspects";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";
const MUTE = "#7a6b8b";
const PARCHMENT_SHADOW = "#d3c8e0";
const GOLD = "#c5a059";

// A full synastry yields some three hundred contacts; the reading is made of the
// strongest of them, and the rest open on request.
const READING_LIMIT = 24;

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

export default function KarmicAspects({ aspects, youName = "You", themName = "Them", lang }) {
  const [showAll, setShowAll] = useState(false);
  const total = Array.isArray(aspects) ? aspects.length : 0;
  const chosen = showAll ? aspects : salientAspects(aspects, READING_LIMIT);
  const interpreted = interpretKarmicAspects(chosen, Infinity, lang);
  if (interpreted.length === 0) return null;

  return localize(
    <div className="mt-5">
      <div className="text-center mb-3">
        <h4 className="text-sm font-semibold" style={{ fontFamily: SERIF, color: INK }}>
          {lang === "it" ? "La Lettura Druidica degli Aspetti Karmici" : lang === "es" ? "La Lectura Druídica de los Aspectos Kármicos" : "The Druid's Reading of the Karmic Aspects"}
        </h4>
        <p className="text-xs italic mt-0.5" style={{ fontFamily: SERIF, color: MUTE }}>
          {lang === "it" ? "Come le due anime si incontrano sulla ruota — il tuo pianeta al suo" : lang === "es" ? "Cómo se encuentran las dos almas en la rueda — tu planeta al suyo" : "How the two souls meet across the wheel — your planet to theirs"}
        </p>
      </div>

      <div className="space-y-2.5">
        {interpreted.map((it, i) => {
          const tone = ASPECT_TONE[it.type] || INK;
          return localize(
            <div
              key={i}
              className="rounded-xl px-4 py-3"
              style={{
                background: it.priority ? "rgba(197,160,89,0.07)" : "rgba(90,42,107,0.04)",
                border: `1px solid ${it.priority ? "rgba(197,160,89,0.4)" : PARCHMENT_SHADOW}`,
              }}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span
                  className="text-sm font-semibold flex items-center gap-1.5"
                  style={{ fontFamily: SERIF, color: tone }}
                >
                  <span className="text-base leading-none">{ASPECT_GLYPH[it.type] || "•"}</span>
                  {it.label}
                  {it.priority && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full" style={{ background: "rgba(197,160,89,0.18)", color: "#8a6a2a", border: "1px solid rgba(197,160,89,0.4)" }}>
                      {lang === "it" ? "karmico" : lang === "es" ? "kármico" : "karmic"}
                    </span>
                  )}
                </span>
                <span className="text-[10px]" style={{ fontFamily: SERIF, color: MUTE }}>
                  {lang === "it" || lang === "es" ? "orbe" : "orb"} {it.orb}°
                </span>
              </div>
              <p className="text-[10px] italic mb-1.5" style={{ fontFamily: SERIF, color: MUTE }}>
                ({youName}'s {bodyLabel(it.planetA, lang)} → {themName}'s {bodyLabel(it.planetB, lang)})
              </p>
              <p className="text-xs leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
                {it.text}
              </p>
            </div>
          );
        })}
      </div>

      {total > READING_LIMIT && (
        <div className="text-center mt-3">
          <button
            type="button"
            onClick={() => setShowAll((v) => !v)}
            className="text-xs px-4 py-1.5 rounded-full transition"
            style={{ fontFamily: SERIF, color: INK, background: "rgba(197,160,89,0.1)", border: `1px solid ${GOLD}` }}
          >
            {showAll
              ? (lang === "it" ? "Mostra solo i contatti più forti" : lang === "es" ? "Mostrar solo los contactos más fuertes" : "Show only the strongest contacts")
              : (lang === "it" ? `Mostra tutti i ${total} contatti` : lang === "es" ? `Ver los ${total} contactos` : `Show all ${total} contacts`)}
          </button>
        </div>
      )}
    </div>
  );
}