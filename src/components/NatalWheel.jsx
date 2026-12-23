import React from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// A single chart wheel — the seeker's own planets, houses, and the
// internal aspects between them. The Ascendant anchors the 9 o'clock start,
// with houses proceeding anti-clockwise, matching the Full Moon wheel.
// `variant` switches the visual treatment: "natal" (warm parchment) or
// "draconic" (deep violet, stronger glyphs) for the soul-layer chart.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Neptune: "♆", Pluto: "♇", NorthNode: "☊", SouthNode: "☋", Vertex: "Vx", Lilith: "⚸",
  Pallas: "⚴", Juno: "⚵", Eros: "♥", Industria: "⚙", Aura: "✺",
};

const ASPECT_COLOR = {
  natal: {
    conjunction: "#8a4a35",
    opposition: "#a04040",
    trine: "#3a7a4b",
    square: "#a86a2a",
    sextile: "#4a6a8b",
  },
  draconic: {
    conjunction: "#5a4a7a",
    opposition: "#7a3a5a",
    trine: "#3a5a6a",
    square: "#7a5a3a",
    sextile: "#4a4a7a",
  },
};

const THEMES = {
  natal: {
    ink: "#2b211a",
    mute: "#6b5a45",
    gold: "#c5a059",
    ring: "#a8acb4",
    asc: "#8a4a35",
    bgFill: "rgba(238,240,243,0.65)",
    innerRing: "#b8bcc4",
    planetFill: "rgba(245,247,250,0.96)",
    planetStroke: 0.7,
    planetR: 11,
    planetFont: 13,
    planetWeight: "400",
    zodiacFont: 13,
    zodiacFill: "#6b5a45",
    aspectWidth: 1,
    aspectOpacity: 0.45,
    nodeFont: 14,
    vertexFont: 9,
    outerStroke: 1,
  },
  draconic: {
    ink: "#3a2e4a",
    mute: "#6a5e7a",
    gold: "#b8b3cc",
    ring: "#9a93b0",
    asc: "#5a4a7a",
    bgFill: "rgba(238,232,248,0.78)",
    innerRing: "#b0a8c8",
    planetFill: "rgba(252,250,255,0.98)",
    planetStroke: 1.1,
    planetR: 13,
    planetFont: 16,
    planetWeight: "800",
    zodiacFont: 15,
    zodiacFill: "#5a4a7a",
    aspectWidth: 1.4,
    aspectOpacity: 0.6,
    nodeFont: 16,
    vertexFont: 10,
    outerStroke: 1.6,
  },
};

const ASPECT_IT = {
  conjunction: "congiunzione",
  opposition: "opposizione",
  trine: "trigono",
  square: "quadrato",
  sextile: "sestile",
};

const rev = (x) => ((x % 360) + 360) % 360;

// 0° at the 9 o'clock position (the Ascendant); the wheel runs anti-clockwise.
function pos(r, lon) {
  const a = (lon * Math.PI) / 180;
  return { x: -r * Math.cos(a), y: r * Math.sin(a) };
}

export default function NatalWheel({ natal, aspects, planetsLabel, variant = "natal" }) {
  const { lang } = useLanguage();
  if (!natal) return null;
  const label = planetsLabel || (lang === "it" ? "Pianeti Natali" : lang === "es" ? "Planetas natales" : "Natal planets");

  const t = THEMES[variant] || THEMES.natal;
  const aspectColor = ASPECT_COLOR[variant] || ASPECT_COLOR.natal;

  const size = 500;
  const cx = size / 2;
  const cy = size / 2;
  const R = 200;        // zodiac ring
  const planetR = 150;  // planets — single ring inside the wheel
  const innerR = 44;

  const points = natal.planets || {};
  const angles = natal.angles || {};
  const houses = natal.houses || {};
  const aspectList = aspects || [];
  // Angles are part of the aspect geometry — merge them in for line endpoints.
  const allPoints = { ...points, ...angles };

  const asc = natal.ascendantLongitude != null ? natal.ascendantLongitude : houses[1];
  const off = (lon) => rev(lon - asc);

  return localize(
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full" style={{ maxWidth: 460 }}>
        <g transform={`translate(${cx} ${cy})`}>
          {/* Backdrop rings */}
          <circle r={R} fill={t.bgFill} stroke={t.ring} strokeWidth={t.outerStroke} />
          {variant === "draconic" && (
            <circle r={R - 4} fill="none" stroke={t.ring} strokeWidth="0.6" opacity="0.7" />
          )}
          <circle r={planetR} fill="none" stroke={t.innerRing} strokeWidth="0.5" />
          <circle r={innerR} fill="none" stroke={t.innerRing} strokeWidth="0.5" />

          {/* House cusps */}
          {Array.from({ length: 12 }, (_, i) => {
            const h = i + 1;
            const lon = houses[h];
            if (lon == null) return null;
            const elon = off(lon);
            const p1 = pos(innerR, elon);
            const p2 = pos(R, elon);
            const isAngle = h === 1 || h === 4 || h === 7 || h === 10;
            const numP = pos(innerR + 11, elon);
            return localize(
              <g key={`h${h}`}>
                <line
                  x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                  stroke={isAngle ? t.gold : t.ring}
                  strokeWidth={isAngle ? 1.1 : 0.5}
                  opacity={isAngle ? 0.9 : 0.55}
                />
                <text
                  x={numP.x} y={numP.y}
                  textAnchor="middle" dominantBaseline="central"
                  fontSize="9" fontWeight="700"
                  fill={isAngle ? t.asc : t.mute}
                  style={{ fontFamily: SERIF }}
                >
                  {h}
                </text>
              </g>
            );
          })}

          {/* Zodiac divisions + sign glyphs */}
          {ZODIAC_GLYPHS.map((g, i) => {
            const elon = off(i * 30);
            const p1 = pos(R, elon);
            const p2 = pos(R - 16, elon);
            const mid = pos(R - 8, off(i * 30 + 15));
            return localize(
              <g key={`z${i}`}>
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={t.ring} strokeWidth="0.7" />
                <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" fontSize={t.zodiacFont} fontWeight={variant === "draconic" ? "700" : "400"} fill={t.zodiacFill} style={{ fontFamily: SERIF }}>
                  {g}
                </text>
              </g>
            );
          })}

          {/* Internal aspect lines (planets and angles) */}
          {aspectList.map((a, i) => {
            const pa = allPoints[a.planetA];
            const pb = allPoints[a.planetB];
            if (!pa || !pb) return null;
            const isAngleA = angles[a.planetA];
            const isAngleB = angles[a.planetB];
            const rA = isAngleA ? R - 18 : planetR - 6;
            const rB = isAngleB ? R - 18 : planetR - 6;
            const p1 = pos(rA, off(pa.longitude));
            const p2 = pos(rB, off(pb.longitude));
            const color = aspectColor[a.aspect] || "#999";
            return localize(
              <line
                key={`asp${i}`}
                x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                stroke={color} strokeWidth={t.aspectWidth} opacity={t.aspectOpacity}
              />
            );
          })}

          {/* Planets — single ring */}
          {Object.entries(points).map(([name, p]) => {
            const pp = pos(planetR, off(p.longitude));
            const glyph = PLANET_GLYPH[name];
            const isNode = name === 'NorthNode';
            const isVertex = name === 'Vertex';
            if (isNode) {
              return (
                <g key={`p-${name}`}>
                  <circle cx={pp.x} cy={pp.y} r={t.nodeFont + 2} fill="rgba(184,179,204,0.22)" stroke={t.gold} strokeWidth="1.6" />
                  <circle cx={pp.x} cy={pp.y} r={t.nodeFont - 3.5} fill="rgba(255,252,250,0.98)" stroke={t.gold} strokeWidth="1.1" />
                  <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize={t.nodeFont} fontWeight="800" fill="#4a3a6a" style={{ fontFamily: SERIF }}>
                    {glyph}
                  </text>
                </g>
              );
            }
            if (isVertex) {
              return (
                <g key={`p-${name}`}>
                  <circle cx={pp.x} cy={pp.y} r={t.vertexFont + 4} fill="rgba(90,74,122,0.14)" stroke={t.asc} strokeWidth="1.4" />
                  <circle cx={pp.x} cy={pp.y} r={t.vertexFont + 0.5} fill="rgba(252,250,255,0.98)" stroke={t.asc} strokeWidth="1" />
                  <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize={t.vertexFont} fontWeight="800" fill={t.asc} style={{ fontFamily: SERIF, letterSpacing: "0.2px" }}>
                    Vx
                  </text>
                </g>
              );
            }
            return glyph ? (
              <g key={`p-${name}`}>
                <circle cx={pp.x} cy={pp.y} r={t.planetR} fill={t.planetFill} stroke={t.ink} strokeWidth={t.planetStroke} />
                <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize={t.planetFont} fontWeight={t.planetWeight} fill={t.ink} style={{ fontFamily: SERIF }}>
                  {glyph}
                </text>
              </g>
            ) : (
              <circle key={`p-${name}`} cx={pp.x} cy={pp.y} r="3.2" fill={t.ink} stroke={t.planetFill} strokeWidth="0.5" />
            );
          })}

          {/* Ascendant marker — bold line at the 9 o'clock start */}
          {(() => {
            const p1 = pos(innerR, 0);
            const p2 = pos(R + 6, 0);
            const labelP = pos(R + 18, 0);
            return localize(
              <g key="ascendant">
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={t.asc} strokeWidth="2" opacity="0.95" />
                <text x={labelP.x} y={labelP.y} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="700" fill={t.asc} style={{ fontFamily: SERIF, letterSpacing: "0.5px" }}>
                  ASC
                </text>
              </g>
            );
          })()}

          {/* Midheaven, Descendant and IC labels at the other angle cusps */}
          {['Midheaven', 'Descendant', 'IC'].map((name) => {
            const ang = angles[name];
            if (!ang) return null;
            const elon = off(ang.longitude);
            const p1 = pos(innerR, elon);
            const p2 = pos(R + 6, elon);
            const labelP = pos(R + 18, elon);
            const tag = name === 'Midheaven' ? 'MC' : name === 'Descendant' ? 'DC' : 'IC';
            return localize(
              <g key={`ang_${name}`}>
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={t.asc} strokeWidth="1.4" opacity="0.8" />
                <text x={labelP.x} y={labelP.y} textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="700" fill={t.asc} style={{ fontFamily: SERIF, letterSpacing: "0.5px" }}>
                  {tag}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2 text-[11px]" style={{ fontFamily: SERIF, color: t.mute }}>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: t.ink }} />
          {label}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: "rgba(184,179,204,0.4)", border: `1.5px solid ${t.gold}` }} />
          {lang === "it" ? "Nodo Nord ☊" : lang === "es" ? "Nodo Norte ☊" : "North Node ☊"}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: "rgba(90,74,122,0.2)", border: `1.5px solid ${t.asc}` }} />
          {lang === "it" ? "Vertice Vx" : lang === "es" ? "Vértice Vx" : "Vertex Vx"}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5" style={{ background: t.asc }} />
          {lang === "it" ? "Ascendente" : "Ascendant"}
        </span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-1 text-[11px]" style={{ fontFamily: SERIF, color: t.mute }}>
        {Object.entries(aspectColor).map(([name, color]) => (
          <span key={name} className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-px" style={{ borderBottom: `1.5px solid ${color}` }} />
            {lang === "it" ? ASPECT_IT[name] : name}
          </span>
        ))}
      </div>
    </div>
  );
}