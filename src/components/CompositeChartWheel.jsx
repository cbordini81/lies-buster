import React from "react";
import localize from "@/lib/i18n/localize";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";
const MUTE = "#7a6b8b";
const GOLD = "#c5a059";
const RING = "#c9b8d6";

const ZODIAC_GLYPHS = ["♈", "♉", "♊", "♋", "♌", "♍", "♎", "♏", "♐", "♑", "♒", "♓"];

const PLANET_GLYPH = {
  Sun: "☉",
  Moon: "☽",
  Mercury: "☿",
  Venus: "♀",
  Mars: "♂",
  Jupiter: "♃",
  Saturn: "♄",
  Neptune: "♆",
  Pluto: "♇",
  NorthNode: "☊",
  SouthNode: "☋",
};

const ASPECT_COLOR = {
  conjunction: "#7a3a8b",
  opposition: "#b06820",
  trine: "#3a7a4b",
  square: "#a04040",
  sextile: "#4a6a8b",
};

const ANGLE_LABEL = {
  Ascendant: "ASC",
  Midheaven: "MC",
  Descendant: "DC",
  ImumCoeli: "IC",
};

// Convert an ecliptic longitude to a screen point on the wheel.
// 0° Aries sits at the 9 o'clock (left) position; the wheel runs counter-clockwise.
function pos(cx, cy, r, lon) {
  const a = ((180 - lon) * Math.PI) / 180;
  return { x: cx + r * Math.cos(a), y: cy - r * Math.sin(a) };
}

export default function CompositeChartWheel({ composite, houses }) {
  if (!composite) return null;

  const size = 480;
  const cx = size / 2;
  const cy = size / 2;
  const R = 214; // outer zodiac ring
  const planetR = 178; // planet ring
  const innerR = 58;

  const points = { ...composite.planets, ...composite.asteroids, ...composite.angles };
  const aspects = composite.aspects || [];

  return localize(
    <div className="flex flex-col items-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full" style={{ maxWidth: 460 }}>
        {/* Backdrop rings */}
        <circle cx={cx} cy={cy} r={R} fill="rgba(255,250,245,0.55)" stroke={RING} strokeWidth="1" />
        <circle cx={cx} cy={cy} r={planetR} fill="none" stroke="#d3c8e0" strokeWidth="0.5" />
        <circle cx={cx} cy={cy} r={innerR} fill="none" stroke="#d3c8e0" strokeWidth="0.5" />

        {/* Zodiac divisions + sign glyphs */}
        {ZODIAC_GLYPHS.map((g, i) => {
          const lon = i * 30;
          const p1 = pos(cx, cy, R, lon);
          const p2 = pos(cx, cy, innerR, lon);
          const mid = pos(cx, cy, (R + planetR) / 2 + 4, lon + 15);
          return localize(
            <g key={i}>
              <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={RING} strokeWidth="0.7" />
              <text
                x={mid.x}
                y={mid.y}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize="15"
                fill={MUTE}
                style={{ fontFamily: SERIF }}
              >
                {g}
              </text>
            </g>
          );
        })}

        {/* House cusps (Porphyrius) */}
        {houses &&
          Object.entries(houses).map(([h, lon]) => {
            const p1 = pos(cx, cy, R, lon);
            const p2 = pos(cx, cy, innerR, lon);
            const lbl = pos(cx, cy, innerR - 14, lon);
            return localize(
              <g key={`h${h}`}>
                <line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={GOLD} strokeWidth="0.5" opacity="0.45" />
                <text
                  x={lbl.x}
                  y={lbl.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="8"
                  fill={GOLD}
                  opacity="0.85"
                  style={{ fontFamily: SERIF }}
                >
                  {h}
                </text>
              </g>
            );
          })}

        {/* Aspect lines through the centre */}
        {aspects.map((a, i) => {
          const pa = points[a.planetA];
          const pb = points[a.planetB];
          if (!pa || !pb) return null;
          const p1 = pos(cx, cy, planetR - 6, pa.longitude);
          const p2 = pos(cx, cy, planetR - 6, pb.longitude);
          const color = ASPECT_COLOR[a.aspect] || "#999";
          return localize(
            <line
              key={`as${i}`}
              x1={p1.x}
              y1={p1.y}
              x2={p2.x}
              y2={p2.y}
              stroke={color}
              strokeWidth="1.1"
              opacity="0.5"
            />
          );
        })}

        {/* Planets, angles, and asteroids */}
        {Object.entries(points).map(([name, p]) => {
          const pp = pos(cx, cy, planetR, p.longitude);
          const glyph = PLANET_GLYPH[name];
          const isAngle = !!ANGLE_LABEL[name];

          if (glyph) {
            return localize(
              <g key={name}>
                <circle cx={pp.x} cy={pp.y} r="12" fill="rgba(255,250,245,0.92)" stroke={RING} strokeWidth="0.6" />
                <text
                  x={pp.x}
                  y={pp.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="14"
                  fill={INK}
                  style={{ fontFamily: SERIF }}
                >
                  {glyph}
                </text>
              </g>
            );
          }
          if (isAngle) {
            return localize(
              <g key={name}>
                <circle cx={pp.x} cy={pp.y} r="10" fill="rgba(255,250,245,0.92)" stroke={GOLD} strokeWidth="0.7" />
                <text
                  x={pp.x}
                  y={pp.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="7.5"
                  fontWeight="700"
                  fill="#8a6a2a"
                  style={{ fontFamily: SERIF }}
                >
                  {ANGLE_LABEL[name]}
                </text>
              </g>
            );
          }
          // Asteroids & karmic points — small violet dots
          return <circle key={name} cx={pp.x} cy={pp.y} r="3.2" fill={MUTE} opacity="0.75" />;
        })}
      </svg>

      {/* Aspect legend */}
      <div className="flex flex-wrap gap-x-4 gap-y-1 justify-center mt-2 text-[11px]" style={{ fontFamily: SERIF, color: MUTE }}>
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