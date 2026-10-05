import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";

const TORNADO_IMG =
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/fefac995a_tornado.png";

const PINK = "#FFB8D4";
const SILVER_BRIGHT = "#FBFBFF";
const GOLD_BRIGHT = "#FFF0C0";
const INDIGO_BRIGHT = "#9CAAF5";

export default function Tornado({ cx, groundY, total = 0 }) {
  const topY = groundY - 270;
  const topW = 85;

  // Milestone marker positions — mirror the original funnel bands so the
  // numbers keep their place beside the tornado.
  const bands = [
    { y: topY + 15, w: topW * 0.9, milestone: 1111 },
    { y: topY + 55, w: topW * 0.72, milestone: 850 },
    { y: topY + 100, w: topW * 0.52, milestone: 600 },
    { y: topY + 150, w: topW * 0.32, milestone: 400 },
    { y: topY + 200, w: topW * 0.16, milestone: 250 },
    { y: topY + 240, w: topW * 0.06, milestone: 150 },
  ];

  // Rising energy embers — small sparks spiraling upward through the scene
  const embers = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const seed = i * 37.7;
        const startX = cx + Math.sin(seed) * 8;
        const drift = Math.sin(seed * 1.3) * 24;
        const rise = 170 + Math.abs(Math.sin(seed * 0.7)) * 120;
        const size = 1 + Math.abs(Math.cos(seed)) * 2.6;
        const color = [PINK, SILVER_BRIGHT, GOLD_BRIGHT, INDIGO_BRIGHT][i % 4];
        const delay = (i * 0.55) % 5;
        const dur = 3 + (i % 6) * 0.6;
        const twinkleDur = 1.2 + (i % 4) * 0.4;
        return { startX, drift, rise, size, color, delay, dur, twinkleDur, key: i };
      }),
    [cx]
  );

  return localize(
    <g>
      <defs>
        <radialGradient id="emberGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>

        <filter id="starBloom" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="1.4" result="bloom" />
          <feMerge>
            <feMergeNode in="bloom" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <radialGradient id="baseHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={PINK} stopOpacity="0.45" />
          <stop offset="40%" stopColor={GOLD_BRIGHT} stopOpacity="0.2" />
          <stop offset="75%" stopColor={INDIGO_BRIGHT} stopOpacity="0.12" />
          <stop offset="100%" stopColor={INDIGO_BRIGHT} stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* The tornado scene — replaces the procedural funnel */}
      <motion.image
        href={TORNADO_IMG}
        x={0}
        y={0}
        width={760}
        height={420}
        preserveAspectRatio="xMidYMid slice"
        animate={{ opacity: [0.92, 1, 0.93, 1, 0.92] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Soft energy halo at the base — multi-color glow */}
      <motion.ellipse
        cx={cx}
        cy={groundY - 2}
        rx={28}
        ry={9}
        fill="url(#baseHalo)"
        animate={{ opacity: [0.4, 0.75, 0.45, 0.7, 0.4], rx: [24, 34, 26, 30, 24] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Milestone numbers — aquamarine until reached, then bold deep gold */}
      {bands.map((b, i) => {
        const reached = total >= b.milestone;
        return localize(
          <text
            key={`ms${i}`}
            x={cx + b.w + 10}
            y={b.y + 3}
            textAnchor="start"
            fontSize="11"
            fontWeight={reached ? "900" : "600"}
            fontFamily="Georgia, 'Goudy Old Style', serif"
            fill={reached ? "#8A6A2A" : "#2EE8C5"}
            opacity={reached ? "1" : "0.9"}
            style={{
              filter: reached
                ? "drop-shadow(0 0 3px rgba(255,217,138,0.9))"
                : "drop-shadow(0 0 3px rgba(0,0,0,0.85))",
            }}
          >
            {b.milestone}
          </text>
        );
      })}

      {/* Rising energy embers — star-shaped sparks spiraling upward */}
      {embers.map((e) => {
        const r = e.size * 1.8;
        const spikes = 4;
        const outer = r;
        const inner = r * 0.32;
        const ox = e.startX;
        const oy = groundY - 5;
        let starD = "";
        for (let i = 0; i < spikes * 2; i++) {
          const rad = i % 2 === 0 ? outer : inner;
          const ang = (i / (spikes * 2)) * Math.PI * 2 - Math.PI / 2;
          const px = ox + Math.cos(ang) * rad;
          const py = oy + Math.sin(ang) * rad;
          starD += `${i === 0 ? "M" : "L"} ${px.toFixed(2)} ${py.toFixed(2)} `;
        }
        starD += "Z";
        return localize(
          <g key={`ember${e.key}`}>
            <motion.circle
              cx={ox}
              cy={oy}
              r={r * 2.6}
              fill="url(#starHalo)"
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
              animate={{
                opacity: [0, 0.6, 0.15, 0.75, 0.2, 0.55, 0],
                x: [0, e.drift, -e.drift * 0.6, e.drift * 0.3, 0],
                y: [0, -e.rise * 0.4, -e.rise * 0.75, -e.rise, -e.rise * 1.1],
                scale: [0.4, 1.2, 0.7, 1.35, 0.85, 0.5],
              }}
              transition={{
                duration: e.dur,
                repeat: Infinity,
                ease: "easeOut",
                delay: e.delay,
              }}
              style={{ originX: `${ox}px`, originY: `${oy}px` }}
            />
            <motion.path
              d={starD}
              fill={e.color}
              filter="url(#starBloom)"
              initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
              animate={{
                opacity: [0, 1, 0.2, 0.95, 0.3, 1, 0.15, 0.85, 0],
                x: [0, e.drift, -e.drift * 0.6, e.drift * 0.3, 0],
                y: [0, -e.rise * 0.4, -e.rise * 0.75, -e.rise, -e.rise * 1.1],
                scale: [0.5, 1.15, 0.7, 1.3, 0.8, 1.2, 0.6, 1, 0.4],
                rotate: [0, 90, 180, 270, 360],
              }}
              transition={{
                opacity: { duration: e.twinkleDur, repeat: Infinity, ease: "easeInOut", delay: e.delay },
                scale: { duration: e.twinkleDur, repeat: Infinity, ease: "easeInOut", delay: e.delay },
                x: { duration: e.dur, repeat: Infinity, ease: "easeOut", delay: e.delay },
                y: { duration: e.dur, repeat: Infinity, ease: "easeOut", delay: e.delay },
                rotate: { duration: e.dur, repeat: Infinity, ease: "linear", delay: e.delay },
              }}
              style={{ originX: `${ox}px`, originY: `${oy}px` }}
            />
          </g>
        );
      })}

      {/* Inner glow core at the base — bright flickering center */}
      <motion.circle
        cx={cx}
        cy={groundY - 3}
        r={3.5}
        fill="url(#emberGlow)"
        animate={{ opacity: [0.5, 1, 0.6, 0.9, 0.5], r: [2.5, 4.5, 3, 4, 2.5] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
      />
    </g>
  );
}