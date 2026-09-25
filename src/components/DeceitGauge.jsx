import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Compass-dial deceit meter.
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
  const rFace = 120;   // brass ring outer — wider for astrolabe detail
  const rInnerFace = 100; // parchment face edge (inner circle, unchanged)
  const rRing = 95;    // tick ring
  const rNums = 76;     // numerals
  const rInner = 60;    // inner face edge
  const rZone = 50;     // zone arcs just inside numerals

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

  // Decorative screws at 45° offsets on the brass ring.
  const screws = [45, 135, 225, 315].map((a) => polar(a, rFace - 3));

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
          <radialGradient id="faceGrad" cx="50%" cy="36%" r="78%">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="60%" stopColor="#f6efdc" />
            <stop offset="100%" stopColor="#e6dac0" />
          </radialGradient>
          <linearGradient id="brassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fbe7a8" />
            <stop offset="18%" stopColor="#e8c878" />
            <stop offset="42%" stopColor="#caa84c" />
            <stop offset="68%" stopColor="#9a7a28" />
            <stop offset="88%" stopColor="#7d5d1c" />
            <stop offset="100%" stopColor="#5e4416" />
          </linearGradient>
          <linearGradient id="brassInner" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#5e4416" />
            <stop offset="40%" stopColor="#a07f2c" />
            <stop offset="70%" stopColor="#d9b25e" />
            <stop offset="100%" stopColor="#fbe7a8" />
          </linearGradient>
          <linearGradient id="brassShine" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#fff6d8" stopOpacity="0" />
            <stop offset="42%" stopColor="#fff6d8" stopOpacity="0.7" />
            <stop offset="58%" stopColor="#fff6d8" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#fff6d8" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="brassAged" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e8c878" />
            <stop offset="22%" stopColor="#c9a648" />
            <stop offset="50%" stopColor="#a8842c" />
            <stop offset="78%" stopColor="#7d5d1c" />
            <stop offset="100%" stopColor="#4a3612" />
          </linearGradient>
          <radialGradient id="hubGrad" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#7a6638" />
            <stop offset="55%" stopColor="#3a2f1c" />
            <stop offset="100%" stopColor="#1c160a" />
          </radialGradient>
          <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#6a5630" />
            <stop offset="32%" stopColor="#2c2410" />
            <stop offset="68%" stopColor="#120c06" />
            <stop offset="100%" stopColor="#3a2f1c" />
          </linearGradient>
          <linearGradient id="needleShine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fff6d8" stopOpacity="0" />
            <stop offset="50%" stopColor="#fff6d8" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#fff6d8" stopOpacity="0" />
          </linearGradient>
          <radialGradient id="glassSheen" cx="32%" cy="26%" r="55%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="45%" stopColor="#ffffff" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2.4" floodColor="#1c160a" floodOpacity="0.32" />
          </filter>
          <filter id="needleShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1.6" stdDeviation="1.3" floodColor="#1c160a" floodOpacity="0.5" />
          </filter>
          <clipPath id="faceClip">
            <circle cx={cx} cy={cy} r={rInnerFace} />
          </clipPath>
          <clipPath id="logoClip">
            <circle cx="0" cy="0" r="7" />
          </clipPath>
        </defs>

        {/* Outer dark rim for depth */}
        <circle cx={cx} cy={cy} r={rFace} fill="#2a2114" filter="url(#softShadow)" />
        {/* Aged-brass body */}
        <circle cx={cx} cy={cy} r={rFace - 1} fill="url(#brassAged)" />
        {/* Outer engraved star-chart ring — fine graduations every 2° */}
        <g stroke="#5e4416" strokeWidth="0.7" opacity="0.6">
          {Array.from({ length: 180 }, (_, i) => i * 2).map((a) => {
            const o = polar(a, rFace - 0.5);
            const major = a % 10 === 0;
            const inn = polar(a, major ? rFace - 5 : rFace - 2.5);
            return <line key={a} x1={o.x} y1={o.y} x2={inn.x} y2={inn.y} />;
          })}
        </g>
        {/* Engraved star markers at every 30° */}
        {Array.from({ length: 12 }, (_, i) => i * 30).map((a) => {
          const p = polar(a, rFace - 8);
          return (
            <g key={`star${a}`} transform={`translate(${p.x},${p.y})`} opacity="0.9">
              <path d="M0 -3 L0.8 -0.8 L3 0 L0.8 0.8 L0 3 L-0.8 0.8 L-3 0 L-0.8 -0.8 Z" fill="#3a2f1c" />
            </g>
          );
        })}
        {/* Engraved ring line */}
        <circle cx={cx} cy={cy} r={rFace - 11} fill="none" stroke="#5e4416" strokeWidth="0.6" opacity="0.5" />
        {/* Recessed groove with verdigris patina */}
        <circle cx={cx} cy={cy} r={rFace - 16} fill="none" stroke="#3f6b5a" strokeWidth="1.6" opacity="0.55" />
        <circle cx={cx} cy={cy} r={rFace - 16} fill="none" stroke="#1c160a" strokeWidth="0.5" opacity="0.4" />
        {/* Bevel: dark inner edge + bright inner ring */}
        <circle cx={cx} cy={cy} r={rInnerFace + 2} fill="none" stroke="#3a2f1c" strokeWidth="1.4" opacity="0.7" />
        <circle cx={cx} cy={cy} r={rInnerFace + 0.5} fill="none" stroke="url(#brassInner)" strokeWidth="2.6" opacity="0.95" />
        {/* Diagonal shine band across the brass */}
        <circle cx={cx} cy={cy} r={rFace - 1} fill="url(#brassShine)" opacity="0.4" />
        {/* Parchment face */}
        <circle cx={cx} cy={cy} r={rInnerFace} fill="url(#faceGrad)" />
        {/* Inner face shadow + brass bezel for depth */}
        <circle cx={cx} cy={cy} r={rInnerFace - 1} fill="none" stroke="#3a2f1c" strokeWidth="1.5" opacity="0.45" />
        <circle cx={cx} cy={cy} r={rInnerFace - 2.5} fill="none" stroke="#e8c878" strokeWidth="0.8" opacity="0.5" />
        <circle cx={cx} cy={cy} r={rInner} fill="none" stroke="#cdbf9f" strokeWidth="1" opacity="0.8" />

        {/* Ornate engraved sun medallions at the cardinal points */}
        {screws.map((s, i) => (
          <g key={i}>
            <circle cx={s.x} cy={s.y} r="4" fill="#3a2f1c" />
            <circle cx={s.x} cy={s.y} r="3.4" fill="none" stroke="url(#brassInner)" strokeWidth="0.8" />
            {Array.from({ length: 8 }, (_, j) => j * 45).map((a) => {
              const rad = (a * Math.PI) / 180;
              return (
                <line
                  key={a}
                  x1={s.x + 2.4 * Math.cos(rad)}
                  y1={s.y - 2.4 * Math.sin(rad)}
                  x2={s.x + 3.6 * Math.cos(rad)}
                  y2={s.y - 3.6 * Math.sin(rad)}
                  stroke="#7d5d1c"
                  strokeWidth="0.6"
                  opacity="0.7"
                />
              );
            })}
            <circle cx={s.x} cy={s.y} r="1.4" fill="#e8c878" opacity="0.8" />
          </g>
        ))}

        {/* Engraved maker's arc text */}
        <text fill="#6b5a3a" opacity="0.7" style={{ fontSize: 7, fontWeight: 700, letterSpacing: 2, fontFamily: "ui-serif, Georgia, serif" }}>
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
                stroke={major ? "#2c2410" : "#8a7a5a"}
                strokeWidth={major ? 2 : 1}
                strokeLinecap="round"
                opacity={major ? 0.95 : 0.5}
              />
            );
          })}
        </g>

        {/* Engraved numerals — old-school serif with cut highlight */}
        {[0, 30, 60, 90].map((t) => {
          const p = polar(angleFor(t), rNums);
          const fs = { fontSize: 14, fontWeight: 700, fontFamily: "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif" };
          return (
            <g key={t}>
              <text x={p.x} y={p.y + 0.7} textAnchor="middle" dominantBaseline="middle" fill="#f3e6c4" opacity="0.55" style={fs}>
                {t}
              </text>
              <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fill="#2c2410" style={fs}>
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
        <text fill="#6b5a3a" opacity="0.7" style={{ fontSize: 7, fontWeight: 700, letterSpacing: 2, fontFamily: "ui-serif, Georgia, serif" }}>
          <textPath href="#healPath" startOffset="50%" textAnchor="middle">THIS IS WHERE YOU HEAL</textPath>
        </text>

        {/* Truth end — heart medallion (0) */}
        <g transform={`translate(${polar(angleFor(0), rRing + 13).x}, ${polar(angleFor(0), rRing + 13).y})`} filter="url(#softShadow)">
          <circle r="8.5" fill="#fffdf6" stroke="#10b981" strokeWidth="1.5" />
          <path
            d="M0 3 C -3.4 0.3, -3.4 -2.5, -1.3 -3.3 C -0.3 -3.7, 0 -2.5, 0 -1.7 C 0 -2.5, 0.3 -3.7, 1.3 -3.3 C 3.4 -2.5, 3.4 0.3, 0 3 Z"
            fill="#10b981"
          />
        </g>

        {/* Deceit end — logo medallion (90) */}
        <g transform={`translate(${polar(angleFor(90), rRing + 13).x}, ${polar(angleFor(90), rRing + 13).y})`} filter="url(#softShadow)">
          <circle r="8.5" fill="#fffdf6" stroke="#e11d48" strokeWidth="1.5" />
          <image
            href="https://media.base44.com/images/public/6aafd5c24c489833c29eef62/672fec1de_generated_image.png"
            x="-7"
            y="-7"
            width="14"
            height="14"
            clipPath="url(#logoClip)"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>

        {/* Needle — diamond shape with crimson tip, overshoots then settles */}
        <motion.g
          initial={false}
          animate={{ rotate: needleRotation }}
          style={{ originX: `${cx}px`, originY: `${cy}px` }}
          transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
          filter="url(#needleShadow)"
        >
          {/* Counterweight (tail) */}
          <circle cx={polar(BASE, -22).x} cy={polar(BASE, -22).y} r="3.4" fill="#3a2f1c" />
          {/* Diamond needle body */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE + 4, 8).x} ${polar(BASE + 4, 8).y} L ${polar(BASE, -14).x} ${polar(BASE, -14).y} L ${polar(BASE - 4, 8).x} ${polar(BASE - 4, 8).y} Z`}
            fill="url(#needleGrad)"
          />
          {/* Crimson tip accent */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE + 2, 10).x} ${polar(BASE + 2, 10).y} L ${polar(BASE - 2, 10).x} ${polar(BASE - 2, 10).y} Z`}
            fill={accent}
          />
          {/* Polished shine along the needle */}
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE, -14).x} ${polar(BASE, -14).y}`}
            stroke="url(#needleShine)"
            strokeWidth="1.5"
            strokeLinecap="round"
            opacity="0.75"
          />
        </motion.g>

        {/* Hub */}
        <circle cx={cx} cy={cy} r="13" fill="url(#hubGrad)" stroke="#1c160a" strokeWidth="1.2" filter="url(#softShadow)" />
        <circle cx={cx} cy={cy} r="9" fill="url(#brassGrad)" stroke="#5e4416" strokeWidth="0.6" />
        <circle cx={cx} cy={cy} r="3.4" fill="#1c160a" />
        <circle cx={cx - 1.4} cy={cy - 1.6} r="1.6" fill="#fff6d8" opacity="0.7" />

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