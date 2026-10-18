import React from "react";
import localize from "@/lib/i18n/localize";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";        // seeker (inner ring)
const THEM = "#5a2a6b";       // the other (outer ring)
const MUTE = "#7a6b8b";
const GOLD = "#c5a059";
const RING = "#c9b8d6";

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Neptune: "♆", Pluto: "♇",
  NorthNode: "☊", SouthNode: "☋",
};

const ANGLE_LABEL = {
  Ascendant: "ASC", Midheaven: "MC", Descendant: "DC", ImumCoeli: "IC",
};

const ASPECT_COLOR = {
  conjunction: "#7a3a8b",
  opposition: "#b06820",
  trine: "#3a7a4b",
  square: "#a04040",
  sextile: "#4a6a8b",
};

// 0° Aries at the 9 o'clock position; the wheel runs counter-clockwise.
function pos(cx, cy, r, lon) {
  const a = ((180 - lon) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) };
}

function renderPoint(name, p, ringR, color) {
  const pp = pos(0, 0, ringR, p.longitude);
  const glyph = PLANET_GLYPH[name];
  const isAngle = !!ANGLE_LABEL[name];
  if (glyph) {
    return localize(
      <g key={`${name}-${ringR}`}>
        <circle cx={pp.x} cy={pp.y} r="11" fill="rgba(255,250,245,0.92)" stroke={color} strokeWidth="0.6" />
        <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={color} style={{ fontFamily: SERIF }}>
          {glyph}
        </text>
      </g>
    );
  }
  if (isAngle) {
    return localize(
      <g key={`${name}-${ringR}`}>
        <circle cx={pp.x} cy={pp.y} r="9.5" fill="rgba(255,250,245,0.92)" stroke={GOLD} strokeWidth="0.7" />
        <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="7" fontWeight="700" fill="#8a6a2a" style={{ fontFamily: SERIF }}>
          {ANGLE_LABEL[name]}
        </text>
      </g>
    );
  }
  return <circle key={`${name}-${ringR}`} cx={pp.x} cy={pp.y} r="3" fill={color} opacity="0.8" />;
}

export default function KarmicChartWheel({ you, them, aspects }) {
  if (!you || !them) return null;

  const size = 480;
  const cx = size / 2;
  const cy = size / 2;
  const R = 214;        // zodiac ring
  const themR = 192;    // outer planet ring (the other)
  const youR = 150;     // inner planet ring (seeker)
  const innerR = 44;

  const youPoints = { ...you.planets, ...you.asteroids, ...you.angles };
  const themPoints = { ...them.planets, ...them.asteroids, ...them.angles };
  const aspectList = aspects || [];

  return localize(
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full" style={{ maxWidth: 460 }}>
        <g transform={`translate(${cx} ${cy})`}>
          {/* Backdrop rings */}
          <circle r={R} fill="rgba(255,250,245,0.55)" stroke={RING} strokeWidth="1" />
          <circle r={themR} fill="none" stroke="#d3c8e0" strokeWidth="0.5" />
          <circle r={youR} fill="none" stroke="#d3c8e0" strokeWidth="0.5" />
          <circle r={innerR} fill="none" stroke="#d3c8e0" strokeWidth="0.5" />

          {/* Zodiac divisions + sign glyphs */}
          {ZODIAC_GLYPHS.map((g, i) => {
            const lon = i * 30;
            const p1 = pos(0, 0, R, lon);
            const p2 = pos(0, 0, innerR, lon);
            const mid = pos(0, 0, (R + themR) / 2 + 3, lon + 15);
            return localize(
              <g key={i}>
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={RING} strokeWidth="0.7" />
                <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" fontSize="14" fill={MUTE} style={{ fontFamily: SERIF }}>
                  {g}
                </text>
              </g>
            );
          })}

          {/* Cross-chart aspect lines — seeker (inner) to other (outer) */}
          {aspectList.map((a, i) => {
            const pa = youPoints[a.planetA];
            const pb = themPoints[a.planetB];
            if (!pa || !pb) return null;
            const p1 = pos(0, 0, youR - 6, pa.longitude);
            const p2 = pos(0, 0, themR - 6, pb.longitude);
            const color = ASPECT_COLOR[a.aspect] || "#999";
            return localize(
              <line
                key={`ka${i}`}
                x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                stroke={color} strokeWidth="1" opacity="0.45"
              />
            );
          })}

          {/* Seeker's points — inner ring */}
          {Object.entries(youPoints).map(([name, p]) => renderPoint(name, p, youR, INK))}
          {/* The other's points — outer ring */}
          {Object.entries(themPoints).map(([name, p]) => renderPoint(name, p, themR, THEM))}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2 text-[11px]" style={{ fontFamily: SERIF, color: MUTE }}>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: INK }} />
          Thy chart (inner)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: THEM }} />
          Their chart (outer)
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