import React from "react";
import localize from "@/lib/i18n/localize";
import { Star } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { signName, bodyName, aspectName } from "@/lib/astroLabels";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

// The panel's own words. Everything inside it — signs, planets, aspects —
// is named through the shared astrological labels.
const TEXT = {
  en: {
    foundations: "The Chart Foundations",
    aspects: "Celestial Aspects",
    houses: (who, whose) => `${who} → ${whose}'s houses`,
    house: (n) => `${n}${ordinal(n)}`,
  },
  it: {
    foundations: "I Fondamenti del Tema",
    aspects: "Aspetti Celesti",
    houses: (who, whose) => `${who} → case di ${whose}`,
    house: (n) => `${n}ª casa`,
  },
  es: {
    foundations: "Los Fundamentos de la Carta",
    aspects: "Aspectos Celestes",
    houses: (who, whose) => `${who} → casas de ${whose}`,
    house: (n) => `casa ${n}`,
  },
};

export default function AstroChartSummary({ chartData }) {
  const { lang } = useLanguage();
  const T = TEXT[lang] || TEXT.en;
  if (!chartData) return null;

  const { you, them, aspects, overlaysYouToThem, overlaysThemToYou } = chartData;
  const PLANET_ORDER = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
  const planetRank = (name) => {
    const idx = PLANET_ORDER.indexOf(name);
    return idx === -1 ? PLANET_ORDER.length : idx;
  };
  const topAspects = [...aspects].sort((a, b) => {
    const rankA = Math.min(planetRank(a.planetA), planetRank(b.planetA));
    const rankB = Math.min(planetRank(b.planetA), planetRank(b.planetB));
    if (rankA !== rankB) return rankA - rankB;
    return a.orb - b.orb;
  }).slice(0, 6);

  return localize(
    <div
      className="mt-4 rounded-2xl p-4 sm:p-6"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 2px 12px rgba(80,60,30,0.1), inset 0 0 40px rgba(180,150,100,0.08)",
      }}
    >
      <div className="flex items-center justify-center gap-2 mb-4">
        <Star className="w-4 h-4" style={{ color: GOLD }} />
        <h3
          className="text-xs font-semibold uppercase"
          style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.12em" }}
        >
          {T.foundations}
        </h3>
        <Star className="w-4 h-4" style={{ color: GOLD }} />
      </div>

      {/* Two-column chart summary */}
      <div className="grid sm:grid-cols-2 gap-4 mb-4 pb-4 border-b" style={{ borderColor: `${GOLD}40` }}>
        <div className="text-center">
          <p className="text-[11px] mb-0.5" style={{ fontFamily: SERIF, color: MUTE }}>
            {you.name}
          </p>
          <p className="text-base font-semibold" style={{ fontFamily: SERIF, color: INK }}>
            ☉ {signName(you.sunSign, lang)} · ↑ {signName(you.risingSign, lang)}
          </p>
        </div>
        <div className="text-center">
          <p className="text-[11px] mb-0.5" style={{ fontFamily: SERIF, color: MUTE }}>
            {them.name}
          </p>
          <p className="text-base font-semibold" style={{ fontFamily: SERIF, color: INK }}>
            ☉ {signName(them.sunSign, lang)} · ↑ {signName(them.risingSign, lang)}
          </p>
        </div>
      </div>

      {/* Aspects */}
      {topAspects.length > 0 && (
        <div className="mb-3">
          <p className="text-[11px] font-semibold mb-1.5 uppercase" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
            {T.aspects}
          </p>
          <p className="text-[14px] sm:text-[13px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
            {topAspects.map((a, i) => (
              <span key={i}>
                {i > 0 && " · "}
                {bodyName(a.planetA, lang)} {aspectName(a.aspect, lang)} {bodyName(a.planetB, lang)}
              </span>
            ))}
          </p>
        </div>
      )}

      {/* House overlays */}
      <div className="grid sm:grid-cols-2 gap-3">
        <div>
          <p className="text-[11px] font-semibold mb-1 uppercase" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
            {T.houses(you.name, them.name)}
          </p>
          <p className="text-[13px] sm:text-[12px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
            {overlaysYouToThem.map((o, i) => (
              <span key={i}>
                {i > 0 && " · "}
                {bodyName(o.planet, lang)} → {T.house(o.house)}
              </span>
            ))}
          </p>
        </div>
        <div>
          <p className="text-[11px] font-semibold mb-1 uppercase" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
            {T.houses(them.name, you.name)}
          </p>
          <p className="text-[13px] sm:text-[12px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
            {overlaysThemToYou.map((o, i) => (
              <span key={i}>
                {i > 0 && " · "}
                {bodyName(o.planet, lang)} → {T.house(o.house)}
              </span>
            ))}
          </p>
        </div>
      </div>
    </div>
  );
}