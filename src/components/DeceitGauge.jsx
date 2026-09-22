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
  const cx = 120;
  const cy = 120;
  const rFace = 108;       // brass ring outer
  const rRing = 96;        // tick ring
  const rNums = 78;        // numerals
  const rInner = 62;       // inner face edge

  // Scale arc: 225° (bottom-left) clockwise over 270° to -45° (bottom-right).
  const START = 225;
  const SWEEP = 270;
  const angleFor = (v) => START - (v / MAX) * SWEEP;

  const polar = (angle, radius) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
  };

  // Needle drawn pointing straight up (base 90°); rotation moves it to the target.
  const BASE = 90;
  const needleRotation = BASE - angleFor(display);
  const tip = polar(BASE, rInner - 6);
  const tail = polar(BASE, -26); // counterweight extends past center

  const label = display < 30 ? "Truthful" : display < 60 ? "Uncertain" : "Deceitful";
  const labelColor = display < 30 ? "text-emerald-700" : display < 60 ? "text-amber-700" : "text-rose-700";
  const accent = display < 30 ? "#059669" : display < 60 ? "#d97706" : "#e11d48";

  // Tick stops: major every 15, minor every 3.
  const ticks = Array.from({ length: 31 }, (_, i) => i * 3);

  return (
    <div className="flex flex-col items-center">
      <svg viewBox="0 0 240 240" className="w-full max-w-[280px]">
        <defs>
          <radialGradient id="faceGrad" cx="50%" cy="38%" r="75%">
            <stop offset="0%" stopColor="#fffdf6" />
            <stop offset="65%" stopColor="#f7f1e3" />
            <stop offset="100%" stopColor="#ece2cc" />
          </radialGradient>
          <linearGradient id="brassGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#e8c878" />
            <stop offset="40%" stopColor="#c9a44a" />
            <stop offset="70%" stopColor="#a8842f" />
            <stop offset="100%" stopColor="#8a6a22" />
          </linearGradient>
          <radialGradient id="hubGrad" cx="35%" cy="30%" r="80%">
            <stop offset="0%" stopColor="#6b5a3a" />
            <stop offset="60%" stopColor="#3a2f1c" />
            <stop offset="100%" stopColor="#1c160a" />
          </radialGradient>
          <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1c160a" />
            <stop offset="100%" stopColor="#0a0805" />
          </linearGradient>
          <filter id="softShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#1c160a" floodOpacity="0.3" />
          </filter>
          <filter id="needleShadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="1.5" stdDeviation="1.2" floodColor="#1c160a" floodOpacity="0.45" />
          </filter>
          <clipPath id="logoClip">
            <circle cx="0" cy="0" r="7.5" />
          </clipPath>
        </defs>

        {/* Outer brass ring */}
        <circle cx={cx} cy={cy} r={rFace} fill="url(#brassGrad)" filter="url(#softShadow)" />
        <circle cx={cx} cy={cy} r={rFace - 4} fill="none" stroke="#8a6a22" strokeWidth="1" opacity="0.5" />
        {/* Parchment face */}
        <circle cx={cx} cy={cy} r={rFace - 8} fill="url(#faceGrad)" />
        <circle cx={cx} cy={cy} r={rInner} fill="none" stroke="#d8cdb4" strokeWidth="1" opacity="0.7" />

        {/* Tick ring */}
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
              stroke={major ? "#3a2f1c" : "#8a7a5a"}
              strokeWidth={major ? 2 : 1}
              strokeLinecap="round"
              opacity={major ? 0.95 : 0.55}
            />
          );
        })}

        {/* Engraved numerals */}
        {[0, 30, 60, 90].map((t) => {
          const p = polar(angleFor(t), rNums);
          return (
            <text
              key={t}
              x={p.x}
              y={p.y}
              textAnchor="middle"
              dominantBaseline="middle"
              fill="#3a2f1c"
              style={{ fontSize: 13, fontWeight: 700, fontFamily: "ui-serif, Georgia, serif" }}
            >
              {t}
            </text>
          );
        })}

        {/* Zone tint arcs (subtle) */}
        {[
          { from: 0, to: 30, color: "#10b981" },
          { from: 30, to: 60, color: "#f59e0b" },
          { from: 60, to: 90, color: "#f43f5e" },
        ].map((z, i) => {
          const a0 = angleFor(z.from);
          const a1 = angleFor(z.to);
          const p0 = polar(a0, rRing + 5);
          const p1 = polar(a1, rRing + 5);
          const large = Math.abs(a0 - a1) > 180 ? 1 : 0;
          const sweep = a0 > a1 ? 1 : 0;
          return (
            <path
              key={i}
              d={`M ${p0.x} ${p0.y} A ${rRing + 5} ${rRing + 5} 0 ${large} ${sweep} ${p1.x} ${p1.y}`}
              fill="none"
              stroke={z.color}
              strokeWidth="3"
              strokeLinecap="round"
              opacity="0.55"
            />
          );
        })}

        {/* Truth end — heart medallion (0) */}
        <g transform={`translate(${polar(angleFor(0), rRing + 14).x}, ${polar(angleFor(0), rRing + 14).y})`} filter="url(#softShadow)">
          <circle r="9" fill="#fffdf6" stroke="#10b981" strokeWidth="1.6" />
          <path
            d="M0 3.2 C -3.6 0.4, -3.6 -2.6, -1.4 -3.4 C -0.3 -3.8, 0 -2.6, 0 -1.8 C 0 -2.6, 0.3 -3.8, 1.4 -3.4 C 3.6 -2.6, 3.6 0.4, 0 3.2 Z"
            fill="#10b981"
          />
        </g>

        {/* Deceit end — logo medallion (90) */}
        <g transform={`translate(${polar(angleFor(90), rRing + 14).x}, ${polar(angleFor(90), rRing + 14).y})`} filter="url(#softShadow)">
          <circle r="9" fill="#fffdf6" stroke="#e11d48" strokeWidth="1.6" />
          <image
            href="https://media.base44.com/images/public/6aafd5c24c489833c29eef62/672fec1de_generated_image.png"
            x="-7.5"
            y="-7.5"
            width="15"
            height="15"
            clipPath="url(#logoClip)"
            preserveAspectRatio="xMidYMid slice"
          />
        </g>

        {/* Needle — overshoots then settles */}
        <motion.g
          initial={false}
          animate={{ rotate: needleRotation }}
          style={{ originX: `${cx}px`, originY: `${cy}px` }}
          transition={{ type: "spring", stiffness: 64, damping: 9, mass: 1.1 }}
          filter="url(#needleShadow)"
        >
          <path
            d={`M ${tip.x} ${tip.y} L ${polar(BASE + 3, 5).x} ${polar(BASE + 3, 5).y} L ${tail.x} ${tail.y} L ${polar(BASE - 3, 5).x} ${polar(BASE - 3, 5).y} Z`}
            fill="url(#needleGrad)"
          />
          {/* Colored tip accent */}
          <circle cx={tip.x} cy={tip.y} r="2.4" fill={accent} />
        </motion.g>

        {/* Hub */}
        <circle cx={cx} cy={cy} r="11" fill="url(#hubGrad)" stroke="#1c160a" strokeWidth="1" filter="url(#softShadow)" />
        <circle cx={cx} cy={cy} r="4" fill="#e8c878" />
        <circle cx={cx - 1.4} cy={cy - 1.4} r="1.4" fill="#fff6d8" opacity="0.7" />
      </svg>

      <div className="-mt-3 text-center">
        <div className="flex items-baseline justify-center gap-1">
          <motion.span
            key={display}
            initial={{ opacity: 0, y: 4, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: "spring", stiffness: 64, damping: 9 }}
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