import React from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";

export default function FireFlame({ size = 56, className }) {
  return localize(
    <div
      className={className}
      style={{
        width: size,
        height: size * 1.25,
        position: "relative",
        display: "inline-block",
        filter: "drop-shadow(0 0 16px rgba(255,100,20,0.7)) drop-shadow(0 0 8px rgba(255,200,80,0.5))",
      }}
    >
      <svg viewBox="0 0 64 80" width={size} height={size * 1.25} style={{ display: "block" }}>
        <defs>
          <linearGradient id="ffOuter" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFB627" />
            <stop offset="25%" stopColor="#FF6B1A" />
            <stop offset="55%" stopColor="#E63946" />
            <stop offset="80%" stopColor="#9D0208" />
            <stop offset="100%" stopColor="#6A040F" />
          </linearGradient>
          <linearGradient id="ffMid" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFFDE7" />
            <stop offset="20%" stopColor="#FFD93D" />
            <stop offset="55%" stopColor="#FF8C42" />
            <stop offset="100%" stopColor="#E63946" />
          </linearGradient>
          <linearGradient id="ffCore" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="40%" stopColor="#FFF9C4" />
            <stop offset="80%" stopColor="#FFE066" />
            <stop offset="100%" stopColor="#FFB627" />
          </linearGradient>
          <radialGradient id="ffBloom" cx="50%" cy="72%" r="42%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.55" />
            <stop offset="40%" stopColor="#FFE066" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#FF6B1A" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Bloom glow at base — pulsing */}
        <motion.ellipse
          cx="32" cy="52" rx="16" ry="12"
          fill="url(#ffBloom)"
          animate={{ opacity: [0.6, 0.9, 0.5, 0.8, 0.65], rx: [15, 17, 14, 16, 15] }}
          transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Outer flame — sways and stretches */}
        <motion.path
          d="M32 2 C 38 10, 48 14, 47 26 C 46 34, 43 40, 41 46 C 42 42, 39 38, 36 35 C 37 40, 35 44, 33 47 C 34 43, 31 39, 29 36 C 30 41, 28 45, 27 48 C 26 44, 23 40, 24 36 C 22 39, 20 42, 21 46 C 19 40, 16 34, 17 26 C 16 14, 26 10, 32 2 Z"
          fill="url(#ffOuter)"
          animate={{
            scaleY: [1, 1.14, 0.92, 1.08, 0.96, 1.05, 1],
            scaleX: [1, 0.94, 1.07, 0.97, 1.04, 0.98, 1],
            x: [0, -1.5, 2, -1, 1.5, 0],
            opacity: [0.95, 1, 0.9, 1, 0.93],
          }}
          transition={{
            duration: 1.9,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ originY: "100%" }}
        />

        {/* Middle flame — flickers faster */}
        <motion.path
          d="M32 14 C 36 20, 42 23, 41 32 C 40 38, 38 43, 37 48 C 37.5 44, 35 41, 33 38 C 34 42, 31.5 45, 31 47 C 31.5 43, 29 40, 28 37 C 28.5 41, 26 44, 26 48 C 25 43, 23 38, 23 32 C 22 23, 28 20, 32 14 Z"
          fill="url(#ffMid)"
          animate={{
            scaleY: [1, 0.88, 1.16, 0.94, 1.1, 0.97, 1],
            scaleX: [1, 1.06, 0.93, 1.04, 0.96, 1.03, 1],
            x: [0, 1.5, -2, 1, -1.5, 0],
            opacity: [0.92, 1, 0.85, 1, 0.94, 1],
          }}
          transition={{
            duration: 1.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ originY: "100%" }}
        />

        {/* Inner core — rapid white-hot flicker */}
        <motion.path
          d="M32 24 C 34 29, 38 31, 37 37 C 36.5 41, 34 44, 33 47 C 33.2 43, 31 41, 30 38 C 30.5 42, 28.5 44, 28 46 C 27.5 43, 26 40, 26 37 C 25 31, 30 29, 32 24 Z"
          fill="url(#ffCore)"
          animate={{
            scaleY: [1, 1.2, 0.82, 1.14, 0.9, 1.08, 1],
            opacity: [0.85, 1, 0.7, 0.98, 0.8, 1, 0.88],
          }}
          transition={{
            duration: 1.1,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          style={{ originY: "100%" }}
        />

        {/* Rising embers — tiny sparks that float up and fade */}
        <motion.circle r="1.2" fill="#FFD93D"
          initial={{ cx: 28, cy: 30, opacity: 0 }}
          animate={{ cy: [30, 8], cx: [28, 26], opacity: [0, 1, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: "easeOut", delay: 0 }}
        />
        <motion.circle r="0.9" fill="#FF8C42"
          initial={{ cx: 36, cy: 28, opacity: 0 }}
          animate={{ cy: [28, 6], cx: [36, 38], opacity: [0, 1, 0] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: "easeOut", delay: 0.6 }}
        />
        <motion.circle r="1" fill="#FFE066"
          initial={{ cx: 32, cy: 26, opacity: 0 }}
          animate={{ cy: [26, 4], cx: [32, 31], opacity: [0, 1, 0] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeOut", delay: 1.2 }}
        />
        <motion.circle r="0.8" fill="#FFB627"
          initial={{ cx: 30, cy: 32, opacity: 0 }}
          animate={{ cy: [32, 10], cx: [30, 28], opacity: [0, 1, 0] }}
          transition={{ duration: 2.6, repeat: Infinity, ease: "easeOut", delay: 1.8 }}
        />
      </svg>
    </div>
  );
}