import React from "react";

// Full Moon transit chart wheel.
// The Ascendant is anchored to the 9 o'clock start point (0° on the wheel),
// clearly marked, with houses 1–12 proceeding anti-clockwise from it.
// The transiting full moon is drawn on an outer ring with aspect lines
// connecting it to the natal planets it aspects.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";        // natal planets
const MOON = "#6b3a8a";        // full moon (amethyst)
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const RING = "#c9b896";
const ASC = "#8a4a35";         // ascendant marker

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

const rev = (x) => ((x % 360) + 360) % 360;

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

// 0° at the 9 o'clock position (the Ascendant); the wheel runs anti-clockwise
// (down the left side toward 6 o'clock, then up the right side), as in a standard
// astrological chart: house 1 at 9 o'clock, 2/3 below, 4 at the IC (6 o'clock),
// 7 at the Descendant (3 o'clock), 10 at the MC (12 o'clock).
function pos(r, lon) {
  const a = (lon * Math.PI) / 180;
  return { x: -r * Math.cos(a), y: r * Math.sin(a) };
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

  // Rotate every longitude so the Ascendant lands at 0° (the 9 o'clock start).
  const asc = natal.ascendantLongitude != null ? natal.ascendantLongitude : houses[1];
  const off = (lon) => rev(lon - asc);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full" style={{ maxWidth: 460 }}>
        <g transform={`translate(${cx} ${cy})`}>
          {/* Backdrop rings */}
          <circle r={R} fill="rgba(240,230,210,0.55)" stroke={RING} strokeWidth="1" />
          <circle r={moonR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" strokeDasharray="2 3" />
          <circle r={natalR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" />
          <circle r={innerR} fill="none" stroke="#d3c8a0" strokeWidth="0.5" />

          {/* Highlight the house sector the full moon falls in */}
          {(() => {
            const fmHouse = fullMoon.house;
            if (fmHouse == null) return null;
            const startLon = off(houses[fmHouse]);
            const endLon = off(houses[(fmHouse % 12) + 1]);
            if (startLon == null || endLon == null) return null;
            const steps = 24;
            const outerPts = [];
            const innerPts = [];
            for (let i = 0; i <= steps; i++) {
              const t = i / steps;
              let span = endLon - startLon;
              if (span < 0) span += 360;
              const lon = startLon + (span * t);
              outerPts.push(pos(R, lon));
              innerPts.push(pos(innerR, lon));
            }
            const path = [
              `M ${outerPts[0].x} ${outerPts[0].y}`,
              ...outerPts.slice(1).map((p) => `L ${p.x} ${p.y}`),
              ...innerPts.slice().reverse().map((p) => `L ${p.x} ${p.y}`),
              "Z",
            ].join(" ");
            return <path d={path} fill={MOON} opacity="0.10" />;
          })()}

          {/* Natal house cusps — radiate from the inner core to the zodiac ring */}
          {Array.from({ length: 12 }, (_, i) => {
            const h = i + 1;
            const lon = houses[h];
            if (lon == null) return null;
            const elon = off(lon);
            const p1 = pos(innerR, elon);
            const p2 = pos(R, elon);
            const isAngle = h === 1 || h === 4 || h === 7 || h === 10;
            const isFmHouse = h === fullMoon.house;
            // Place the house number at the centre of its sector (midpoint between
            // this cusp and the next), so the 1→12 anti-clockwise order is unambiguous.
            const nextLon = off(houses[(h % 12) + 1]);
            let span = nextLon - elon;
            if (span < 0) span += 360;
            const midLon = elon + span / 2;
            const numP = pos(innerR + 14, midLon);
            return (
              <g key={`h${h}`}>
                <line
                  x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                  stroke={isAngle ? GOLD : RING}
                  strokeWidth={isAngle ? 1.1 : 0.5}
                  opacity={isAngle ? 0.9 : 0.55}
                />
                <text
                  x={numP.x}
                  y={numP.y}
                  textAnchor="middle" dominantBaseline="central"
                  fontSize={isFmHouse ? "11" : "8"}
                  fontWeight="700"
                  fill={isFmHouse ? MOON : (isAngle ? "#8a6a2a" : MUTE)}
                  style={{ fontFamily: SERIF }}
                >
                  {h}
                </text>
              </g>
            );
          })}

          {/* Zodiac divisions + sign glyphs (rotated with the chart) */}
          {ZODIAC_GLYPHS.map((g, i) => {
            const elon = off(i * 30);
            const p1 = pos(R, elon);
            const p2 = pos(R - 16, elon);
            const mid = pos(R - 8, off(i * 30 + 15));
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
            const p1 = pos(moonR - 6, off(fullMoon.moonLongitude));
            const p2 = pos(natalR - 6, off(natalP.longitude));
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
          {Object.entries(natalPoints).map(([name, p]) => {
            const pp = pos(natalR, off(p.longitude));
            const glyph = PLANET_GLYPH[name];
            return glyph ? (
              <g key={`natal-${name}`}>
                <circle cx={pp.x} cy={pp.y} r="11" fill="rgba(255,250,240,0.94)" stroke={INK} strokeWidth="0.7" />
                <text x={pp.x} y={pp.y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill={INK} style={{ fontFamily: SERIF }}>
                  {glyph}
                </text>
              </g>
            ) : (
              <circle key={`natal-${name}`} cx={pp.x} cy={pp.y} r="3.2" fill={INK} stroke="rgba(255,250,240,0.9)" strokeWidth="0.5" />
            );
          })}

          {/* Ascendant marker — bold line at the 9 o'clock start point */}
          {(() => {
            const p1 = pos(innerR, 0);
            const p2 = pos(R + 6, 0);
            const labelP = pos(R + 18, 0);
            return (
              <g key="ascendant">
                <line
                  x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y}
                  stroke={ASC} strokeWidth="2" opacity="0.95"
                />
                <text
                  x={labelP.x} y={labelP.y}
                  textAnchor="middle" dominantBaseline="central"
                  fontSize="10" fontWeight="700" fill={ASC}
                  style={{ fontFamily: SERIF, letterSpacing: "0.5px" }}
                >
                  ASC
                </text>
              </g>
            );
          })()}

          {/* Dashed line from center through the full moon, marking its house */}
          {(() => {
            const mp = pos(moonR, off(fullMoon.moonLongitude));
            const inner = pos(innerR, off(fullMoon.moonLongitude));
            return (
              <line
                x1={inner.x} y1={inner.y} x2={mp.x} y2={mp.y}
                stroke={MOON} strokeWidth="0.8" strokeDasharray="3 3" opacity="0.5"
              />
            );
          })()}

          {/* The transiting full moon — outer ring, highlighted */}
          {(() => {
            const mp = pos(moonR, off(fullMoon.moonLongitude));
            const labelP = pos(moonR + 16, off(fullMoon.moonLongitude));
            return (
              <g key="fullmoon">
                <circle cx={mp.x} cy={mp.y} r="18" fill={MOON} opacity="0.15" />
                <circle cx={mp.x} cy={mp.y} r="13" fill="rgba(240,225,250,0.96)" stroke={MOON} strokeWidth="1.2" />
                <text x={mp.x} y={mp.y} textAnchor="middle" dominantBaseline="central" fontSize="15" fill={MOON} style={{ fontFamily: SERIF }}>
                  ☾
                </text>
                {fullMoon.house != null && (
                  <text
                    x={labelP.x} y={labelP.y}
                    textAnchor="middle" dominantBaseline="central"
                    fontSize="11" fontWeight="700" fill={MOON}
                    style={{ fontFamily: SERIF }}
                  >
                    {`${fullMoon.house}${ordinal(fullMoon.house)} house`}
                  </text>
                )}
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