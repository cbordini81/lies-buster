import React from "react";

// Full Moon transit chart wheel.
// Shows the natal chart (zodiac ring, house cusps, natal planets on the inner
// ring) with the transiting full moon highlighted on an outer ring. Aspect
// lines connect the full moon to the natal planets it aspects.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";        // natal planets
const MOON = "#6b3a8a";        // full moon (amethyst)
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const RING = "#c9b896";

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", NorthNode: "☊",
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

function renderNatalPoint(name, p, ringR) {
  const pp = pos(0, 0, ringR, p.longitude);
  const glyph = PLANET_GLYPH[name];
  if (glyph) {
    return (
      <g key={`natal-${name}`}>
        <circle cx={pp.x} cy={pp.y} r="11" fill="rgba(255,250,240,0.94)" stroke={INK} strokeWidth="0.7" />
        <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={INK} style={{ fontFamily: SERIF }}>
          {glyph}
        </text>
      </g>
    );
  }
  return <circle key={`natal-${name}`} cx={pp.x} cy={pp.y} r="3.2" fill={INK} stroke="rgba(255,250,240,0.9)" strokeWidth="0.5" />;
}

export default function FullMoonWheel({ natal, fullMoon }) {
  if (!natal || !fullMoon) return null;

  const size = 500;
  const cx = size / 2;
  const cy = size / 2;
  const R = 200;        // zodiac ring
  const moonR = 224;    // full moon ring (outside the wheel)
  const natalR = 148;   // natal planets (inside the wheel)
  const innerR = 44;

  const natalPoints = natal.planets || {};
  const houses = natal.houses || {};
  const aspects = fullMoon.aspects || [];

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full" style={{ maxWidth: 460 }}>
        <g transform={`translate(${cx} ${cy})`}>
          {/* Backdrop rings */}
          <circle r={R} fill="rgba(240,230,210,0.55)" stroke={RING} strokeWidth="1" />
          <circle r={moonR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" strokeDasharray="2 3" />
          <circle r={natalR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" />
          <circle r={innerR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" />

          {/* Natal house cusps — radiate from the inner core to the zodiac ring */}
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
                  fontSize="8" fontWeight="700" fill={isAngle ? "#8a6a2a" : MUTE}
                  style={{ fontFamily: SERIF }}
                >
                  {h}
                </text>
              </g>
            );
          })}

          {/* Zodiac divisions + sign glyphs */}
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

          {/* Aspect lines — full moon (outer) to natal planets (inner) */}
          {aspects.map((a, i) => {
            const natalP = natalPoints[a.planet];
            if (!natalP) return null;
            const p1 = pos(0, 0, moonR - 6, fullMoon.moonLongitude);
            const p2 = pos(0, 0, natalR - 6, natalP.longitude);
            const color = ASPECT_COLOR[a.aspect] || "#999";
            return (
              <line
                key={`asp${i}`}
                x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                stroke={color} strokeWidth="1.2" opacity="0.6"
              />
            );
          })}

          {/* Natal planets — inner ring */}
          {Object.entries(natalPoints).map(([name, p]) => renderNatalPoint(name, p, natalR))}

          {/* The transiting full moon — outer ring, highlighted */}
          {(() => {
            const mp = pos(0, 0, moonR, fullMoon.moonLongitude);
            return (
              <g key="fullmoon">
                {/* Glow halo */}
                <circle cx={mp.x} cy={mp.y} r="18" fill={MOON} opacity="0.15" />
                <circle cx={mp.x} cy={mp.y} r="13" fill="rgba(240,225,250,0.96)" stroke={MOON} strokeWidth="1.2" />
                <text x={mp.x} y={mp.y} textAnchor="middle" dominantBaseline="central" fontSize="15" fill={MOON} style={{ fontFamily: SERIF }}>
                  ☾
                </text>
              </g>
            );
          })()}
        </g>
      </svg>

      {/* Legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2 text-[11px]" style={{ fontFamily: SERIF, color: MUTE }}>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: INK }} />
          Natal chart (inner)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: MOON }} />
          Full Moon (outer)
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