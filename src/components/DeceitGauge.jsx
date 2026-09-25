import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Steampunk copper deceit gauge.
// 0 = completely truthful (left), 90 = absolute deceit (right).
// Hammered copper rim, teal oxidation ring, deep maroon face,
// planetary glyphs, brass sunburst hub, red-tipped needle.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  // Geometry
  const cx = 150;
  const cy = 150;
  const rOuter = 148;      // outer copper rim
  const rTeal = 134;       // teal oxidation ring outer
  const rTealIn = 126;     // teal oxidation ring inner
  const rFace = 122;       // maroon face edge
  const rRing = 112;       // tick ring
  const rNums = 88;        // numerals
  const rGlyph = 104;      // planetary glyphs
  const rInner = 70;       // inner face edge
  const rZone = 58;        // zone arcs

  // Scale arc: 180° (left) clockwise over 270° to -90° (right).
  // 0 at left (180°), 90 at right (0°/360°).
  const START = 180;
  const SWEEP = 270;
  const angleFor = (v) => START - (v / MAX) * SWEEP;

  const polar = (angle, radius) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
  };

  const arcPath = (a0, a1, radius) => {
    const p0 = polar(a0, radius);
    const p1 = polar(a1, radius);
    const large = Math.abs(a0 - a1) > 180 ? 1 : 0;
    const sweep = a0 > a1 ? 1 : 0;
    return `M ${p0.x} ${p0.y} A ${radius} ${radius} 0 ${large} ${sweep} ${p1.x} ${p1.y}`;
  };

  // Needle drawn pointing straight up (base 90°); rotation moves it to the target.
  const BASE = 90;
  const needleRotation = BASE - angleFor(display);
  const tip = polar(BASE, rInner - 6);

  const label = display < 30 ? "Truthful" : display < 60 ? "Uncertain" : "Deceitful";
  const labelColor = display < 30 ? "text-emerald-700" : display < 60 ? "text-amber-700" : "text-rose-700";
  const accent = display < 30 ? "#10b981" : display < 60 ? "#d97706" : "#c42626";

  // Tick stops: major every 15, minor every 3.
  const ticks = Array.from({ length: 31 }, (_, i) => i * 3);

  // Seven planetary / elemental glyphs around the rim.
  // Top, top-right, right, bottom-right, bottom-left, left, top-left
  const glyphs = [
    { angle: 90, char: "♆" },   // Neptune — top
    { angle: 45, char: "☿" },   // Mercury — top-right
    { angle: 0, char: "☽" },    // Crescent moon — right
    { angle: -45, char: "♀" },  // Venus — bottom-right
    { angle: -135, char: "♁" }, // Earth — bottom-left
    { angle: 180, char: "☉" },  // Sun — left
    { angle: 135, char: "△" },  // Triangle/Delta — top-left
  ];

  // Engraved arc text paths.
  const upperArc = (r) => {
    const a0 = 150, a1 = 30;
    const p0 = polar(a0, r), p1 = polar(a1, r);
    return `M ${p0.x} ${p0.y} A ${r} ${r} 0 0 1 ${p1.x} ${p1.y}`;
  };
  const lowerArc = (r) => {
    const a0 = 210, a1 = 330;
    const p0 = polar(a0, r), p1 = polar(a1, r);
    return `M ${p0.x} ${p0.y} A ${r} ${r} 0 0 0 ${p1.x} ${p1.y}`;
  };

  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";
  const GOLD = "#C9A95C";
  const GOLD_BRIGHT = "#E6C87C";

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 300 300" className="w-full max-w-[320px]">
        <defs>
          {/* Hammered copper rim */}
          <radialGradient id="copperGrad" cx="50%" cy="42%" r="62%">
            <stop offset="0%" stopColor="#C97A52" />
            <stop offset="45%" stopColor="#A66345" />
            <stop offset="80%" stopColor="#7D4B33" />
            <stop offset="100%" stopColor="#5C3522" />
          </radialGradient>
          {/* Teal oxidation ring */}
          <radialGradient id="tealGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4A8278" />
            <stop offset="60%" stopColor="#37685D" />
            <stop offset="100%" stopColor="#274A42" />
          </radialGradient>
          {/* Deep maroon face */}
          <radialGradient id="maroonGrad" cx="50%" cy="40%" r="70%">
            <stop offset="0%" stopColor="#7D1218" />
            <stop offset="55%" stopColor="#6D0D15" />
            <stop offset="100%" stopColor="#4A080D" />
          </radialGradient>
          {/* Brass hub */}
          <radialGradient id="brassHub" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#F0D89A" />
            <stop offset="50%" stopColor="#C9A95C" />
            <stop offset="100%" stopColor="#8A6D33" />
          </radialGradient>
          {/* Needle */}
          <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#E6C87C" />
            <stop offset="40%" stopColor="#C9A95C" />
            <stop offset="100%" stopColor="#8A6D33" />
          </linearGradient>
          {/* Copper hammered texture overlay */}
          <filter id="hammered" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="n" />
            <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.18 0" result="t" />
            <feComposite in="t" in2="SourceGraphic" operator="in" result="tt" />
            <feMerge>
              <feMergeNode in="SourceGraphic" />
              <feMergeNode in="tt" />
            </feMerge>
          </filter>
          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.6" floodColor="#1a0a0a" floodOpacity="0.45" />
          </filter>
          <filter id="needleShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1.6" stdDeviation="1.3" floodColor="#1a0a0a" floodOpacity="0.55" />
          </filter>
          <clipPath id="faceClip">
            <circle cx={cx} cy={cy} r={rFace} />
          </clipPath>
        </defs>

        {/* Outer hammered copper rim */}
        <circle cx={cx} cy={cy} r={rOuter} fill="url(#copperGrad)" filter="url(#hammered)" />
        {/* Copper rim inner bevel */}
        <circle cx={cx} cy={cy} r={rOuter - 2} fill="none" stroke="#5C3522" strokeWidth="1.2" opacity="0.7" />
        <circle cx={cx} cy={cy} r={rOuter - 6} fill="none" stroke="#D48A66" strokeWidth="0.8" opacity="0.4" />

        {/* Teal oxidation ring */}
        <circle cx={cx} cy={cy} r={rTeal} fill="url(#tealGrad)" />
        <circle cx={cx} cy={cy} r={rTealIn} fill="url(#maroonGrad)" />

        {/* Teal ring inner/outer edges */}
        <circle cx={cx} cy={cy} r={rTeal} fill="none" stroke="#274A42" strokeWidth="0.8" opacity="0.6" />
        <circle cx={cx} cy={cy} r={rTealIn} fill="none" stroke="#274A42" strokeWidth="0.8" opacity="0.6" />

        {/* Maroon face inner shadow */}
        <circle cx={cx} cy={cy} r={rFace} fill="none" stroke="#2a0508" strokeWidth="1.4" opacity="0.5" />
        <circle cx={cx} cy={cy} r={rFace - 2} fill="none" stroke="#8a1a20" strokeWidth="0.6" opacity="0.4" />
        <circle cx={cx} cy={cy} r={rInner} fill="none" stroke="#8a1a20" strokeWidth="0.8" opacity="0.5" />

        {/* Engraved upper arc text */}
        <text fill={GOLD} opacity="0.92" style={{ fontSize: 9, fontWeight: 700, letterSpacing: 3, fontFamily: SERIF }}>
          <textPath href="#upperPath" startOffset="50%" textAnchor="middle">DECEIT · INDEX</textPath>
        </text>
        <path id="upperPath" d={upperArc(108)} fill="none" />

        {/* Engraved lower arc text */}
        <text fill={GOLD} opacity="0.92" style={{ fontSize: 7.5, fontWeight: 700, letterSpacing: 2.4, fontFamily: SERIF }}>
          <textPath href="#lowerPath" startOffset="50%" textAnchor="middle">THIS IS WHERE YOU HEAL</textPath>
        </text>
        <path id="lowerPath" d={lowerArc(108)} fill="none" />

        {/* Tick ring */}
        <g clipPath="url(#faceClip)">
          {ticks.map((t) => {
            const a = angleFor(t);
            const major = t % 15 === 0;
            const outer = polar(a, rRing);
            const inner = polar(a, major ? rRing - 12 : rRing - 6);
            return (
              <line
                key={t}
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke={major ? GOLD_BRIGHT : "#8a6d33"}
                strokeWidth={major ? 2 : 1}
                strokeLinecap="round"
                opacity={major ? 0.95 : 0.55}
              />
            );
          })}
        </g>

        {/* Planetary / elemental glyphs around the rim */}
        {glyphs.map((g, i) => {
          const p = polar(g.angle, rGlyph);
          return (
            <g key={i} transform={`translate(${p.x},${p.y})`}>
              <circle r="7.5" fill="#4A080D" stroke={GOLD} strokeWidth="0.9" opacity="0.9" />
              <text
                x="0"
                y="0"
                textAnchor="middle"
                dominantBaseline="central"
                fill={GOLD_BRIGHT}
                style={{ fontSize: 10, fontFamily: SERIF }}
                opacity="0.95"
              >
                {g.char}
              </text>
            </g>
          );
        })}

        {/* Hand-drawn ink numerals */}
        {[0, 30, 60, 90].map((t) => {
          const p = polar(angleFor(t), rNums);
          const fs = { fontSize: 16, fontWeight: 700, fontFamily: SERIF };
          return (
            <g key={t}>
              <text x={p.x} y={p.y + 0.8} textAnchor="middle" dominantBaseline="middle" fill="#3a0508" opacity="0.5" style={fs}>
                {t}
              </text>
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fill={GOLD_BRIGHT} style={fs}>
                {t}
              </text>
            </g>
          );
        })}

        {/* Zone tint arcs inside the numerals */}
        {[
          { from: 0, to: 30, color: "#10b981" },
          { from: 30, to: 60, color: "#d97706" },
          { from: 60, to: 90, color: "#c42626" },
        ].map((z, i) => (
          <path
            key={i}
            d={arcPath(angleFor(z.from), angleFor(z.to), rZone)}
            fill="none"
            stroke={z.color}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.55"
          />
        ))}

        {/* Needle — slender brass blade with crimson tip, overshoots then settles */}
        <motion.g
          initial={false}
          animate={{ rotate: needleRotation }}
          style={{ originX: `${cx}px`, originY: `${cy}px` }}
          transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
          filter="url(#needleShadow)"
        >
          {/* Counterweight (tail) */}
          <circle cx={polar(BASE, -24).x} cy={polar(BASE, -24).y} r="3.6" fill="#8A6D33" stroke="#5C3522" strokeWidth="0.5" />
          {/* Slender needle body */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE + 3.5, 10).x} ${polar(BASE + 3.5, 10).y} L ${polar(BASE, -16).x} ${polar(BASE, -16).y} L ${polar(BASE - 3.5, 10).x} ${polar(BASE - 3.5, 10).y} Z`}
            fill="url(#needleGrad)"
            stroke="#5C3522"
            strokeWidth="0.5"
          />
          {/* Crimson tip accent */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE + 1.8, 12).x} ${polar(BASE + 1.8, 12).y} L ${polar(BASE - 1.8, 12).x} ${polar(BASE - 1.8, 12).y} Z`}
            fill={accent}
          />
          {/* Polished shine along the needle */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE, -16).x} ${polar(BASE, -16).y}`}
            stroke="#F0D89A"
            strokeWidth="1.2"
            strokeLinecap="round"
            opacity="0.6"
          />
        </motion.g>

        {/* Hub — radiant brass sunburst */}
        <g filter="url(#softShadow)">
          {/* 16 sunburst rays */}
          {Array.from({ length: 16 }, (_, j) => j * 22.5).map((a) => {
            const rad = (a * Math.PI) / 180;
            return (
              <line
                key={a}
                x1={cx + 12 * Math.cos(rad)}
                y1={cy - 12 * Math.sin(rad)}
                x2={cx + 18 * Math.cos(rad)}
                y2={cy - 18 * Math.sin(rad)}
                stroke={GOLD}
                strokeWidth="1.4"
                opacity="0.9"
              />
            );
          })}
          <circle cx={cx} cy={cy} r="12" fill="url(#brassHub)" stroke="#5C3522" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="8" fill="none" stroke={GOLD_BRIGHT} strokeWidth="0.6" opacity="0.7" />
          <circle cx={cx} cy={cy} r="3.2" fill="#4A080D" />
          <circle cx={cx - 1.3} cy={cy - 1.5} r="1.4" fill="#F0D89A" opacity="0.7" />
        </g>

        {/* Glass specular sheen over the face */}
        <radialGradient id="glassSheen" cx="32%" cy="24%" r="55%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.18" />
          <stop offset="45%" stopColor="#ffffff" stopOpacity="0.04" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
        <circle cx={cx} cy={cy} r={rFace} fill="url(#glassSheen)" pointerEvents="none" />
      </svg>

      <div className="-mt-1 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <motion.span
            key={display}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 62, damping: 9 }}
            className="text-5xl font-extrabold tracking-tighter"
            style={{ fontFamily: SERIF, color: "#C9A95C" }}
          >
            {display}
          </motion.span>
          <span className="text-sm font-bold" style={{ color: "#8A6D33" }}>/ 90</span>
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