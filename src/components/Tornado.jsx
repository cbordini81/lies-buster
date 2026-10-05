import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";

const PINK = "#FFB8D4";
const PINK_DEEP = "#9E4A6E";
const SILVER = "#D6D6E0";
const SILVER_BRIGHT = "#FBFBFF";
const SILVER_DARK = "#5A5A66";
const GOLD = "#FFD98A";
const GOLD_BRIGHT = "#FFF0C0";
const GOLD_DEEP = "#8A6A2A";
const INDIGO = "#5A6BD8";
const INDIGO_BRIGHT = "#9CAAF5";
const INDIGO_DEEP = "#1A2455";

export default function Tornado({ cx, groundY, total = 0 }) {
  const topY = groundY - 270;
  const bottomY = groundY - 5;
  const topW = 85;

  // Swirl bands at different heights — each oscillates to create rotation illusion
  const bands = [
    { y: topY + 15, w: topW * 0.9, c1: INDIGO_BRIGHT, c2: INDIGO_DEEP, phase: 0, dur: 3.2, milestone: 1111 },
    { y: topY + 55, w: topW * 0.72, c1: SILVER_BRIGHT, c2: SILVER_DARK, phase: 0.3, dur: 2.8, milestone: 850 },
    { y: topY + 100, w: topW * 0.52, c1: GOLD_BRIGHT, c2: GOLD_DEEP, phase: 0.6, dur: 3.6, milestone: 600 },
    { y: topY + 150, w: topW * 0.32, c1: PINK, c2: PINK_DEEP, phase: 0.9, dur: 2.4, milestone: 400 },
    { y: topY + 200, w: topW * 0.16, c1: SILVER, c2: SILVER_DARK, phase: 1.2, dur: 3.0, milestone: 250 },
    { y: topY + 240, w: topW * 0.06, c1: INDIGO, c2: INDIGO_DEEP, phase: 1.5, dur: 2.6, milestone: 150 },
  ];

  // Swirling helical lines wrapping around the funnel — pink & silver
  const swirlLines = useMemo(() => {
    const lines = [];
    const colors = [PINK, SILVER_BRIGHT, PINK_DEEP, SILVER];
    for (let s = 0; s < 4; s++) {
      const color = colors[s];
      const turns = 2.2;
      const steps = 40;
      const phaseOffset = (s / 4) * Math.PI * 2;
      const ampBase = 0.7 + s * 0.08; // fraction of funnel width
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const t = i / steps; // 0 (top) → 1 (bottom)
        const y = topY + 10 + t * (topY + 250 - (topY + 10));
        // Funnel radius at this height (mirrors the funnel path curve)
        const funnelR =
          topW * (1 - t) * (1 - 0.55 * t) + 4 * t;
        const angle = phaseOffset + t * Math.PI * 2 * turns;
        const wobble = Math.sin(t * Math.PI * 6 + s) * 3;
        const x = cx + Math.sin(angle) * (funnelR * ampBase) + wobble;
        // depth factor — front vs back of the spiral
        const depth = Math.cos(angle);
        pts.push({ x, y, depth });
      }
      lines.push({ color, pts, delay: s * 0.5, dur: 3.5 + s * 0.4 });
    }
    return lines;
  }, [cx, topY, topW]);

  // Rising energy embers — small sparks spiraling upward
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
        // Twinkle cadence — each star flickers at its own rate
        const twinkleDur = 1.2 + (i % 4) * 0.4;
        return { startX, drift, rise, size, color, delay, dur, twinkleDur, key: i };
      }),
    [cx]
  );

  return localize(
    <motion.g
      animate={{ rotate: [-1.5, 1.5, -1.5] }}
      transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      style={{ originX: `${cx}px`, originY: `${groundY}px` }}
    >
      <defs>
        {/* Rich multi-stop funnel gradient — smooth color transitions */}
        <linearGradient id="tornadoFill" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={INDIGO} stopOpacity="0.18" />
          <stop offset="18%" stopColor={INDIGO_BRIGHT} stopOpacity="0.14" />
          <stop offset="38%" stopColor={SILVER} stopOpacity="0.16" />
          <stop offset="55%" stopColor={SILVER_BRIGHT} stopOpacity="0.1" />
          <stop offset="72%" stopColor={GOLD} stopOpacity="0.14" />
          <stop offset="88%" stopColor={PINK} stopOpacity="0.2" />
          <stop offset="100%" stopColor={PINK_DEEP} stopOpacity="0.28" />
        </linearGradient>

        {/* Horizontal sheen — light from the side */}
        <linearGradient id="tornadoSheen" x1="0%" y1="50%" x2="100%" y2="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0" />
          <stop offset="35%" stopColor="#fff" stopOpacity="0.12" />
          <stop offset="65%" stopColor="#fff" stopOpacity="0" />
          <stop offset="100%" stopColor={INDIGO_DEEP} stopOpacity="0.15" />
        </linearGradient>

        {/* Top-down light source — bright beam from directly above */}
        <linearGradient id="topLight" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.55" />
          <stop offset="22%" stopColor="#fff" stopOpacity="0.28" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.06" />
          <stop offset="78%" stopColor={INDIGO_DEEP} stopOpacity="0.05" />
          <stop offset="100%" stopColor={INDIGO_DEEP} stopOpacity="0.25" />
        </linearGradient>

        {/* Soft light pool at the very top — the source itself */}
        <radialGradient id="topLightPool" cx="50%" cy="0%" r="55%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.7" />
          <stop offset="45%" stopColor={SILVER_BRIGHT} stopOpacity="0.25" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>

        {/* Per-band gradients — two-tone for depth */}
        {bands.map((b, i) => (
          <linearGradient key={`bg${i}`} id={`bandGrad${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={b.c2} stopOpacity="0.4" />
            <stop offset="50%" stopColor={b.c1} stopOpacity="0.95" />
            <stop offset="100%" stopColor={b.c2} stopOpacity="0.4" />
          </linearGradient>
        ))}

        <radialGradient id="emberGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="50%" stopColor="#fff" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>

        {/* Shimmering glow halo behind each rising star */}
        <radialGradient id="starHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fff" stopOpacity="0.9" />
          <stop offset="35%" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fff" stopOpacity="0" />
        </radialGradient>

        {/* Soft bloom filter for the stars */}
        <filter id="starBloom" x="-120%" y="-120%" width="340%" height="340%">
          <feGaussianBlur stdDeviation="1.4" result="bloom" />
          <feMerge>
            <feMergeNode in="bloom" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <radialGradient id="baseHalo" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={PINK} stopOpacity="0.45" />
          <stop offset="40%" stopColor={GOLD} stopOpacity="0.2" />
          <stop offset="75%" stopColor={INDIGO} stopOpacity="0.12" />
          <stop offset="100%" stopColor={INDIGO_DEEP} stopOpacity="0" />
        </radialGradient>

        {/* Fine grain texture filter */}
        <filter id="grain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="2" seed="5" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.12 0" />
        </filter>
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

      {/* Funnel outline — sways and flickers, layered fill + sheen */}
      <motion.path
        d={`M ${cx - topW} ${topY}
            Q ${cx - topW * 0.5} ${topY + 120}, ${cx - 18} ${topY + 200}
            Q ${cx - 8} ${bottomY - 25}, ${cx - 4} ${bottomY}
            L ${cx + 4} ${bottomY}
            Q ${cx + 8} ${bottomY - 25}, ${cx + 18} ${topY + 200}
            Q ${cx + topW * 0.5} ${topY + 120}, ${cx + topW} ${topY}
            Z`}
        fill="url(#tornadoFill)"
        animate={{
          opacity: [0.35, 0.65, 0.4, 0.6, 0.35],
          scaleX: [1, 0.92, 1.06, 0.96, 1],
        }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: `${cx}px`, originY: `${groundY}px` }}
      />
      {/* Side sheen overlay on the funnel */}
      <motion.path
        d={`M ${cx - topW} ${topY}
            Q ${cx - topW * 0.5} ${topY + 120}, ${cx - 18} ${topY + 200}
            Q ${cx - 8} ${bottomY - 25}, ${cx - 4} ${bottomY}
            L ${cx + 4} ${bottomY}
            Q ${cx + 8} ${bottomY - 25}, ${cx + 18} ${topY + 200}
            Q ${cx + topW * 0.5} ${topY + 120}, ${cx + topW} ${topY}
            Z`}
        fill="url(#tornadoSheen)"
        animate={{ opacity: [0.3, 0.6, 0.35, 0.55, 0.3] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: `${cx}px`, originY: `${groundY}px` }}
      />
      {/* Top-down light overlay — source from directly above */}
      <motion.path
        d={`M ${cx - topW} ${topY}
            Q ${cx - topW * 0.5} ${topY + 120}, ${cx - 18} ${topY + 200}
            Q ${cx - 8} ${bottomY - 25}, ${cx - 4} ${bottomY}
            L ${cx + 4} ${bottomY}
            Q ${cx + 8} ${bottomY - 25}, ${cx + 18} ${topY + 200}
            Q ${cx + topW * 0.5} ${topY + 120}, ${cx + topW} ${topY}
            Z`}
        fill="url(#topLight)"
        animate={{ opacity: [0.75, 1, 0.8, 0.95, 0.75] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        style={{ originX: `${cx}px`, originY: `${groundY}px` }}
      />
      {/* Light source pool — glowing crown at the very top */}
      <motion.ellipse
        cx={cx}
        cy={topY - 2}
        rx={topW * 1.1}
        ry={topW * 0.4}
        fill="url(#topLightPool)"
        animate={{ opacity: [0.55, 0.9, 0.6, 0.85, 0.55], rx: [topW * 1.05, topW * 1.2, topW * 1.1, topW * 1.18, topW * 1.05] }}
        transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Fine grain texture overlay on the funnel */}
      <path
        d={`M ${cx - topW} ${topY}
            Q ${cx - topW * 0.5} ${topY + 120}, ${cx - 18} ${topY + 200}
            Q ${cx - 8} ${bottomY - 25}, ${cx - 4} ${bottomY}
            L ${cx + 4} ${bottomY}
            Q ${cx + 8} ${bottomY - 25}, ${cx + 18} ${topY + 200}
            Q ${cx + topW * 0.5} ${topY + 120}, ${cx + topW} ${topY}
            Z`}
        fill="white"
        filter="url(#grain)"
        opacity="0.25"
      />

      {/* Pink & silver swirling helical lines wrapping around the funnel */}
      {swirlLines.map((ln, si) => {
        const d = ln.pts.map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
        return localize(
          <motion.path
            key={`swirl${si}`}
            d={d}
            fill="none"
            stroke={ln.color}
            strokeWidth="1.4"
            strokeLinecap="round"
            animate={{
              opacity: [0.3, 0.8, 0.4, 0.7, 0.3],
              scaleX: [1, 0.96, 1.04, 0.97, 1],
            }}
            transition={{
              duration: ln.dur,
              repeat: Infinity,
              ease: "easeInOut",
              delay: ln.delay,
            }}
            style={{ originX: `${cx}px`, originY: `${groundY}px`, filter: "drop-shadow(0 0 2px rgba(255,255,255,0.4))" }}
          />
        );
      })}

      {/* Swirl bands — two-tone gradient stroke + flicker + twist */}
      {bands.map((b, i) => (
        <motion.ellipse
          key={i}
          cx={cx}
          cy={b.y}
          rx={b.w}
          ry={b.w * 0.12}
          fill="none"
          stroke={`url(#bandGrad${i})`}
          strokeWidth="2.2"
          animate={{
            scaleX: [1, 0.25, 0.9, 0.4, 1],
            opacity: [0.8, 0.3, 0.9, 0.4, 0.8],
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

      {/* Inner highlight bands — thinner, brighter, offset for depth */}
      {bands.map((b, i) => (
        <motion.ellipse
          key={`hl${i}`}
          cx={cx}
          cy={b.y - 1}
          rx={b.w * 0.85}
          ry={b.w * 0.05}
          fill="none"
          stroke="#fff"
          strokeWidth="0.5"
          animate={{
            scaleX: [1, 0.3, 0.85, 0.45, 1],
            opacity: [0.4, 0.1, 0.5, 0.15, 0.4],
          }}
          transition={{
            duration: b.dur * 0.9,
            repeat: Infinity,
            ease: "easeInOut",
            delay: b.phase + 0.2,
          }}
          style={{ originX: `${cx}px`, originY: `${b.y}px` }}
        />
      ))}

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
            opacity={reached ? "1" : "0.85"}
            style={{
              filter: reached
                ? "drop-shadow(0 0 3px rgba(255,217,138,0.9))"
                : "drop-shadow(0 0 2px rgba(255,255,255,0.5))",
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
            {/* Pulsing soft glow halo */}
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
            {/* The star — twinkles, pulses, drifts */}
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
    </motion.g>
  );
}