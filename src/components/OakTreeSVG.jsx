import React from "react";
import { motion } from "framer-motion";

const TRUNK = "#6B4A2F";
const TRUNK_DARK = "#4A3220";
const LEAF_DARK = "#3F5B3A";
const LEAF_MID = "#5C7E4F";
const LEAF_LIGHT = "#7BA36A";
const LEAF_HI = "#9CBE86";
const MOSS = "#9AAE7A";
const ROOT = "#5A3E28";
const WATER = "#8FD0CE";

function blob(cx, cy, rx, ry) {
  return `M ${cx - rx} ${cy} C ${cx - rx} ${cy - ry * 0.85} ${cx - rx * 0.45} ${cy - ry} ${cx} ${cy - ry} C ${cx + rx * 0.45} ${cy - ry} ${cx + rx} ${cy - ry * 0.85} ${cx + rx} ${cy} C ${cx + rx} ${cy + ry * 0.85} ${cx + rx * 0.45} ${cy + ry} ${cx} ${cy + ry} C ${cx - rx * 0.45} ${cy + ry} ${cx - rx} ${cy + ry * 0.85} ${cx - rx} ${cy} Z`;
}

function WaterHaze({ cx, groundY, rx }) {
  return <ellipse cx={cx} cy={groundY + 6} rx={rx} ry={rx * 0.26} fill="url(#waterHaze)" />;
}

function Sapling({ cx, groundY }) {
  const top = groundY - 72;
  return (
    <g>
      <WaterHaze cx={cx} groundY={groundY} rx={56} />
      <path d={`M ${cx} ${groundY} q -14 8 -26 12`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 14 8 26 12`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 4} ${groundY} Q ${cx - 2} ${groundY - 36} ${cx - 3} ${top + 12} L ${cx + 3} ${top + 12} Q ${cx + 2} ${groundY - 36} ${cx + 4} ${groundY} Z`} fill={TRUNK} />
      <path d={blob(cx - 13, top + 6, 16, 15)} fill={LEAF_MID} />
      <path d={blob(cx + 11, top + 4, 18, 16)} fill={LEAF_DARK} />
      <path d={blob(cx, top - 4, 17, 14)} fill={LEAF_LIGHT} />
      <path d={blob(cx + 4, top + 8, 12, 10)} fill={LEAF_HI} opacity={0.8} />
    </g>
  );
}

function Maturing({ cx, groundY }) {
  const top = groundY - 150;
  return (
    <g>
      <WaterHaze cx={cx} groundY={groundY} rx={108} />
      <path d={`M ${cx} ${groundY} q -28 10 -52 16`} stroke={ROOT} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 28 10 52 16`} stroke={ROOT} strokeWidth={3} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q -10 12 -20 20`} stroke={ROOT} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 10 12 20 20`} stroke={ROOT} strokeWidth={2.4} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 9} ${groundY} Q ${cx - 6} ${groundY - 70} ${cx - 5} ${top + 20} L ${cx + 5} ${top + 20} Q ${cx + 6} ${groundY - 70} ${cx + 9} ${groundY} Z`} fill={TRUNK} />
      <path d={`M ${cx - 4} ${top + 30} q -22 -8 -34 -22`} stroke={TRUNK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M ${cx + 4} ${top + 30} q 22 -8 34 -22`} stroke={TRUNK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={blob(cx - 34, top + 4, 34, 30)} fill={LEAF_DARK} />
      <path d={blob(cx + 34, top + 4, 34, 30)} fill={LEAF_DARK} />
      <path d={blob(cx, top - 10, 44, 36)} fill={LEAF_MID} />
      <path d={blob(cx - 18, top + 16, 30, 26)} fill={LEAF_MID} />
      <path d={blob(cx + 18, top + 16, 30, 26)} fill={LEAF_MID} />
      <path d={blob(cx, top + 6, 30, 24)} fill={LEAF_LIGHT} />
      <path d={blob(cx - 8, top - 18, 22, 18)} fill={LEAF_HI} opacity={0.85} />
      <path d={blob(cx + 14, top - 6, 20, 16)} fill={LEAF_HI} opacity={0.8} />
    </g>
  );
}

function Ancient({ cx, groundY }) {
  const top = groundY - 188;
  return (
    <g>
      <WaterHaze cx={cx} groundY={groundY} rx={148} />
      <path d={`M ${cx} ${groundY} q -36 12 -66 18`} stroke={ROOT} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 36 12 66 18`} stroke={ROOT} strokeWidth={3.5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q -16 14 -30 26`} stroke={ROOT} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${groundY} q 16 14 30 26`} stroke={ROOT} strokeWidth={2.8} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 10} ${groundY} q -8 16 -14 30`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx + 10} ${groundY} q 8 16 14 30`} stroke={ROOT} strokeWidth={2.2} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 16} ${groundY} Q ${cx - 12} ${groundY - 50} ${cx - 9} ${top + 26} L ${cx + 9} ${top + 26} Q ${cx + 12} ${groundY - 50} ${cx + 16} ${groundY} Z`} fill={TRUNK} />
      <path d={`M ${cx - 6} ${top + 34} q -34 -10 -56 -30`} stroke={TRUNK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx + 6} ${top + 34} q 34 -10 56 -30`} stroke={TRUNK} strokeWidth={5} fill="none" strokeLinecap="round" />
      <path d={`M ${cx} ${top + 30} q 0 -16 -4 -34`} stroke={TRUNK} strokeWidth={4} fill="none" strokeLinecap="round" />
      <path d={`M ${cx - 40} ${top + 10} q -2 20 2 38`} stroke={MOSS} strokeWidth={1.6} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d={`M ${cx + 40} ${top + 10} q 2 20 -2 38`} stroke={MOSS} strokeWidth={1.6} fill="none" opacity={0.7} strokeLinecap="round" />
      <path d={`M ${cx - 18} ${top - 6} q -1 16 1 30`} stroke={MOSS} strokeWidth={1.4} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d={`M ${cx + 22} ${top - 2} q 1 16 -1 30`} stroke={MOSS} strokeWidth={1.4} fill="none" opacity={0.6} strokeLinecap="round" />
      <path d={blob(cx - 50, top + 2, 40, 34)} fill={LEAF_DARK} />
      <path d={blob(cx + 50, top + 2, 40, 34)} fill={LEAF_DARK} />
      <path d={blob(cx, top - 16, 52, 42)} fill={LEAF_MID} />
      <path d={blob(cx - 28, top + 18, 36, 30)} fill={LEAF_MID} />
      <path d={blob(cx + 28, top + 18, 36, 30)} fill={LEAF_MID} />
      <path d={blob(cx - 8, top + 8, 34, 28)} fill={LEAF_LIGHT} />
      <path d={blob(cx + 16, top + 4, 30, 24)} fill={LEAF_LIGHT} />
      <path d={blob(cx - 16, top - 22, 24, 20)} fill={LEAF_HI} opacity={0.85} />
      <path d={blob(cx + 20, top - 14, 22, 18)} fill={LEAF_HI} opacity={0.8} />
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