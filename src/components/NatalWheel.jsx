import React from "react";
import localize from "@/lib/i18n/localize";

// A single natal chart wheel — the seeker's own planets, houses, and the
// internal aspects between them. The Ascendant anchors the 9 o'clock start,
// with houses proceeding anti-clockwise, matching the Full Moon wheel.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const RING = "#a8acb4";
const ASC = "#8a4a35";

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Neptune: "♆", Pluto: "♇", NorthNode: "☊", SouthNode: "☋", Vertex: "Vx",
  Pallas: "⚴", Juno: "⚵", Eros: "♥", Industria: "⚙",
};

const ASPECT_COLOR = {
  conjunction: "#8a4a35",
  opposition: "#a04040",
  trine: "#3a7a4b",
  square: "#a86a2a",
  sextile: "#4a6a8b",
};

const rev = (x) => ((x % 360) + 360) % 360;

// 0° at the 9 o'clock position (the Ascendant); the wheel runs anti-clockwise.
function pos(r, lon) {
  const a = (lon * Math.PI) / 180;
  return { x: -r * Math.cos(a), y: r * Math.sin(a) };
}

export default function NatalWheel({ natal, aspects, planetsLabel = "Natal planets" }) {
  if (!natal) return null;

  const size = 500;
  const cx = size / 2;
  const cy = size / 2;
  const R = 200;        // zodiac ring
  const planetR = 150;  // natal planets — single ring inside the wheel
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
          <circle r={R} fill="rgba(238,240,243,0.65)" stroke={RING} strokeWidth="1" />
          <circle r={planetR} fill="none" stroke="#b8bcc4" strokeWidth="0.5" />
          <circle r={innerR} fill="none" stroke="#b8bcc4" strokeWidth="0.5" />

          {/* Natal house cusps */}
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
                  stroke={isAngle ? GOLD : RING}
                  strokeWidth={isAngle ? 1.1 : 0.5}
                  opacity={isAngle ? 0.9 : 0.55}
                />
                <text
                  x={numP.x} y={numP.y}
                  textAnchor="middle" dominantBaseline="central"
                  fontSize="8" fontWeight="700"
                  fill={isAngle ? "#8a6a2a" : MUTE}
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
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={RING} strokeWidth="0.7" />
                <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={MUTE} style={{ fontFamily: SERIF }}>
                  {g}
                </text>
              </g>
            );
          })}

          {/* Internal natal aspect lines (planets and angles) */}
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
            const color = ASPECT_COLOR[a.aspect] || "#999";
            return localize(
              <line
                key={`asp${i}`}
                x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                stroke={color} strokeWidth="1" opacity="0.45"
              />
            );
          })}

          {/* Natal planets — single ring */}
          {Object.entries(points).map(([name, p]) => {
            const pp = pos(planetR, off(p.longitude));
            const glyph = PLANET_GLYPH[name];
            const isNode = name === 'NorthNode';
            const isVertex = name === 'Vertex';
            if (isNode) {
              return (
                <g key={`p-${name}`}>
                  <circle cx={pp.x} cy={pp.y} r="14" fill="rgba(197,160,89,0.18)" stroke={GOLD} strokeWidth="1.4" />
                  <circle cx={pp.x} cy={pp.y} r="10.5" fill="rgba(255,250,240,0.98)" stroke={GOLD} strokeWidth="1" />
                  <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="14" fontWeight="700" fill="#7a5a1a" style={{ fontFamily: SERIF }}>
                    {glyph}
                  </text>
                </g>
              );
            }
            if (isVertex) {
              return (
                <g key={`p-${name}`}>
                  <circle cx={pp.x} cy={pp.y} r="13" fill="rgba(138,74,53,0.12)" stroke={ASC} strokeWidth="1.2" />
                  <circle cx={pp.x} cy={pp.y} r="9.5" fill="rgba(252,248,244,0.98)" stroke={ASC} strokeWidth="0.9" />
                  <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="700" fill={ASC} style={{ fontFamily: SERIF, letterSpacing: "0.2px" }}>
                    Vx
                  </text>
                </g>
              );
            }
            return glyph ? (
              <g key={`p-${name}`}>
                <circle cx={pp.x} cy={pp.y} r="11" fill="rgba(245,247,250,0.96)" stroke={INK} strokeWidth="0.7" />
                <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={INK} style={{ fontFamily: SERIF }}>
                  {glyph}
                </text>
              </g>
            ) : (
              <circle key={`p-${name}`} cx={pp.x} cy={pp.y} r="3.2" fill={INK} stroke="rgba(245,247,250,0.9)" strokeWidth="0.5" />
            );
          })}

          {/* Ascendant marker — bold line at the 9 o'clock start */}
          {(() => {
            const p1 = pos(innerR, 0);
            const p2 = pos(R + 6, 0);
            const labelP = pos(R + 18, 0);
            return localize(
              <g key="ascendant">
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={ASC} strokeWidth="2" opacity="0.95" />
                <text x={labelP.x} y={labelP.y} textAnchor="middle" dominantBaseline="central" fontSize="10" fontWeight="700" fill={ASC} style={{ fontFamily: SERIF, letterSpacing: "0.5px" }}>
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
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={ASC} strokeWidth="1.4" opacity="0.8" />
                <text x={labelP.x} y={labelP.y} textAnchor="middle" dominantBaseline="central" fontSize="9" fontWeight="700" fill={ASC} style={{ fontFamily: SERIF, letterSpacing: "0.5px" }}>
                  {tag}
                </text>
              </g>
            );
          })}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2 text-[11px]" style={{ fontFamily: SERIF, color: MUTE }}>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: INK }} />
          {planetsLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: "rgba(197,160,89,0.35)", border: `1.5px solid ${GOLD}` }} />
          North Node ☊
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: "rgba(138,74,53,0.18)", border: `1.5px solid ${ASC}` }} />
          Vertex Vx
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-3 h-0.5" style={{ background: ASC }} />
          Ascendant
        </span>
      </div>
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-1 text-[11px]" style={{ fontFamily: SERIF, color: MUTE }}>
        {Object.entries(ASPECT_COLOR).map(([name, color]) => (
          <span key={name} className="flex items-center gap-1.5">
            <span className="inline-block w-4 h-px" style={{ borderBottom: `1.5px solid ${color}` }} />
            {name}
          </span>
        ))}
      </div>
    </div>
  );
}