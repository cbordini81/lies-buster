import React from "react";
import { motion } from "framer-motion";

export default function FireFlame({ size = 56, className }) {
  return (
    <motion.div
      className={className}
      style={{ width: size, height: size, position: "relative", display: "inline-block" }}
      animate={{
        scaleY: [1, 1.12, 0.94, 1.06, 0.97, 1.03, 1],
        scaleX: [1, 0.95, 1.06, 0.97, 1.04, 0.98, 1],
      }}
      transition={{
        duration: 2.2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      <svg
        viewBox="0 0 64 80"
        width={size}
        height={size * 1.25}
        style={{ display: "block", filter: "drop-shadow(0 0 14px rgba(255,120,30,0.65)) drop-shadow(0 0 6px rgba(255,200,80,0.5))" }}
      >
        <defs>
          {/* Outer flame — deep red to orange */}
          <linearGradient id="ffOuter" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFB627" />
            <stop offset="25%" stopColor="#FF6B1A" />
            <stop offset="55%" stopColor="#E63946" />
            <stop offset="80%" stopColor="#9D0208" />
            <stop offset="100%" stopColor="#6A040F" />
          </linearGradient>
          {/* Middle flame — orange to yellow */}
          <linearGradient id="ffMid" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFFDE7" />
            <stop offset="20%" stopColor="#FFD93D" />
            <stop offset="55%" stopColor="#FF8C42" />
            <stop offset="100%" stopColor="#E63946" />
          </linearGradient>
          {/* Inner core — white-hot to yellow */}
          <linearGradient id="ffCore" x1="50%" y1="100%" x2="50%" y2="0%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="40%" stopColor="#FFF9C4" />
            <stop offset="80%" stopColor="#FFE066" />
            <stop offset="100%" stopColor="#FFB627" />
          </linearGradient>
          <radialGradient id="ffBloom" cx="50%" cy="72%" r="40%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
            <stop offset="40%" stopColor="#FFE066" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#FF6B1A" stopOpacity="0" />
          </radialGradient>
          <filter id="ffBlur" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="0.8" />
          </filter>
        </defs>

        {/* Outer flame — large wavy tongue */}
        <path
          d="M32 2 C 38 10, 48 14, 47 26 C 46 34, 43 40, 41 46 C 42 42, 39 38, 36 35 C 37 40, 35 44, 33 47 C 34 43, 31 39, 29 36 C 30 41, 28 45, 27 48 C 26 44, 23 40, 24 36 C 22 39, 20 42, 21 46 C 19 40, 16 34, 17 26 C 16 14, 26 10, 32 2 Z"
          fill="url(#ffOuter)"
        />

        {/* Middle flame — smaller, brighter */}
        <motion.path
          d="M32 14 C 36 20, 42 23, 41 32 C 40 38, 38 43, 37 48 C 37.5 44, 35 41, 33 38 C 34 42, 31.5 45, 31 47 C 31.5 43, 29 40, 28 37 C 28.5 41, 26 44, 26 48 C 25 43, 23 38, 23 32 C 22 23, 28 20, 32 14 Z"
          fill="url(#ffMid)"
          animate={{ opacity: [0.92, 1, 0.88, 1, 0.94] }}
          transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Inner core — white-hot center */}
        <motion.path
          d="M32 24 C 34 29, 38 31, 37 37 C 36.5 41, 34 44, 33 47 C 33.2 43, 31 41, 30 38 C 30.5 42, 28.5 44, 28 46 C 27.5 43, 26 40, 26 37 C 25 31, 30 29, 32 24 Z"
          fill="url(#ffCore)"
          animate={{ opacity: [0.85, 1, 0.8, 0.95, 0.88] }}
          transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
        />

        {/* Bloom glow at the base */}
        <ellipse cx="32" cy="52" rx="14" ry="10" fill="url(#ffBloom)" />
      </svg>
    </motion.div>
  );
}