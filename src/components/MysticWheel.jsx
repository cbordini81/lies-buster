import React, { useMemo } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// A mystical, animated zodiac wheel shown while the Soul chart computes.
// Slowly rotating rings, twinkling stars, and cycling planet glyphs —
// the feeling of the cosmos aligning before the reading appears.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

const ZODIAC = [
  { glyph: "♈", name: "Aries" }, { glyph: "♉", name: "Taurus" },
  { glyph: "♊", name: "Gemini" }, { glyph: "♋", name: "Cancer" },
  { glyph: "♌", name: "Leo" }, { glyph: "♍", name: "Virgo" },
  { glyph: "♎", name: "Libra" }, { glyph: "♏", name: "Scorpio" },
  { glyph: "♐", name: "Sagittarius" }, { glyph: "♑", name: "Capricorn" },
  { glyph: "♒", name: "Aquarius" }, { glyph: "♓", name: "Pisces" },
];

const PLANETS = ["☉", "☽", "☿", "♀", "♂", "♃", "♄", "♅", "♆", "♇", "☊"];

const STAR_SEEDS = Array.from({ length: 28 }, (_, i) => ({
  angle: (i * 137.5) % 360,
  radius: 38 + ((i * 13) % 52),
  size: 1 + ((i * 7) % 3),
  delay: (i * 0.18) % 3,
  duration: 2 + ((i * 0.37) % 3),
}));

export default function MysticWheel() {
  const { lang } = useLanguage();

  const stars = useMemo(() => STAR_SEEDS, []);

  return (
    <div className="flex flex-col items-center justify-center py-16">
      <style>{`
        @keyframes mystic-spin-cw { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes mystic-spin-ccw { from { transform: rotate(0deg); } to { transform: rotate(-360deg); } }
        @keyframes mystic-twinkle { 0%, 100% { opacity: 0.15; } 50% { opacity: 1; } }
        @keyframes mystic-pulse { 0%, 100% { opacity: 0.3; transform: scale(0.92); } 50% { opacity: 0.7; transform: scale(1.08); } }
        @keyframes mystic-glow { 0%, 100% { filter: drop-shadow(0 0 3px rgba(180,170,210,0.4)); } 50% { filter: drop-shadow(0 0 12px rgba(200,190,230,0.8)); } }
        @keyframes mystic-planet-cycle {
          0%, 8% { opacity: 0; transform: translateY(8px) scale(0.7); }
          12%, 88% { opacity: 1; transform: translateY(0) scale(1); }
          92%, 100% { opacity: 0; transform: translateY(-8px) scale(0.7); }
        }
      `}</style>

      <div className="relative" style={{ width: 220, height: 220 }}>
        {/* Outer glow halo */}
        <div
          className="absolute inset-0 rounded-full"
          style={{
            animation: "mystic-pulse 4s ease-in-out infinite",
            background: "radial-gradient(circle, rgba(200,190,230,0.18) 0%, rgba(180,170,210,0.08) 40%, transparent 70%)",
          }}
        />

        <svg viewBox="0 0 220 220" className="absolute inset-0 w-full h-full">
          {/* Bright luminous center — warmer and lighter than the page
              background so the center reads as glowing, not as a dark spot */}
          <defs>
            <radialGradient id="mystic-center-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(255,252,245,0.95)" />
              <stop offset="30%" stopColor="rgba(248,240,225,0.75)" />
              <stop offset="60%" stopColor="rgba(240,228,210,0.35)" />
              <stop offset="85%" stopColor="rgba(232,220,200,0.08)" />
              <stop offset="100%" stopColor="rgba(232,220,200,0)" />
            </radialGradient>
          </defs>
          <circle cx="110" cy="110" r="100" fill="url(#mystic-center-glow)" />

          {/* Outer zodiac ring — rotating clockwise */}
          <g style={{ transformOrigin: "110px 110px", animation: "mystic-spin-cw 40s linear infinite" }}>
            <circle cx="110" cy="110" r="100" fill="none" stroke="#c9c0e0" strokeWidth="1" opacity="0.5" />
            <circle cx="110" cy="110" r="92" fill="none" stroke="#c9c0e0" strokeWidth="0.5" opacity="0.3" strokeDasharray="2 4" />
            {ZODIAC.map((z, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const r = 96;
              const x = 110 + r * Math.cos(angle);
              const y = 110 + r * Math.sin(angle);
              return (
                <text
                  key={z.name}
                  x={x} y={y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize="13"
                  fontFamily={SERIF}
                  fill="#8a80a8"
                  opacity="0.7"
                >
                  {z.glyph}
                </text>
              );
            })}
          </g>

          {/* Middle ring — rotating counter-clockwise */}
          <g style={{ transformOrigin: "110px 110px", animation: "mystic-spin-ccw 28s linear infinite" }}>
            <circle cx="110" cy="110" r="76" fill="none" stroke="#b0a8c8" strokeWidth="0.5" opacity="0.4" />
            {/* Tick marks */}
            {Array.from({ length: 12 }, (_, i) => {
              const angle = (i * 30 - 90) * (Math.PI / 180);
              const x1 = 110 + 72 * Math.cos(angle);
              const y1 = 110 + 72 * Math.sin(angle);
              const x2 = 110 + 80 * Math.cos(angle);
              const y2 = 110 + 80 * Math.sin(angle);
              return (
                <line key={i} x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="#9a93b0" strokeWidth="0.8" opacity="0.4" />
              );
            })}
          </g>

          {/* Inner ring — rotating clockwise, slower */}
          <g style={{ transformOrigin: "110px 110px", animation: "mystic-spin-cw 20s linear infinite" }}>
            <circle cx="110" cy="110" r="56" fill="none" stroke="#9a93b0" strokeWidth="0.5" opacity="0.35" strokeDasharray="1 3" />
          </g>

          {/* Twinkling stars */}
          {stars.map((s, i) => {
            const rad = (s.angle * Math.PI) / 180;
            const x = 110 + s.radius * Math.cos(rad);
            const y = 110 + s.radius * Math.sin(rad);
            return (
              <circle
                key={i}
                cx={x} cy={y} r={s.size}
                fill="#d8d4e4"
                style={{
                  animation: `mystic-twinkle ${s.duration}s ease-in-out infinite`,
                  animationDelay: `${s.delay}s`,
                }}
              />
            );
          })}

          {/* Central sigil — pulsing glow */}
          <g style={{ transformOrigin: "110px 110px", animation: "mystic-glow 3s ease-in-out infinite" }}>
            <circle cx="110" cy="110" r="30" fill="none" stroke="#b8b3cc" strokeWidth="0.8" opacity="0.4" />
            <circle cx="110" cy="110" r="22" fill="none" stroke="#9a93b0" strokeWidth="0.5" opacity="0.3" />
            {/* Six-pointed star (Seal of Solomon) */}
            <g transform="translate(110, 110)" opacity="0.5">
              <polygon points="0,-16 14,8 -14,8" fill="none" stroke="#8a80a8" strokeWidth="0.8" />
              <polygon points="0,16 14,-8 -14,-8" fill="none" stroke="#8a80a8" strokeWidth="0.8" />
            </g>
            <circle cx="110" cy="110" r="3" fill="#d8d4e4" opacity="0.8" />
          </g>
        </svg>

        {/* Cycling planet glyphs — overlaid in center */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div
            style={{
              fontFamily: SERIF,
              fontSize: "22px",
              color: "#6a5e7a",
              animation: "mystic-planet-cycle 11s ease-in-out infinite",
            }}
          >
            {PLANETS.map((p, i) => (
              <span
                key={i}
                style={{
                  position: "absolute",
                  animation: `mystic-planet-cycle 11s ease-in-out infinite`,
                  animationDelay: `${i * 1}s`,
                }}
              >
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      <p
        className="mt-6 text-sm italic text-center"
        style={{ fontFamily: SERIF, color: "#6a5e7a" }}
      >
        {lang === "it"
          ? "Le stelle si allineano…"
          : "The stars are aligning…"}
      </p>
    </div>
  );
}