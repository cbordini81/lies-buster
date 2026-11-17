import React from "react";
import localize from "@/lib/i18n/localize";
import { Star, Sparkles } from "lucide-react";
import { ASPECT_TYPE_MEANINGS, explainNatalAspect } from "@/lib/natalAspectMeanings";
import { planetHouseMeaning } from "@/lib/planetHouseMeanings";
import { risingSignMeaning } from "@/lib/risingSignMeanings";
import { signName, bodyName, aspectName } from "@/lib/astroLabels";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#eef0f3";
const PARCHMENT_SHADOW = "#c4c9d1";

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

const ZODIAC = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

// The panel's own words. Signs, planets and aspects are named through the
// shared astrological labels.
const TEXT = {
  en: {
    foundations: "The Chart Foundations",
    disclaimer: "Read these as symbolic possibilities within the whole chart, not established facts about your history or future. Vertex and asteroid meanings have less interpretive agreement; opposite angles describe the same axis.",
    rising: (s) => `Your Rising Sign: ${s}`,
    ascendantBlurb: "The Ascendant is the lens through which you meet the world — the filter on your entire chart, the first impression you give, and your approach to every new situation.",
    planets: "The Planets",
    housesTitle: "The Twelve Houses",
    planetsInHouses: "Planets in the Houses",
    innerAspects: "Inner Aspects",
    angleAspects: "Aspects to the Angles",
    conIn: "in",
    house: (n) => `${n}${ordinal(n)} House`,
    houseShort: (n) => `${n}${ordinal(n)}`,
    orb: "orb",
  },
  it: {
    foundations: "I Fondamenti del Tema",
    disclaimer: "Leggi questi significati come possibilità simboliche dentro il tema intero, non come fatti accertati sulla tua storia o sul tuo futuro. Vertice e asteroidi hanno un accordo interpretativo minore; gli angoli opposti descrivono lo stesso asse.",
    rising: (s) => `Il tuo Segno Ascendente: ${s}`,
    ascendantBlurb: "L'Ascendente è la lente attraverso cui incontri il mondo — il filtro su tutto il tuo tema, la prima impressione che dai e il tuo approccio a ogni situazione nuova.",
    planets: "I Pianeti",
    housesTitle: "Le Dodici Case",
    planetsInHouses: "Pianeti nelle Case",
    innerAspects: "Aspetti Interni",
    angleAspects: "Aspetti agli Angoli",
    conIn: "in",
    house: (n) => `Casa ${n}`,
    houseShort: (n) => `Casa ${n}`,
    orb: "orbe",
  },
  es: {
    foundations: "Los Fundamentos de la Carta",
    disclaimer: "Lee estos significados como posibilidades simbólicas dentro de la carta completa, no como hechos establecidos sobre tu historia o tu futuro. El Vértice y los asteroides tienen menos acuerdo interpretativo; los ángulos opuestos describen el mismo eje.",
    rising: (s) => `Tu Signo Ascendente: ${s}`,
    ascendantBlurb: "El Ascendente es la lente a través de la cual sales al mundo — el filtro de toda tu carta, la primera impresión que das y tu enfoque ante cada situación nueva.",
    planets: "Los Planetas",
    housesTitle: "Las Doce Casas",
    planetsInHouses: "Planetas en las Casas",
    innerAspects: "Aspectos Internos",
    angleAspects: "Aspectos a los Ángulos",
    conIn: "en",
    house: (n) => `Casa ${n}`,
    houseShort: (n) => `Casa ${n}`,
    orb: "orbe",
  },
};

export default function NatalChartSummary({ chartData }) {
  const { lang } = useLanguage();
  const T = TEXT[lang] || TEXT.en;
  if (!chartData?.you) return null;

  const { you, natalAspects, angleAspects, natalHousePlacements } = chartData;
  const planets = you.planets || {};
  const houses = you.houses || {};
  const PLANET_ORDER = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto", "NorthNode", "Vertex"];
  const planetRank = (name) => {
    const idx = PLANET_ORDER.indexOf(name);
    return idx === -1 ? PLANET_ORDER.length : idx;
  };
  const sortByPlanet = (a, b) => {
    const rankA = Math.min(planetRank(a.planetA), planetRank(a.planetB));
    const rankB = Math.min(planetRank(b.planetA), planetRank(b.planetB));
    if (rankA !== rankB) return rankA - rankB;
    return a.orb - b.orb;
  };
  const topAspects = [...(natalAspects || [])].sort(sortByPlanet);
  const topAngleAspects = [...(angleAspects || [])].sort(sortByPlanet);

  return localize(
    <div
      className="mt-4 rounded-2xl p-4 sm:p-6"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 2px 12px rgba(120,130,145,0.1), inset 0 0 40px rgba(160,170,185,0.08)",
      }}
    >
      <div className="flex items-center justify-center gap-2 mb-4">
        <Star className="w-4 h-4" style={{ color: GOLD }} />
        <h3 className="text-xs font-semibold uppercase" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.12em" }}>
          {T.foundations}
        </h3>
        <Star className="w-4 h-4" style={{ color: GOLD }} />
      </div>

      <p className="mb-4 text-xs leading-relaxed text-muted-foreground">
        {T.disclaimer}
      </p>

      {/* Sun / Rising */}
      <div className="text-center mb-4 pb-4 border-b" style={{ borderColor: `${GOLD}40` }}>
        <p className="text-[11px] mb-0.5" style={{ fontFamily: SERIF, color: MUTE }}>{you.name}</p>
        <p className="text-base font-semibold" style={{ fontFamily: SERIF, color: INK }}>
          ☉ {you.sunSign} · ↑ {you.risingSign}
        </p>
      </div>

      {/* Rising Sign — professional explanation */}
      {(() => {
        const risingText = risingSignMeaning(you.risingSign, lang);
        if (!risingText) return null;
        return localize(
          <div className="mb-5 rounded-xl p-4" style={{ background: "rgba(255,255,255,0.5)", border: `1px solid ${GOLD}60` }}>
            <div className="flex items-center gap-2 mb-2">
              <Star className="w-4 h-4" style={{ color: GOLD }} />
              <h4 className="text-[13px] font-semibold" style={{ fontFamily: SERIF, color: INK }}>
                {T.rising(signName(you.risingSign, lang))}
              </h4>
            </div>
            <p className="text-[13px] sm:text-[12px] mb-2 italic leading-relaxed" style={{ fontFamily: SERIF, color: MUTE }}>
              {T.ascendantBlurb}
            </p>
            <p className="text-[13.5px] sm:text-[12.5px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
              {risingText}
            </p>
          </div>
        );
      })()}

      {/* Planets */}
      <div className="mb-3">
        <p className="text-[11px] font-semibold mb-1.5 uppercase" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
          {T.planets}
        </p>
        <p className="text-[14px] sm:text-[13px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
          {Object.entries(planets).map(([n, p], i) => (
            <span key={n}>
              {i > 0 && " · "}
              {bodyName(n, lang)} {T.conIn} {signName(p.sign, lang)} {p.degree}°
            </span>
          ))}
        </p>
      </div>

      {/* Houses */}
      <div className="mb-3">
        <p className="text-[11px] font-semibold mb-1.5 uppercase" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
          {T.housesTitle}
        </p>
        <p className="text-[13px] sm:text-[12px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
          {Array.from({ length: 12 }, (_, i) => {
            const h = i + 1;
            const lon = houses[h];
            if (lon == null) return null;
            const sign = ZODIAC[Math.floor(lon / 30) % 12];
            const deg = Math.round((lon % 30) * 10) / 10;
            return localize(
              <span key={h}>
                {i > 0 && " · "}
                {T.houseShort(h)}: {signName(sign, lang)} {deg}°
              </span>
            );
          })}
        </p>
      </div>

      {/* Planets in the Houses — explained */}
      {Array.isArray(natalHousePlacements) && natalHousePlacements.length > 0 && (
        <div className="mb-4">
          <p className="text-[11px] font-semibold mb-2 uppercase flex items-center gap-1.5" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
            <Sparkles className="w-3.5 h-3.5" /> {T.planetsInHouses}
          </p>
          <div className="space-y-2.5">
            {natalHousePlacements
              .filter((p) => planetHouseMeaning(p.planet, p.house, lang))
              .sort((a, b) => {
                const ra = PLANET_ORDER.indexOf(a.planet);
                const rb = PLANET_ORDER.indexOf(b.planet);
                return (ra === -1 ? 99 : ra) - (rb === -1 ? 99 : rb);
              })
              .map((p, i) => {
                const meaning = planetHouseMeaning(p.planet, p.house, lang);
                return localize(
                  <div
                    key={i}
                    className="rounded-lg p-3"
                    style={{ background: "rgba(255,255,255,0.4)", border: `1px solid ${GOLD}40` }}
                  >
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[14px] mb-1" style={{ fontFamily: SERIF, color: INK }}>
                      <span className="font-semibold">{bodyName(p.planet, lang)}</span>
                      <span style={{ color: MUTE }}>{T.conIn} {signName(p.sign, lang)} {p.degree}°</span>
                      <span style={{ color: MUTE }}>·</span>
                      <span className="font-semibold">{T.house(p.house)}</span>
                    </div>
                    <p className="text-[13.5px] sm:text-[12.5px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
                      {meaning}
                    </p>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Natal aspects — explained */}
      {topAspects.length > 0 && (
        <div>
          <p className="text-[11px] font-semibold mb-2 uppercase flex items-center gap-1.5" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
            <Sparkles className="w-3.5 h-3.5" /> {T.innerAspects}
          </p>
          <div className="space-y-2.5">
            {topAspects.map((a, i) => {
              const type = ASPECT_TYPE_MEANINGS[a.aspect];
              return localize(
                <div
                  key={i}
                  className="rounded-lg p-3"
                  style={{ background: "rgba(255,255,255,0.4)", border: `1px solid ${GOLD}40` }}
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[14px] mb-1" style={{ fontFamily: SERIF, color: INK }}>
                    <span className="font-semibold">{bodyName(a.planetA, lang)}</span>
                    <span style={{ color: MUTE }}>
                      {type ? `${type.glyph} ${aspectName(a.aspect, lang)}` : a.aspect}
                    </span>
                    <span className="font-semibold">{bodyName(a.planetB, lang)}</span>
                    <span className="text-[11px] italic" style={{ color: MUTE }}>({T.orb} {a.orb}°)</span>
                  </div>
                  <p className="text-[13.5px] sm:text-[12.5px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
                    {explainNatalAspect(a, lang)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Aspects to the four angles — explained */}
      {topAngleAspects.length > 0 && (
        <div className="mt-4">
          <p className="text-[11px] font-semibold mb-2 uppercase flex items-center gap-1.5" style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.08em" }}>
            <Sparkles className="w-3.5 h-3.5" /> {T.angleAspects}
          </p>
          <div className="space-y-2.5">
            {topAngleAspects.map((a, i) => {
              const type = ASPECT_TYPE_MEANINGS[a.aspect];
              return localize(
                <div
                  key={i}
                  className="rounded-lg p-3"
                  style={{ background: "rgba(255,255,255,0.4)", border: `1px solid ${GOLD}40` }}
                >
                  <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[14px] mb-1" style={{ fontFamily: SERIF, color: INK }}>
                    <span className="font-semibold">{bodyName(a.planetA, lang)}</span>
                    <span style={{ color: MUTE }}>
                      {type ? `${type.glyph} ${aspectName(a.aspect, lang)}` : a.aspect}
                    </span>
                    <span className="font-semibold">{bodyName(a.planetB, lang)}</span>
                    <span className="text-[11px] italic" style={{ color: MUTE }}>({T.orb} {a.orb}°)</span>
                  </div>
                  <p className="text-[13.5px] sm:text-[12.5px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
                    {explainNatalAspect(a, lang)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}