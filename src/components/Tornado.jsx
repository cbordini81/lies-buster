import React from "react";
import { motion } from "framer-motion";

const PINK = "#E8A0BF";
const SILVER = "#C0C0C8";
const GOLD = "#E8C87A";
const INDIGO = "#4B5BB5";

export default function Tornado({ cx, groundY }) {
  const topY = groundY - 270;
  const bottomY = groundY - 5;
  const topW = 85;

  // Swirl bands at different heights — each oscillates to create rotation illusion
  const bands = [
    { y: topY + 15, w: topW * 0.9, color: INDIGO, phase: 0 },
    { y: topY + 55, w: topW * 0.72, color: SILVER, phase: 0.3 },
    { y: topY + 100, w: topW * 0.52, color: GOLD, phase: 0.6 },
    { y: topY + 150, w: topW * 0.32, color: PINK, phase: 0.9 },
    { y: topY + 200, w: topW * 0.16, color: SILVER, phase: 1.2 },
    { y: topY + 240, w: topW * 0.06, color: INDIGO, phase: 1.5 },
  ];

  return (
    <g>
      <defs>
        <linearGradient id="tornadoFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={INDIGO} stopOpacity="0.15" />
          <stop offset="35%" stopColor={SILVER} stopOpacity="0.12" />
          <stop offset="70%" stopColor={GOLD} stopOpacity="0.12" />
          <stop offset="100%" stopColor={PINK} stopOpacity="0.2" />
        </linearGradient>
      </defs>

      {/* Ground shadow */}
      <ellipse cx={cx} cy={groundY + 8} rx={22} ry={4} fill="#3D3025" opacity={0.1} />

      {/* Funnel outline — minimal, translucent */}
      <motion.path
        d={`M ${cx - topW} ${topY}
            Q ${cx - topW * 0.5} ${topY + 120}, ${cx - 18} ${topY + 200}
            Q ${cx - 8} ${bottomY - 25}, ${cx - 4} ${bottomY}
            L ${cx + 4} ${bottomY}
            Q ${cx + 8} ${bottomY - 25}, ${cx + 18} ${topY + 200}
            Q ${cx + topW * 0.5} ${topY + 120}, ${cx + topW} ${topY}
            Z`}
        fill="url(#tornadoFill)"
        stroke={SILVER}
        strokeWidth="0.5"
        opacity="0.5"
        animate={{ opacity: [0.4, 0.6, 0.4] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Swirl bands — scaleX oscillation simulates 3D rotation around vertical axis */}
      {bands.map((b, i) => (
        <motion.ellipse
          key={i}
          cx={cx}
          cy={b.y}
          rx={b.w}
          ry={b.w * 0.12}
          fill="none"
          stroke={b.color}
          strokeWidth="1.8"
          opacity="0.6"
          animate={{
            scaleX: [1, 0.3, 1, 0.5, 1],
            opacity: [0.6, 0.3, 0.7, 0.4, 0.6],
          }}
          transition={{
            duration: 3.5,
            repeat: Infinity,
            ease: "easeInOut",
            delay: b.phase,
          }}
          style={{ originX: `${cx}px`, originY: `${b.y}px` }}
        />
      ))}
    </g>
  );
}