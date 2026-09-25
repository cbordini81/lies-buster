import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Steampunk copper deceit gauge.
// The richly textured dial (copper rim, teal oxidation, maroon face,
// planetary glyphs, tick scale, arc text) is the user-selected generated
// image. We overlay: (1) a maroon channel that masks the old, misplaced
// numerals, (2) a clean 0→90 numeral sequence along the inner scale —
// 0 at the left end, 90 at the right-bottom end, 30 and 60 between — and
// (3) the animated needle, sweeping that same arc.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  const DIAL_URL =
    "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/071f6a59f_f056c2b61_generated_9f729ce7.png";

  // The inner scale sweeps the bottom arc: 0 at the left end (180°),
  // 90 at the right-bottom end (315°). 30 and 60 fall evenly between.
  const START = 180;
  const END = 315;
  const SWEEP = END - START; // 135°
  const angleFor = (v) => START + (v / MAX) * SWEEP;

  const BASE = 90; // needle drawn pointing up
  const needleRotation = BASE - angleFor(display);

  const accent = display < 30 ? "#10b981" : display < 60 ? "#d97706" : "#c42626";

  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";
  const GOLD = "#C9A95C";
  const GOLD_BRIGHT = "#E6C87C";

  // Overlay coordinate space matches the 300x300 dial.
  const cx = 150;
  const cy = 150;
  const rTip = 108;
  const tip = { x: cx, y: cy - rTip };

  const polar = (angle, radius) => {
    const rad = (angle * Math.PI) / 180;
    return { x: cx + radius * Math.cos(rad), y: cy - radius * Math.sin(rad) };
  };

  // Maroon channel annulus that hides the old numerals.
  const maskR0 = 80;
  const maskR1 = 102;
  const maskOuter = polar(0, maskR1);
  const maskInner = polar(0, maskR0);
  const maskRing = `M ${maskOuter.x} ${maskOuter.y}
    A ${maskR1} ${maskR1} 0 1 1 ${polar(180, maskR1).x} ${polar(180, maskR1).y}
    A ${maskR1} ${maskR1} 0 1 1 ${maskOuter.x} ${maskOuter.y} Z
    M ${maskInner.x} ${maskInner.y}
    A ${maskR0} ${maskR0} 0 1 0 ${polar(180, maskR0).x} ${polar(180, maskR0).y}
    A ${maskR0} ${maskR0} 0 1 0 ${maskInner.x} ${maskInner.y} Z`;

  const numerals = [0, 30, 60, 90];

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-full max-w-[320px]">
        {/* The generated dial image — all static artwork lives here */}
        <img
          src={DIAL_URL}
          alt="Deceit Index dial"
          className="w-full select-none"
          draggable={false}
        />

        {/* Needle + numeral overlay, aligned to the dial's center */}
        <svg
          viewBox="0 0 300 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
        >
          <defs>
            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E6C87C" />
              <stop offset="40%" stopColor="#C9A95C" />
              <stop offset="100%" stopColor="#8A6D33" />
            </linearGradient>
            <radialGradient id="maroonChannel" cx="50%" cy="42%" r="70%">
              <stop offset="0%" stopColor="#7D1218" />
              <stop offset="60%" stopColor="#6D0D15" />
              <stop offset="100%" stopColor="#4A080D" />
            </radialGradient>
          </defs>

          {/* Maroon channel masking the old, misplaced numerals */}
          <path d={maskRing} fill="url(#maroonChannel)" fillRule="evenodd" opacity="0.96" />
          {/* Soft inner/outer edges so the channel reads as a recessed band */}
          <circle cx={cx} cy={cy} r={maskR1} fill="none" stroke="#2a0508" strokeWidth="0.8" opacity="0.5" />
          <circle cx={cx} cy={cy} r={maskR0} fill="none" stroke="#8a1a20" strokeWidth="0.6" opacity="0.4" />

          {/* Clean 0→90 numerals along the inner scale */}
          {numerals.map((n) => {
            const p = polar(angleFor(n), 91);
            const fs = { fontSize: 15, fontWeight: 700, fontFamily: SERIF };
            return (
              <g key={n}>
                <text x={p.x} y={p.y + 0.8} textAnchor="middle" dominantBaseline="middle" fill="#3a0508" opacity="0.5" style={fs}>
                  {n}
                </text>
                <text x={p.x} y={p.y} textAnchor="middle" dominantBaseline="middle" fill={GOLD_BRIGHT} style={fs}>
                  {n}
                </text>
              </g>
            );
          })}

          {/* Needle */}
          <motion.g
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
            filter="drop-shadow(0 2px 2px rgba(20,5,5,0.5))"
          >
            {/* Counterweight (tail) */}
            <circle cx={cx} cy={cy + 26} r="4" fill="#8A6D33" stroke="#5C3522" strokeWidth="0.6" />
            {/* Slender needle body */}
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 3.5} ${cy + 12} L ${cx} ${cy + 18} L ${cx - 3.5} ${cy + 12} Z`}
              fill="url(#needleGrad)"
              stroke="#5C3522"
              strokeWidth="0.5"
            />
            {/* Crimson tip accent */}
            <path
              d={`M ${tip.x} ${tip.y} L ${cx + 1.8} ${cy + 14} L ${cx - 1.8} ${cy + 14} Z`}
              fill={accent}
            />
            {/* Polished shine along the needle */}
            <line
              x1={tip.x}
              y1={tip.y}
              x2={cx}
              y2={cy + 18}
              stroke="#F0D89A"
              strokeWidth="1.2"
              strokeLinecap="round"
              opacity="0.6"
            />
          </motion.g>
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