import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";

// Steampunk copper deceit gauge.
// The richly textured dial (copper rim, teal oxidation, maroon face,
// planetary glyphs, numerals, arc text) is the user-selected generated
// image. We overlay only the dynamic needle on top, pivoting from the
// dial's center, and render the score + labels below.
export default function DeceitGauge({ deceitScore }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    setDisplay(value);
  }, [value]);

  const DIAL_URL =
    "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/071f6a59f_f056c2b61_generated_9f729ce7.png";

  // The needle sweeps a 270° arc: 0 at left (180°), 90 at right (0°/360°).
  const START = 180;
  const SWEEP = 270;
  const angleFor = (v) => START - (v / MAX) * SWEEP;

  // Needle drawn pointing straight up (base 90°); rotation moves it to target.
  const BASE = 90;
  const needleRotation = BASE - angleFor(display);

  const accent = display < 30 ? "#10b981" : display < 60 ? "#d97706" : "#c42626";

  const SERIF = "'Goudy Old Style', 'Big Caslon', 'Book Antiqua', Palatino, Georgia, serif";

  // Needle geometry, in the 300x300 overlay coordinate space.
  const cx = 150;
  const cy = 150;
  const rTip = 108;
  const tip = { x: cx, y: cy - rTip };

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

        {/* Needle overlay, aligned to the dial's center */}
        <svg
          viewBox="0 0 300 300"
          className="absolute inset-0 w-full h-full pointer-events-none"
          style={{ filter: "drop-shadow(0 2px 2px rgba(20,5,5,0.5))" }}
        >
          <defs>
            <linearGradient id="needleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#E6C87C" />
              <stop offset="40%" stopColor="#C9A95C" />
              <stop offset="100%" stopColor="#8A6D33" />
            </linearGradient>
            {/* Face-matching maroon, positioned in dial space so the patch
                that hides the baked-in needle blends with the surrounding face. */}
            <radialGradient id="faceMatch" cx="150" cy="126" r="180" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#7D1218" />
              <stop offset="60%" stopColor="#6D0D15" />
              <stop offset="100%" stopColor="#4A080D" />
            </radialGradient>
          </defs>

          {/* Hide the needle baked into the dial image (points upper-right)
              so only the moving overlay needle remains. */}
          <path
            d="M 150 150 L 214 70 L 234 90 Z"
            fill="url(#faceMatch)"
          />

          <motion.g
            initial={false}
            animate={{ rotate: needleRotation }}
            style={{ originX: `${cx}px`, originY: `${cy}px` }}
            transition={{ type: "spring", stiffness: 62, damping: 9, mass: 1.15 }}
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