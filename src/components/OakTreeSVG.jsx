import React from "react";
import { motion } from "framer-motion";

const TRUNK = "#6B4A2F";
const TRUNK_DARK = "#4A3220";
const TRUNK_LIGHT = "#8A6442";
const LEAF_DARK = "#3A5232";
const LEAF_MID = "#54793F";
const LEAF_LIGHT = "#7AA65E";
const LEAF_HI = "#A4C58A";
const MOSS = "#8FA06A";
const ROOT = "#5A3E28";
const WATER = "#8FD0CE";

// Deterministic pseudo-random in 0..1
function rand(seed, i) {
  const x = Math.sin(seed + i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

// Smooth bumpy organic silhouette — like a fluffy cloud/canopy
function canopy(cx, cy, rx, ry, seed, n = 16) {
  let d = "";
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const j = 0.78 + rand(seed, i) * 0.4;
    const px = cx + Math.cos(a) * rx * j;
    const py = cy + Math.sin(a) * ry * j;
    if (i === 0) {
      d += `M ${px.toFixed(1)} ${py.toFixed(1)} `;
    } else {
      const pa = ((i - 1) / n) * Math.PI * 2;
      const pj = 0.78 + rand(seed, i - 1) * 0.4;
      const ppx = cx + Math.cos(pa) * rx * pj;
      const ppy = cy + Math.sin(pa) * ry * pj;
      const mx = (ppx + px) / 2;
      const my = (ppy + py) / 2;
      d += `Q ${ppx.toFixed(1)} ${ppy.toFixed(1)} ${mx.toFixed(1)} ${my.toFixed(1)} `;
    }
  }
  return d + "Z";
}

// Small organic leaf puff
function puff(cx, cy, rx, ry) {
  return `M ${cx - rx} ${cy} C ${cx - rx} ${cy - ry * 0.85} ${cx - rx * 0.45} ${cy - ry} ${cx} ${cy - ry} C ${cx + rx * 0.45} ${cy - ry} ${cx + rx} ${cy - ry * 0.85} ${cx + rx} ${cy} C ${cx + rx} ${cy + ry * 0.85} ${cx + rx * 0.45} ${cy + ry} ${cx} ${cy + ry} C ${cx - rx * 0.45} ${cy + ry} ${cx - rx} ${cy + ry * 0.85} ${cx - rx} ${cy} Z`;
}

function WaterHaze({ cx, groundY, rx }) {
  return <ellipse cx={cx} cy={groundY + 6} rx={rx} ry={rx * 0.26} fill="url(#waterHaze)" />;
}

function Sapling({ cx, groundY }) {
  const top = groundY - 82;
  return (
    <g>
      <WaterHaze cx={cx} groundY={groundY} rx={54} />
      <path d={`M ${cx} ${groundY} q -13 9 -24 13`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 13 9 24 13`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 4} ${groundY} Q ${cx - 2} ${groundY - 40} ${cx - 2.5} ${top + 14} L ${cx + 2.5} ${top + 14} Q ${cx + 2} ${groundY - 40} ${cx + 4} ${groundY} Z`} fill={TRUNK} />
      <path d={`M ${cx - 1} ${groundY - 8} L ${cx - 1} ${top + 15}`} stroke={TRUNK_DARK} strokeWidth={0.8} opacity={0.5} />
      <path d={canopy(cx, top + 2, 26, 22, 1.1)} fill={LEAF_DARK} />
      <path d={canopy(cx, top - 2, 22, 19, 2.3)} fill={LEAF_MID} />
      <path d={puff(cx - 9, top + 4, 9, 8)} fill={LEAF_LIGHT} />
      <path d={puff(cx + 8, top + 2, 10, 9)} fill={LEAF_LIGHT} />
      <path d={puff(cx, top - 8, 9, 8)} fill={LEAF_HI} opacity={0.85} />
      <path d={puff(cx + 3, top + 6, 7, 6)} fill={LEAF_HI} opacity={0.8} />
    </g>
  );
}

function Maturing({ cx, groundY }) {
  const top = groundY - 162;
  return (
    <g>
      <WaterHaze cx={cx} groundY={groundY} rx={112} />
      <path d={`M ${cx} ${groundY} q -30 11 -54 17`} stroke={ROOT} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 30 11 54 17`} stroke={ROOT} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q -11 13 -22 22`} stroke={ROOT} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 11 13 22 22`} stroke={ROOT} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 10} ${groundY} Q ${cx - 7} ${groundY - 75} ${cx - 6} ${top + 22} L ${cx + 6} ${top + 22} Q ${cx + 7} ${groundY - 75} ${cx + 10} ${groundY} Z`} fill={TRUNK} />
      <path d={`M ${cx - 4} ${groundY - 25} Q ${cx - 5} ${groundY - 60} ${cx - 4} ${top + 24}`} stroke={TRUNK_DARK} strokeWidth={1.2} fill="none" opacity={0.45} />
      <path d={`M ${cx + 3} ${groundY - 20} L ${cx + 3} ${top + 24}`} stroke={TRUNK_LIGHT} strokeWidth={1} opacity={0.4} />
      <path d={`M ${cx - 5} ${top + 34} q -24 -10 -38 -26`} stroke={TRUNK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M ${cx + 5} ${top + 34} q 24 -10 38 -26`} stroke={TRUNK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={canopy(cx - 36, top + 6, 40, 34, 3.1)} fill={LEAF_DARK} />
      <path d={canopy(cx + 36, top + 6, 40, 34, 4.2)} fill={LEAF_DARK} />
      <path d={canopy(cx, top - 6, 52, 42, 5.3)} fill={LEAF_MID} />
      <path d={canopy(cx, top + 2, 44, 36, 6.4)} fill={LEAF_LIGHT} />
      {[
        [-22, 12, 12, 10], [22, 14, 13, 11], [-8, -16, 12, 10], [12, -10, 11, 9],
        [0, 8, 10, 8], [-30, -2, 11, 9], [28, -4, 10, 8], [-14, 18, 10, 8],
        [16, 18, 10, 8], [-2, -22, 9, 8],
      ].map(([dx, dy, rx, ry], i) => (
        <path key={i} d={puff(cx + dx, top + dy, rx, ry)} fill={i % 2 ? LEAF_HI : LEAF_LIGHT} opacity={0.85} />
      ))}
    </g>
  );
}

function Ancient({ cx, groundY }) {
  const top = groundY - 205;
  return (
    <g>
      <WaterHaze cx={cx} groundY={groundY} rx={152} />
      <path d={`M ${cx} ${groundY} q -38 13 -70 20`} stroke={ROOT} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 38 13 70 20`} stroke={ROOT} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q -18 15 -32 28`} stroke={ROOT} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 18 15 32 28`} stroke={ROOT} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 12} ${groundY} q -8 17 -16 32`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx + 12} ${groundY} q 8 17 16 32`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 18} ${groundY} Q ${cx - 13} ${groundY - 55} ${cx - 10} ${top + 28} L ${cx + 10} ${top + 28} Q ${cx + 13} ${groundY - 55} ${cx + 18} ${groundY} Z`} fill={TRUNK} />
      <path d={`M ${cx - 14} ${groundY} Q ${cx - 16} ${groundY - 40} ${cx - 12} ${top + 30}`} stroke={TRUNK_DARK} strokeWidth={1.4} fill="none" opacity={0.45} />
      <path d={`M ${cx + 6} ${groundY - 30} L ${cx + 6} ${top + 30}`} stroke={TRUNK_LIGHT} strokeWidth={1.2} opacity={0.4} />
      <path d={`M ${cx - 7} ${top + 36} q -38 -12 -62 -32`} stroke={TRUNK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx + 7} ${top + 36} q 38 -12 62 -32`} stroke={TRUNK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${top + 32} q 0 -18 -6 -38`} stroke={TRUNK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={canopy(cx - 56, top + 4, 46, 38, 7.1)} fill={LEAF_DARK} />
      <path d={canopy(cx + 56, top + 4, 46, 38, 8.2)} fill={LEAF_DARK} />
      <path d={canopy(cx, top - 18, 58, 46, 9.3)} fill={LEAF_MID} />
      <path d={canopy(cx - 26, top + 18, 40, 32, 10.4)} fill={LEAF_MID} />
      <path d={canopy(cx + 26, top + 18, 40, 32, 11.5)} fill={LEAF_MID} />
      <path d={canopy(cx, top - 4, 48, 38, 12.6)} fill={LEAF_LIGHT} />
      {[
        [-44, 10, 13, 11], [44, 10, 13, 11], [-20, -24, 12, 10], [22, -20, 12, 10],
        [-8, 10, 12, 10], [10, 6, 11, 9], [-30, -8, 11, 9], [30, -6, 11, 9],
        [0, -28, 10, 8], [-16, 24, 10, 8], [18, 24, 10, 8], [-36, 20, 10, 8],
        [36, 20, 10, 8], [-2, -14, 9, 7], [14, -8, 9, 7], [-12, -2, 9, 7],
      ].map(([dx, dy, rx, ry], i) => (
        <path key={i} d={puff(cx + dx, top + dy, rx, ry)} fill={i % 3 === 0 ? LEAF_HI : LEAF_LIGHT} opacity={0.82} />
      ))}
      {/* Spanish moss */}
      {[
        [-44, 8, -2, 22], [44, 8, 2, 22], [-18, -26, -1, 18], [24, -22, 1, 18],
        [-2, 12, 0, 16], [12, 8, 1, 20],
      ].map(([dx, dy, cx2, len], i) => (
        <path key={`m${i}`} d={`M ${cx + dx} ${top + dy} q ${cx2} ${len / 2} ${cx2 * 0.5} ${len}`} stroke={MOSS} strokeWidth={1.5} fill="none" opacity={0.65} strokeLinecap="round" />
      ))}
    </g>
  );
}

export default function OakTreeSVG({ cx, groundY, stage }) {
  const stages = [Sapling, Maturing, Ancient];
  return (
    <g>
      <defs>
        <radialGradient id="waterHaze" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={WATER} stopOpacity={0.3} />
          <stop offset="60%" stopColor={WATER} stopOpacity={0.12} />
          <stop offset="100%" stopColor={WATER} stopOpacity={0} />
        </radialGradient>
      </defs>
      {stages.map((Stage, i) => (
        <motion.g
          key={i}
          initial={{ opacity: 0 }}
          animate={{ opacity: i === stage ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
        >
          <Stage cx={cx} groundY={groundY} />
        </motion.g>
      ))}
    </g>
  );
}