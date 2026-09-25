import React from "react";
import { motion } from "framer-motion";

export default function FireFlame({ size = 56, className }) {
  return (
    <motion.svg
      viewBox="0 0 48 64"
      width={size}
      height={size * 64 / 48}
      className={className}
      style={{ filter: "drop-shadow(0 0 8px rgba(255,120,40,0.5))" }}
    >
      <defs>
        {/* Outer flame — deep red to orange */}
        <linearGradient id="tfOuter" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#FFB627" />
          <stop offset="25%" stopColor="#FF6B1A" />
          <stop offset="55%" stopColor="#E63946" />
          <stop offset="85%" stopColor="#9D0208" />
          <stop offset="100%" stopColor="#6A040F" />
        </linearGradient>

        {/* Middle flame — orange to yellow */}
        <linearGradient id="tfMid" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="30%" stopColor="#FFB627" />
          <stop offset="65%" stopColor="#FF6B1A" />
          <stop offset="100%" stopColor="#E63946" />
        </linearGradient>

        {/* Inner flame — white-hot core */}
        <linearGradient id="tfInner" x1="50%" y1="100%" x2="50%" y2="0%">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="40%" stopColor="#FFF3B0" />
          <stop offset="80%" stopColor="#FFD93D" />
          <stop offset="100%" stopColor="#FFB627" />
        </linearGradient>

        {/* Glow filter */}
        <filter id="tfGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="tfBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="1" />
        </filter>
      </defs>

      {/* Outer flame — largest, darkest, most wavy */}
      <motion.path
        d="M24 2 C 28 10, 36 14, 35 26 C 34 34, 30 40, 27 46 C 29 40, 26 36, 24 32 C 22 36, 19 40, 21 46 C 18 40, 14 34, 13 26 C 12 14, 20 10, 24 2 Z"
        fill="url(#tfOuter)"
        filter="url(#tfGlow)"
        animate={{
          d: [
            "M24 2 C 28 10, 36 14, 35 26 C 34 34, 30 40, 27 46 C 29 40, 26 36, 24 32 C 22 36, 19 40, 21 46 C 18 40, 14 34, 13 26 C 12 14, 20 10, 24 2 Z",
            "M24 2 C 29 9, 35 16, 34 27 C 33 35, 31 39, 26 45 C 28 41, 25 35, 24 31 C 23 35, 20 41, 22 45 C 19 39, 15 35, 14 27 C 13 16, 19 9, 24 2 Z",
            "M24 2 C 27 11, 37 13, 36 25 C 35 33, 29 41, 28 47 C 30 39, 27 37, 24 33 C 21 37, 18 39, 20 47 C 17 41, 13 33, 12 25 C 11 13, 21 11, 24 2 Z",
            "M24 2 C 28 10, 36 14, 35 26 C 34 34, 30 40, 27 46 C 29 40, 26 36, 24 32 C 22 36, 19 40, 21 46 C 18 40, 14 34, 13 26 C 12 14, 20 10, 24 2 Z",
          ],
        }}
        transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Middle flame — medium, orange */}
      <motion.path
        d="M24 14 C 27 20, 32 24, 31 32 C 30 38, 27 42, 25 46 C 26 42, 24 38, 24 35 C 24 38, 22 42, 23 46 C 21 42, 18 38, 17 32 C 16 24, 21 20, 24 14 Z"
        fill="url(#tfMid)"
        filter="url(#tfBlur)"
        animate={{
          d: [
            "M24 14 C 27 20, 32 24, 31 32 C 30 38, 27 42, 25 46 C 26 42, 24 38, 24 35 C 24 38, 22 42, 23 46 C 21 42, 18 38, 17 32 C 16 24, 21 20, 24 14 Z",
            "M24 14 C 28 19, 31 25, 30 33 C 29 39, 26 41, 24 45 C 25 41, 23 37, 24 34 C 25 37, 23 41, 24 45 C 22 41, 19 39, 18 33 C 17 25, 20 19, 24 14 Z",
            "M24 14 C 26 21, 33 23, 32 31 C 31 37, 28 43, 26 47 C 27 41, 25 39, 24 36 C 23 39, 21 41, 22 47 C 20 43, 17 37, 16 31 C 15 23, 22 21, 24 14 Z",
            "M24 14 C 27 20, 32 24, 31 32 C 30 38, 27 42, 25 46 C 26 42, 24 38, 24 35 C 24 38, 22 42, 23 46 C 21 42, 18 38, 17 32 C 16 24, 21 20, 24 14 Z",
          ],
        }}
        transition={{ duration: 0.6, repeat: Infinity, ease: "easeInOut" }}
      />

      {/* Inner flame — white-hot core */}
      <motion.path
        d="M24 26 C 26 30, 28 33, 27 38 C 26 42, 25 44, 24 46 C 24 42, 23 40, 24 37 C 25 40, 24 42, 24 46 C 23 44, 22 42, 21 38 C 20 33, 22 30, 24 26 Z"
        fill="url(#tfInner)"
        animate={{
          d: [
            "M24 26 C 26 30, 28 33, 27 38 C 26 42, 25 44, 24 46 C 24 42, 23 40, 24 37 C 25 40, 24 42, 24 46 C 23 44, 22 42, 21 38 C 20 33, 22 30, 24 26 Z",
            "M24 26 C 27 29, 27 34, 26 39 C 25 43, 24 45, 24 47 C 24 43, 23 41, 24 38 C 25 41, 24 43, 24 47 C 23 45, 22 43, 22 39 C 21 34, 21 29, 24 26 Z",
            "M24 26 C 25 31, 29 32, 28 37 C 27 41, 26 43, 25 45 C 25 41, 24 39, 24 36 C 24 39, 23 41, 23 45 C 22 43, 21 41, 20 37 C 19 32, 23 31, 24 26 Z",
            "M24 26 C 26 30, 28 33, 27 38 C 26 42, 25 44, 24 46 C 24 42, 23 40, 24 37 C 25 40, 24 42, 24 46 C 23 44, 22 42, 21 38 C 20 33, 22 30, 24 26 Z",
          ],
          opacity: [0.9, 1, 0.85, 1, 0.9],
        }}
        transition={{ duration: 0.5, repeat: Infinity, ease: "easeInOut" }}
      />
    </motion.svg>
  );
}