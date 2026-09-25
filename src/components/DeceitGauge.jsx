import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Pure-SVG steampunk deceit gauge matching the reference dial:
// hammered brass rim, teal oxidation ring, maroon face, arc text,
// esoteric glyphs, sun medallion with rivets, and a single moving needle.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  const VB = 300;
  const cx = 150;
  const cy = 150;
  const rRim = 142;
  const rOxid = 126;
  const rFace = 116;
  const rGoldLine = 112;
  const rGlyph = 104;
  const rNum = 92;
  const rTickOut = 86;
  const rTickIn = 80;
  const rMajorIn = 74;
  const rMedal = 26;

  // Sweep: 0 at lower-left (-135° from up), 90 at lower-right (+135°), gap at bottom.
  const angleFor = (v) => -135 + (v / MAX) * 270;
  const pt = (r, deg) => {
    const rad = (deg * Math.PI) / 180;
    return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) };
  };

  const ticks = [];
  for (let v = 0; v <= MAX; v += 5) {
    const a = angleFor(v);
    const major = v % 15 === 0;
    const pOut = pt(rTickOut, a);
    const pIn = pt(major ? rMajorIn : rTickIn, a);
    ticks.push({ v, major, pOut, pIn });
  }

  const accent = display < 30 ? "#10b981" : display < 60 ? "#d97706" : "#c42626";
  const GOLD = "#C5A059";
  const MAROON = "#6E1319";
  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  // Arc paths for text. Top: left→right over the top (upright). Bottom: right→left
  // over the bottom (upright).
  const topArc = `M ${cx - rGlyph} ${cy} A ${rGlyph} ${rGlyph} 0 0 0 ${cx + rGlyph} ${cy}`;
  const botArc = `M ${cx + rGlyph} ${cy} A ${rGlyph} ${rGlyph} 0 0 1 ${cx - rGlyph} ${cy}`;

  const needleRotation = angleFor(display);
  const tip = { x: cx, y: cy - rTickIn + 4 };

  // Esoteric glyphs placed around the track
  const GLYPHS = [
    { v: 12, ch: "△" },
    { v: 24, ch: "♆" },
    { v: 42, ch: "☿" },
    { v: 54, ch: "♀" },
    { v: 72, ch: "☽" },
    { v: 84, ch: "☉" },
  ];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[340px]">
        <svg viewBox={`0 0 ${VB} ${VB}`} className="w-full select-none" style={{ filter: "drop-shadow(0 5px 7px rgba(20,5,5,0.4))" }}>
          <defs>
            <linearGradient id="brassRim" gradientUnits="userSpaceOnUse" x1="0" y1="8" x2="0" y2="292">
              <stop offset="0%" stopColor="#FBEFC4" />
              <stop offset="14%" stopColor="#E8C97A" />
              <stop offset="34%" stopColor="#C9A24E" />
              <stop offset="52%" stopColor="#965438" />
              <stop offset="70%" stopColor="#7A4A24" />
              <stop offset="88%" stopColor="#B89244" />
              <stop offset="100%" stopColor="#5D3120" />
            </linearGradient>
            <radialGradient id="brassSheen" cx="38%" cy="28%" r="44%">
              <stop offset="0%" stopColor="#FFFBE8" stopOpacity="0.8" />
              <stop offset="45%" stopColor="#FFF6D0" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#FFF6D0" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="oxidRing" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#4A8378" />
              <stop offset="60%" stopColor="#3D6E64" />
              <stop offset="100%" stopColor="#1F433C" />
            </radialGradient>
            <radialGradient id="maroonFace" cx="50%" cy="42%" r="62%">
              <stop offset="0%" stopColor="#8A1A22" />
              <stop offset="60%" stopColor="#6E1319" />
              <stop offset="100%" stopColor="#3E0C12" />
            </radialGradient>
            <radialGradient id="medal" cx="50%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#FBEFC4" />
              <stop offset="50%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#7A5A2E" />
            </radialGradient>
            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#F0D89A" />
              <stop offset="55%" stopColor="#C5A059" />
              <stop offset="100%" stopColor="#8A6D33" />
            </linearGradient>
            <filter id="hammered" x="-8%" y="-8%" width="116%" height="116%">
              <feTurbulence type="turbulence" baseFrequency="0.045" numOctaves="2" seed="4" result="t" />
              <feDisplacementMap in="SourceGraphic" in2="t" scale="5" />
            </filter>
            <filter id="faceSheen" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" />
            </filter>
            <path id="topArcPath" d={topArc} fill="none" />
            <path id="botArcPath" d={botArc} fill="none" />
          </defs>

          {/* Hammered brass rim */}
          <g filter="url(#hammered)">
            <circle cx={cx} cy={cy} r={rRim} fill="url(#brassRim)" stroke="#3E2410" strokeWidth="1.5" />
          </g>
          {/* Specular sheen */}
          <circle cx={cx} cy={cy} r={rRim} fill="url(#brassSheen)" />
          {/* Hammered dimples — small light/dark pairs around the rim */}
          {Array.from({ length: 28 }).map((_, i) => {
            const a = (i / 28) * 360;
            const rr = rRim - 7;
            const p = pt(rr, a);
            return (
              <circle key={`dim${i}`} cx={p.x} cy={p.y} r="1.6" fill={i % 2 === 0 ? "#FBEFC4" : "#5D3120"} opacity="0.55" />
            );
          })}
          {/* Inner bevel shadow */}
          <circle cx={cx} cy={cy} r={rRim - 4} fill="none" stroke="#3E2410" strokeWidth="2" opacity="0.6" />

          {/* Teal oxidation ring */}
          <circle cx={cx} cy={cy} r={rOxid} fill="url(#oxidRing)" stroke="#102E2A" strokeWidth="0.8" />
          {/* Patina mottling */}
          {Array.from({ length: 16 }).map((_, i) => {
            const a = (i / 16) * 360 + 11;
            const rr = rOxid - 4;
            const p = pt(rr, a);
            return <circle key={`pat${i}`} cx={p.x} cy={p.y} r={2.4} fill="#5E9A8C" opacity="0.4" />;
          })}

          {/* Maroon face */}
          <circle cx={cx} cy={cy} r={rFace} fill="url(#maroonFace)" stroke="#2A0A0E" strokeWidth="0.6" />
          {/* Thin gold dial line */}
          <circle cx={cx} cy={cy} r={rGoldLine} fill="none" stroke={GOLD} strokeWidth="0.8" opacity="0.85" />

          {/* Arc text */}
          <text fontFamily={SERIF} fontSize="9.5" fill={GOLD} letterSpacing="2.2" fontWeight="600">
            <textPath href="#topArcPath" startOffset="50%" textAnchor="middle">DECEIT INDEX</textPath>
          </text>
          <text fontFamily={SERIF} fontSize="7.5" fill={GOLD} letterSpacing="1.6" fontWeight="600">
            <textPath href="#botArcPath" startOffset="50%" textAnchor="middle">THIS IS WHERE YOU HEAL</textPath>
          </text>

          {/* Esoteric glyphs */}
          {GLYPHS.map((g, i) => {
            const p = pt(rGlyph, angleFor(g.v));
            return (
              <text key={`gl${i}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="11" fill={GOLD} fontFamily={SERIF}>
                {g.ch}
              </text>
            );
          })}

          {/* Numerals */}
          {ticks.filter((t) => t.major).map((t) => {
            const p = pt(rNum, t.v === 0 ? angleFor(0) + 4 : t.v === MAX ? angleFor(MAX) - 4 : angleFor(t.v));
            return (
              <text key={`num${t.v}`} x={p.x} y={p.y + 4} textAnchor="middle" fontSize="12" fontFamily={SERIF} fill={GOLD} fontWeight="700">
                {t.v}
              </text>
            );
          })}

          {/* Tick marks */}
          {ticks.map((t, i) => (
            <line key={`tk${i}`} x1={t.pOut.x} y1={t.pOut.y} x2={t.pIn.x} y2={t.pIn.y} stroke={GOLD} strokeWidth={t.major ? 1.8 : 0.9} strokeLinecap="round" opacity={t.major ? 0.95 : 0.7} />
          ))}

          {/* Verdict labels near the bottom gap */}
          <text x={cx - 52} y={cy + 56} textAnchor="middle" fontSize="7" fontFamily={SERIF} fill={GOLD} letterSpacing="0.5">Truthful</text>
          <text x={cx} y={cy + 62} textAnchor="middle" fontSize="7" fontFamily={SERIF} fill={GOLD} letterSpacing="0.5">Uncertain</text>
          <text x={cx + 52} y={cy + 56} textAnchor="middle" fontSize="7" fontFamily={SERIF} fill={GOLD} letterSpacing="0.5">Deceitful</text>

          {/* Soft face sheen */}
          <ellipse cx={cx - 30} cy={cy - 52} rx="44" ry="20" fill="#FFFFFF" opacity="0.05" filter="url(#faceSheen)" />

          {/* Sun medallion — 16 rays */}
          <g>
            {Array.from({ length: 16 }).map((_, i) => {
              const a = (i / 16) * 360;
              const p1 = pt(rMedal + 1, a);
              const p2 = pt(rMedal + 7, a);
              return <line key={`ray${i}`} x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke="#C5A059" strokeWidth="1.4" strokeLinecap="round" />;
            })}
            <circle cx={cx} cy={cy} r={rMedal} fill="url(#medal)" stroke="#5C3522" strokeWidth="0.8" />
            {/* 6 rivets around the hub */}
            {Array.from({ length: 6 }).map((_, i) => {
              const a = 60 * i + 30;
              const p = pt(rMedal - 8, a);
              return <circle key={`rv${i}`} cx={p.x} cy={p.y} r="1.8" fill="#5D3120" stroke="#FBEFC4" strokeWidth="0.4" />;
            })}
            <circle cx={cx} cy={cy} r="8" fill="#3E0C12" stroke="#C5A059" strokeWidth="0.6" />
          </g>

          {/* The needle — the only one on the dial */}
          <motion.g
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
          >
            <circle cx={cx} cy={cy + 22} r="3.5" fill="#8A6D33" stroke="#5C3522" strokeWidth="0.5" />
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 3} ${cy + 10} L ${cx} ${cy + 16} L ${cx - 3} ${cy + 10} Z`}
              fill="url(#needleGrad)"
              stroke="#5C3522"
              strokeWidth="0.4"
            />
            {/* Maroon tip section */}
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 1.6} ${cy - 14} L ${cx - 1.6} ${cy - 14} Z`}
              fill={MAROON}
            />
            <line x1={tip.x} y1={tip.y} x2={cx} y2={cy + 16} stroke="#F0D89A" strokeWidth="1" strokeLinecap="round" opacity="0.55" />
          </motion.g>

          {/* Center cap */}
          <circle cx={cx} cy={cy} r="4.5" fill="#5D3120" stroke="#FBEFC4" strokeWidth="0.7" />
        </svg>
      </div>

      <div className="text-center mt-1">
        <div className="flex items-baseline justify-center gap-1">
          <motion.span
            key={display}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 62, damping: 9 }}
            className="text-5xl font-extrabold tracking-tighter"
            style={{ fontFamily: SERIF, color: GOLD }}
          >
            {display}
          </motion.span>
          <span className="text-sm font-bold" style={{ color: "#8A6D33" }}>/90</span>
        </div>
        <div className="flex items-center justify-center gap-5 mt-1 text-[11px] font-bold uppercase tracking-wider" style={{ fontFamily: SERIF }}>
          <span className={display < 30 ? "text-emerald-700" : "text-stone-400"}>Truthful</span>
          <span className={display >= 30 && display < 60 ? "text-amber-700" : "text-stone-400"}>Uncertain</span>
          <span className={display >= 60 ? "text-rose-700" : "text-stone-400"}>Deceitful</span>
        </div>
      </div>
    </div>
  );
}