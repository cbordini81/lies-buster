import React, { useMemo } from "react";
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
    { y: topY + 15, w: topW * 0.9, color: INDIGO, phase: 0, dur: 3.2 },
    { y: topY + 55, w: topW * 0.72, color: SILVER, phase: 0.3, dur: 2.8 },
    { y: topY + 100, w: topW * 0.52, color: GOLD, phase: 0.6, dur: 3.6 },
    { y: topY + 150, w: topW * 0.32, color: PINK, phase: 0.9, dur: 2.4 },
    { y: topY + 200, w: topW * 0.16, color: SILVER, phase: 1.2, dur: 3.0 },
    { y: topY + 240, w: topW * 0.06, color: INDIGO, phase: 1.5, dur: 2.6 },
  ];

  // Rising energy embers — small sparks spiraling upward
  const embers = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const seed = i * 37.7;
        const startX = cx + Math.sin(seed) * 6;
        const drift = Math.sin(seed * 1.3) * 18;
        const rise = 180 + Math.abs(Math.sin(seed * 0.7)) * 90;
        const size = 1.2 + Math.abs(Math.cos(seed)) * 1.6;
        const color = [PINK, SILVER, GOLD, INDIGO][i % 4];
        const delay = (i * 0.7) % 4;
        const dur = 3 + (i % 5) * 0.5;
        return { startX, drift, rise, size, color, delay, dur, key: i };
      }),
    [cx]
  );

  return (
    <motion.g
      animate={{ rotate: [-1.5, 1.5, -1.5] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      style={{ originX: `${cx}px`, originY: `${groundY}px` }}
    >
      <defs>
        <linearGradient id="tornadoFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={INDIGO} stopOpacity="0.15" />
          <stop offset="35%" stopColor={SILVER} stopOpacity="0.12" />
          <stop offset="70%" stopColor={GOLD} stopOpacity="0.12" />
          <stop offset="100%" stopColor={PINK} stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id="emberGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="60%" stopColor="#fff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Ground shadow — pulses with the swirl */}
      <motion.ellipse
        cx={cx}
        cy={groundY + 8}
        rx={22}
        ry={4}
        fill="#3D3025"
        animate={{ opacity: [0.08, 0.16, 0.08], rx: [20, 26, 20] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Funnel outline — sways and flickers */}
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
        animate={{
          opacity: [0.35, 0.65, 0.4, 0.6, 0.35],
          scaleX: [1, 0.92, 1.06, 0.96, 1],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: `${cx}px`, originY: `${groundY}px` }}
      />

      {/* Swirl bands — scaleX oscillation + flicker simulates 3D rotation */}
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
          animate={{
            scaleX: [1, 0.25, 0.9, 0.4, 1],
            opacity: [0.7, 0.25, 0.8, 0.35, 0.7],
            rotate: [0, -3, 2, -2, 0],
          }}
          transition={{
            duration: b.dur,
            repeat: Infinity,
            ease: "easeInOut",
            delay: b.phase,
          }}
          style={{ originX: `${cx}px`, originY: `${b.y}px` }}
        />
      ))}

      {/* Rising energy embers — spiral upward and fade */}
      {embers.map((e) => (
        <motion.circle
          key={`ember${e.key}`}
          cx={e.startX}
          cy={groundY - 5}
          r={e.size}
          fill={e.color}
          initial={{ opacity: 0, x: 0, y: 0 }}
          animate={{
            opacity: [0, 0.9, 0.9, 0],
            x: [0, e.drift, -e.drift * 0.6, e.drift * 0.3, 0],
            y: [0, -e.rise * 0.4, -e.rise * 0.75, -e.rise, -e.rise * 1.1],
          }}
          transition={{
            duration: e.dur,
            repeat: Infinity,
            ease: "easeOut",
            delay: e.delay,
          }}
        />
      ))}

      {/* Soft energy halo at the base — flickers */}
      <motion.ellipse
        cx={cx}
        cy={groundY - 2}
        rx={14}
        ry={5}
        fill="url(#emberGlow)"
        animate={{ opacity: [0.2, 0.5, 0.25, 0.45, 0.2], rx: [12, 18, 13, 16, 12] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.g>
  );
}