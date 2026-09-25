import React from "react";
import { motion } from "framer-motion";

export default function FireFlame({ size = 24, className }) {
  return (
    <motion.svg
      viewBox="0 0 24 32"
      width={size}
      height={size * 4 / 3}
      className={className}
      animate={{
        scaleY: [1, 1.08, 0.95, 1.04, 0.98, 1],
        scaleX: [1, 0.97, 1.03, 0.98, 1.02, 1],
      }}
      transition={{
        duration: 1.8,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      style={{ originY: "100%" }}
    >
      <defs>
        <linearGradient id="twinFireGrad" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#FFF3B0" />
          <stop offset="12%" stopColor="#FFD93D" />
          <stop offset="40%" stopColor="#FF8C42" />
          <stop offset="72%" stopColor="#E63946" />
          <stop offset="100%" stopColor="#9D0208" />
        </linearGradient>
        <radialGradient id="twinFireCore" cx="50%" cy="78%" r="26%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.85" />
          <stop offset="50%" stopColor="#FFE066" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#FF8C42" stopOpacity="0" />
        </radialGradient>
        <filter id="twinFireGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <path
        d="M12 1 C 14.5 6, 18.5 8.5, 18 15 C 17.5 19.5, 15.5 22.5, 14 25 C 14.8 21.5, 13 19, 12 16.5 C 11 19, 9.2 21.5, 10 25 C 8.5 22.5, 6.5 19.5, 6 15 C 5.5 8.5, 9.5 6, 12 1 Z"
        fill="url(#twinFireGrad)"
        filter="url(#twinFireGlow)"
      />
      <path
        d="M12 11 C 13.2 14, 15 15.5, 14.5 19 C 14 21.5, 13 23, 12 24.5 C 11 23, 10 21.5, 9.5 19 C 9 15.5, 10.8 14, 12 11 Z"
        fill="url(#twinFireCore)"
      />
    </motion.svg>
  );
}