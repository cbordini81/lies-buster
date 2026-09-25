import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Tarot-card dial deceit meter.
// 0 = completely truthful (bottom-left), 90 = absolute deceit (bottom-right).
// The needle sweeps a 270° arc and overshoots slightly before settling.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  // Geometry
  const cx = 124;
  const cy = 124;
  const rFace = 120;      // outer gilded rim
  const rGlyph = 113;      // zodiac glyph medallions ring
  const rInnerFace = 100; // parchment face edge
  const rRing = 95;       // tick ring
  const rNums = 76;       // numerals
  const rInner = 60;      // inner face edge
  const rZone = 50;       // zone arcs just inside numerals

  // Scale arc: 225° (bottom-left) clockwise over 270° to -45° (bottom-right).
  const START = 225;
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
  const tip = polar(BASE, rInner - 4);

  const label = display < 30 ? "Truthful" : display < 60 ? "Uncertain" : "Deceitful";
  const labelColor = display < 30 ? "text-emerald-700" : display < 60 ? "text-amber-700" : "text-rose-700";
  const accent = display < 30 ? "#059669" : display < 60 ? "#d97706" : "#e11d48";

  // Tick stops: major every 15, minor every 3.
  const ticks = Array.from({ length: 31 }, (_, i) => i * 3);

  // Twelve zodiac glyph medallions around the rim (every 30°).
  const glyphs = Array.from({ length: 12 }, (_, i) => i * 30);

  // Engraved maker's arc text along the top of the face.
  const makerArc = (r) => {
    const a0 = 150, a1 = 30;
    const p0 = polar(a0, r), p1 = polar(a1, r);
    return `M ${p0.x} ${p0.y} A ${r} ${r} 0 0 1 ${p1.x} ${p1.y}`;
  };

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 248 248" className="w-full max-w-[300px]">
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="38%" r="80%">
            <stop offset="0%" stopColor="#efe3c8" />
            <stop offset="55%" stopColor="#e3d4b0" />
            <stop offset="100%" stopColor="#cdb88e" />
          </radialGradient>
          <linearGradient id="goldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#f4d98a" />
            <stop offset="40%" stopColor="#c9a648" />
            <stop offset="70%" stopColor="#9a7a28" />
            <stop offset="100%" stopColor="#6e521a" />
          </linearGradient>
          <linearGradient id="goldInner" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6e521a" />
            <stop offset="45%" stopColor="#b8902f" />
            <stop offset="75%" stopColor="#e4c46a" />
            <stop offset="100%" stopColor="#f4d98a" />
          </linearGradient>
          <linearGradient id="goldShine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff4cf" stopOpacity="0" />
            <stop offset="42%" stopColor="#fff4cf" stopOpacity="0.65" />
            <stop offset="58%" stopColor="#fff4cf" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fff4cf" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="hubSun" cx="50%" cy="42%" r="70%">
            <stop offset="0%" stopColor="#f4d98a" />
            <stop offset="55%" stopColor="#c9a648" />
            <stop offset="100%" stopColor="#6e521a" />
          </radialGradient>
          <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5a4a8a" />
            <stop offset="35%" stopColor="#2a2148" />
            <stop offset="70%" stopColor="#160f28" />
            <stop offset="100%" stopColor="#3a2f5c" />
          </linearGradient>
          <linearGradient id="needleShine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4c4f0" stopOpacity="0" />
            <stop offset="50%" stopColor="#d4c4f0" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#d4c4f0" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="glassSheen" cx="32%" cy="26%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#160f28" floodOpacity="0.35" />
          </filter>
          <filter id="needleShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1.6" stdDeviation="1.3" floodColor="#160f28" floodOpacity="0.5" />
          </filter>
          <clipPath id="faceClip">
            <circle cx={cx} cy={cy} r={rInnerFace} />
          </clipPath>
        </defs>

        {/* Dark outer aura for depth */}
        <circle cx={cx} cy={cy} r={rFace} fill="#1a1428" filter="url(#softShadow)" />
        {/* Thin gilded rim */}
        <circle cx={cx} cy={cy} r={rFace - 1} fill="url(#goldGrad)" />
        {/* Inner gilded bevel */}
        <circle cx={cx} cy={cy} r={rFace - 5} fill="none" stroke="#3a2f5c" strokeWidth="1" opacity="0.5" />
        <circle cx={cx} cy={cy} r={rFace - 6.5} fill="none" stroke="url(#goldInner)" strokeWidth="2.2" opacity="0.95" />
        {/* Diagonal gilded shine */}
        <circle cx={cx} cy={cy} r={rFace - 1} fill="url(#goldShine)" opacity="0.4" />

        {/* Twelve zodiac glyph medallions around the rim */}
        {glyphs.map((a) => {
          const p = polar(a, rGlyph);
          return (
            <g key={`g${a}`} transform={`translate(${p.x},${p.y})`}>
              <circle r="4.6" fill="#1a1428" stroke="#c9a648" strokeWidth="0.8" />
              <circle r="3.4" fill="none" stroke="#e4c46a" strokeWidth="0.5" opacity="0.7" />
              {/* tiny engraved glyph — a simple mystical mark */}
              <path
                d="M0 -2 L0.5 -0.5 L2 0 L0.5 0.5 L0 2 L-0.5 0.5 L-2 0 L-0.5 -0.5 Z"
                fill="#c9a648"
                opacity="0.85"
              />
            </g>
          );
        })}

        {/* Aged-parchment face */}
        <circle cx={cx} cy={cy} r={rInnerFace} fill="url(#faceGrad)" />
        {/* Inner face shadow + gilded bezel for depth */}
        <circle cx={cx} cy={cy} r={rInnerFace - 1} fill="none" stroke="#3a2f5c" strokeWidth="1.4" opacity="0.4" />
        <circle cx={cx} cy={cy} r={rInnerFace - 2.5} fill="none" stroke="#c9a648" strokeWidth="0.7" opacity="0.5" />
        <circle cx={cx} cy={cy} r={rInner} fill="none" stroke="#b8a878" strokeWidth="1" opacity="0.7" />

        {/* Engraved maker's arc text */}
        <text fill="#5a4a2a" opacity="0.75" style={{ fontSize: 7, fontWeight: 700, letterSpacing: 2, fontFamily: "ui-serif, Georgia, serif" }}>
          <textPath href="#makerPath" startOffset="50%" textAnchor="middle">DECEIT · INDEX</textPath>
        </text>
        <path id="makerPath" d={makerArc(94)} fill="none" />

        {/* Tick ring */}
        <g clipPath="url(#faceClip)">
          {ticks.map((t) => {
            const a = angleFor(t);
            const major = t % 15 === 0;
            const outer = polar(a, rRing);
            const inner = polar(a, major ? rRing - 11 : rRing - 5);
            return (
              <line
                key={t}
                x1={outer.x}
                y1={outer.y}
                x2={inner.x}
                y2={inner.y}
                stroke={major ? "#2a2148" : "#7a6a4a"}
                strokeWidth={major ? 2 : 1}
                strokeLinecap="round"
                opacity={major ? 0.95 : 0.5}
              />
            );
          })}
        </g>

        {/* Hand-drawn ink numerals — old-school serif with cut highlight */}
        {[0, 30, 60, 90].map((t) => {
          const p = polar(angleFor(t), rNums);
          const fs = { fontSize: 14, fontWeight: 700, fontFamily: "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif" };
          return (
            <g key={t}>
              <text x={p.x} y={p.y + 0.7} textAnchor="middle" dominantBaseline="middle" fill="#e4c46a" opacity="0.45" style={fs}>
                {t}
              </text>
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fill="#2a2148" style={fs}>
                {t}
              </text>
            </g>
          );
        })}

        {/* Zone tint arcs inside the numerals */}
        {[
          { from: 0, to: 30, color: "#10b981" },
          { from: 30, to: 60, color: "#d97706" },
          { from: 60, to: 90, color: "#f43f5e" },
        ].map((z, i) => (
          <path
            key={i}
            d={arcPath(angleFor(z.from), angleFor(z.to), rZone)}
            fill="none"
            stroke={z.color}
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.5"
          />
        ))}

        {/* Healing text in the bottom gap between 90 and 0 */}
        <path id="healPath" d={`M ${polar(225, 94).x} ${polar(225, 94).y} A 94 94 0 0 0 ${polar(315, 94).x} ${polar(315, 94).y}`} fill="none" />
        <text fill="#5a4a2a" opacity="0.75" style={{ fontSize: 7, fontWeight: 700, letterSpacing: 2, fontFamily: "ui-serif, Georgia, serif" }}>
          <textPath href="#healPath" startOffset="50%" textAnchor="middle">THIS IS WHERE YOU HEAL</textPath>
        </text>

        {/* Truth end — radiant sun medallion (0) */}
        <g transform={`translate(${polar(angleFor(0), rRing + 13).x}, ${polar(angleFor(0), rRing + 13).y})`} filter="url(#softShadow)">
          <circle r="8.5" fill="#1a1428" stroke="#c9a648" strokeWidth="1.4" />
          {/* sun rays */}
          {Array.from({ length: 8 }, (_, j) => j * 45).map((a) => {
            const rad = (a * Math.PI) / 180;
            return (
              <line
                key={a}
                x1={3 * Math.cos(rad)}
                y1={-3 * Math.sin(rad)}
                x2={5 * Math.cos(rad)}
                y2={-5 * Math.sin(rad)}
                stroke="#e4c46a"
                strokeWidth="0.9"
                opacity="0.85"
              />
            );
          })}
          <circle r="3" fill="url(#hubSun)" />
        </g>

        {/* Deceit end — crescent moon medallion (90) */}
        <g transform={`translate(${polar(angleFor(90), rRing + 13).x}, ${polar(angleFor(90), rRing + 13).y})`} filter="url(#softShadow)">
          <circle r="8.5" fill="#1a1428" stroke="#c9a648" strokeWidth="1.4" />
          <path
            d="M2.4 -3.6 A 4.2 4.2 0 1 0 2.4 3.6 A 3.3 3.3 0 1 1 2.4 -3.6 Z"
            fill="#e4c46a"
          />
        </g>

        {/* Needle — slender crescent-moon blade, overshoots then settles */}
        <motion.g
          initial={false}
          animate={{ rotate: needleRotation }}
          style={{ originX: `${cx}px`, originY: `${cy}px` }}
          transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
          filter="url(#needleShadow)"
        >
          {/* Counterweight (tail) — small crescent */}
          <circle cx={polar(BASE, -22).x} cy={polar(BASE, -22).y} r="3.4" fill="#2a2148" />
          {/* Slender needle body */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE + 3, 8).x} ${polar(BASE + 3, 8).y} L ${polar(BASE, -14).x} ${polar(BASE, -14).y} L ${polar(BASE - 3, 8).x} ${polar(BASE - 3, 8).y} Z`}
            fill="url(#needleGrad)"
          />
          {/* Crimson tip accent */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE + 1.6, 10).x} ${polar(BASE + 1.6, 10).y} L ${polar(BASE - 1.6, 10).x} ${polar(BASE - 1.6, 10).y} Z`}
            fill={accent}
          />
          {/* Polished shine along the needle */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE, -14).x} ${polar(BASE, -14).y}`}
            stroke="url(#needleShine)"
            strokeWidth="1.4"
            strokeLinecap="round"
            opacity="0.7"
          />
        </motion.g>

        {/* Hub — radiant sun motif */}
        <g filter="url(#softShadow)">
          {/* outer rays */}
          {Array.from({ length: 12 }, (_, j) => j * 30).map((a) => {
            const rad = (a * Math.PI) / 180;
            return (
              <line
                key={a}
                x1={cx + 11 * Math.cos(rad)}
                y1={cy - 11 * Math.sin(rad)}
                x2={cx + 15 * Math.cos(rad)}
                y2={cy - 15 * Math.sin(rad)}
                stroke="#c9a648"
                strokeWidth="1.1"
                opacity="0.85"
              />
            );
          })}
          <circle cx={cx} cy={cy} r="10" fill="url(#hubSun)" stroke="#3a2f5c" strokeWidth="1" />
          <circle cx={cx} cy={cy} r="6.5" fill="none" stroke="#e4c46a" strokeWidth="0.6" opacity="0.8" />
          <circle cx={cx} cy={cy} r="2.8" fill="#1a1428" />
          <circle cx={cx - 1.2} cy={cy - 1.4} r="1.3" fill="#f4d98a" opacity="0.7" />
        </g>

        {/* Glass specular sheen over the whole face */}
        <circle cx={cx} cy={cy} r={rInnerFace} fill="url(#glassSheen)" pointerEvents="none" />
      </svg>

      <div className="-mt-2 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <motion.span
            key={display}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 62, damping: 9 }}
            className="text-5xl font-extrabold tracking-tighter text-slate-900"
            style={{ fontFamily: "ui-serif, Georgia, serif" }}
          >
            {display}
          </motion.span>
          <span className="text-sm font-bold text-slate-400">/ 90</span>
        </div>
        <p className={`text-sm font-bold mt-0.5 uppercase tracking-wider ${labelColor}`}>{label}</p>
      </div>
    </div>
  );
}