import React, { useEffect, useState } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { planetName } from "@/lib/soulI18n";
import {
  explainDraconicAspect,
  ASPECT_TYPE_MEANINGS,
  draconicBooksReady,
  loadDraconicBooks,
} from "@/lib/draconicAspectMeanings";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2a2236";
const MUTE = "#6a5e7a";
const SILVER_DEEP = "#9a93b0";
const SEAL = "#5a4a7a";
const SHIMMER_BG = "linear-gradient(110deg, #e8e6f0 0%, #f4f2fa 20%, #ffffff 40%, #cfc8e0 50%, #ffffff 60%, #f4f2fa 80%, #e8e6f0 100%)";

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇", NorthNode: "☊",
  Vertex: "Vx",
  Pallas: "⚶", Juno: "⚵", Amor: "♥", Destinn: "✦", Valentine: "❤", Karma: "♾", Aura: "✺",
  Ascendant: "AC", Descendant: "DC", Midheaven: "MC", IC: "IC"
};

const ASPECT_COLOR = {
  conjunction: "#7a5a9a",
  opposition: "#9a4a4a",
  trine: "#4a7a5a",
  square: "#9a7a3a",
  sextile: "#5a6a9a"
};

const ASPECT_LABEL_IT = {
  conjunction: "Congiunzione",
  opposition: "Opposizione",
  trine: "Trigono",
  square: "Quadrato",
  sextile: "Sestile",
};

const ASPECT_LABEL_ES = {
  conjunction: "Conjunción",
  opposition: "Oposición",
  trine: "Trígono",
  square: "Cuadrado",
  sextile: "Sextil",
};

export default function SoulAspects({ aspects, title, subtitle }) {
  const { lang } = useLanguage();
  // The pair books arrive after the first paint; this repaints the readings the
  // moment they do. A translated reading comes with its own language pack, so
  // only an English chart needs the books.
  const [booksReady, setBooksReady] = useState(draconicBooksReady());
  useEffect(() => {
    if (booksReady || lang !== "en") return;
    loadDraconicBooks().then(() => setBooksReady(true));
  }, [booksReady, lang]);

  if (!aspects || aspects.length === 0) return null;

  const PLANET_ORDER = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Vertex', 'Pallas', 'Juno', 'Amor', 'Destinn', 'Valentine', 'Karma', 'Aura', 'Ascendant', 'Midheaven', 'Descendant', 'IC'];
  const orderOf = (n) => { const i = PLANET_ORDER.indexOf(n); return i === -1 ? 99 : i; };
  const ordered = [...aspects].sort((a, b) => {
    const d = orderOf(a.planetA) - orderOf(b.planetA);
    if (d !== 0) return d;
    return orderOf(a.planetB) - orderOf(b.planetB);
  });

  return localize(
    <div
      className="mt-6 p-5 sm:p-6 rounded-2xl animate-soul-shimmer"
      style={{
        background: SHIMMER_BG,
        backgroundSize: "200% 100%",
        boxShadow: "0 4px 24px rgba(70,60,100,0.12), inset 0 1px 0 rgba(255,255,255,0.55)"
      }}
    >
      <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK, textShadow: "0 1px 1px rgba(255,255,255,0.6)" }}>
        {title}
      </h3>
      <p className="text-xs italic mb-4 text-center max-w-xl mx-auto" style={{ fontFamily: SERIF, color: MUTE }}>
        {subtitle}
      </p>

      <div className="space-y-3">
        {ordered.map((a, i) => {
          const meta = ASPECT_TYPE_MEANINGS[a.aspect] || { label: a.aspect, glyph: "" };
          const aspectLabel = lang === "it" ? (ASPECT_LABEL_IT[a.aspect] || meta.label) : lang === "es" ? (ASPECT_LABEL_ES[a.aspect] || meta.label) : meta.label;
          const reading = explainDraconicAspect({ planetA: a.planetA, planetB: a.planetB, aspect: a.aspect, lang });
          const color = ASPECT_COLOR[a.aspect] || SEAL;
          return localize(
            <div
              key={i}
              className="p-4 rounded-xl"
              style={{ background: "rgba(255,255,255,0.55)", border: `1px solid ${SILVER_DEEP}40` }}
            >
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-lg" style={{ color: INK }}>{PLANET_GLYPH[a.planetA] || ""}</span>
                <span className="text-xs font-medium" style={{ fontFamily: SERIF, color: INK }}>{planetName(a.planetA, lang)}</span>
                <span className="text-lg px-1" style={{ color }}>{meta.glyph}</span>
                <span className="text-lg" style={{ color: SEAL }}>{PLANET_GLYPH[a.planetB] || ""}</span>
                <span className="text-xs font-medium" style={{ fontFamily: SERIF, color: INK }}>{planetName(a.planetB, lang)}</span>
                <span className="text-[10px] italic ml-auto" style={{ fontFamily: SERIF, color: MUTE }}>
                  {aspectLabel} · {lang === "it" ? "orbe" : lang === "es" ? "orbe" : "orb"} {a.orb}°
                </span>
              </div>
              <p className="text-[12.5px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
                {reading}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}