import React from "react";

// Synastry chart wheel for the Astrologer's Reckoning.
// The seeker's planets sit INSIDE the zodiac wheel (inner ring); the other
// person's planets sit OUTSIDE it (outer ring). Cross-chart aspect lines
// connect the two. House cusps belong to the seeker (the inner chart).

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";        // seeker (inner ring)
const THEM = "#6b3a2a";       // the other (outer ring)
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const RING = "#c9b896";

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Neptune: "♆", Pluto: "♇", NorthNode: "☊",
};

const ASPECT_COLOR = {
  conjunction: "#8a4a35",
  opposition: "#a04040",
  trine: "#3a7a4b",
  square: "#a86a2a",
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
  if (glyph) {
    return (
      <g key={`${name}-${ringR}`}>
        <circle cx={pp.x} cy={pp.y} r="11" fill="rgba(255,250,240,0.94)" stroke={color} strokeWidth="0.7" />
        <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={color} style={{ fontFamily: SERIF }}>
          {glyph}
        </text>
      </g>
    );
  }
  // Vertex and other un-glyphed points render as small dots
  return <circle key={`${name}-${ringR}`} cx={pp.x} cy={pp.y} r="3.2" fill={color} stroke="rgba(255,250,240,0.9)" strokeWidth="0.5" />;
}

export default function SynastryWheel({ you, them, aspects }) {
  if (!you || !them) return null;

  const size = 500;
  const cx = size / 2;
  const cy = size / 2;
  const R = 200;        // zodiac ring
  const themR = 224;    // outer planet ring (the other) — outside the wheel
  const youR = 148;     // inner planet ring (seeker) — inside the wheel
  const innerR = 44;

  const youPoints = you.planets || {};
  const themPoints = them.planets || {};
  const aspectList = aspects || [];
  const houses = you.houses || {};

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full" style={{ maxWidth: 460 }}>
        <g transform={`translate(${cx} ${cy})`}>
          {/* Backdrop rings */}
          <circle r={R} fill="rgba(240,230,210,0.55)" stroke={RING} strokeWidth="1" />
          <circle r={themR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" strokeDasharray="2 3" />
          <circle r={youR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" />
          <circle r={innerR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" />

          {/* Seeker's house cusps — radiate from the inner core to the zodiac ring */}
          {Array.from({ length: 12 }, (_, i) => {
            const h = i + 1;
            const lon = houses[h];
            if (lon == null) return null;
            const p1 = pos(0, 0, innerR, lon);
            const p2 = pos(0, 0, R, lon);
            const isAngle = h === 1 || h === 4 || h === 7 || h === 10;
            return (
              <g key={`h${h}`}>
                <line
                  x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                  stroke={isAngle ? GOLD : RING}
                  strokeWidth={isAngle ? 1.1 : 0.5}
                  opacity={isAngle ? 0.9 : 0.55}
                />
                <text
                  x={pos(0, 0, innerR + 11, lon).x}
                  y={pos(0, 0, innerR + 11, lon).y}
                  textAnchor="middle" dominantBaseline="central"
                  fontSize="9" fontWeight="700" fill={isAngle ? "#8a6a2a" : MUTE}
                  style={{ fontFamily: SERIF }}
                >
                  {h}
                </text>
              </g>
            );
          })}

          {/* Zodiac divisions + sign glyphs (on the outer edge of the wheel) */}
          {ZODIAC_GLYPHS.map((g, i) => {
            const lon = i * 30;
            const p1 = pos(0, 0, R, lon);
            const p2 = pos(0, 0, R - 16, lon);
            const mid = pos(0, 0, R - 8, lon + 15);
            return (
              <g key={`z${i}`}>
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={RING} strokeWidth="0.7" />
                <text x={mid.x} y={mid.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={MUTE} style={{ fontFamily: SERIF }}>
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
            return (
              <line
                key={`asp${i}`}
                x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                stroke={color} strokeWidth="1" opacity="0.5"
              />
            );
          })}

          {/* Seeker's points — inner ring (inside the wheel) */}
          {Object.entries(youPoints).map(([name, p]) => renderPoint(name, p, youR, INK))}
          {/* The other's points — outer ring (outside the wheel) */}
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