import React, { useId } from "react";

// Shared ornate medallion frame used by both badge tiers.
// earned = gold/gemstone; locked = leaden stone.

const GOLD_BRIGHT = "#f4d98a";
const GOLD = "#c5a059";
const BRONZE = "#8a6a2a";
const BRONZE_DEEP = "#5a3f15";
const STONE_LIGHT = "#c9c2ba";
const STONE = "#9a9088";
const STONE_DARK = "#6b6258";

export default function Medallion({ earned = true, size = 56, children, showGems = true }) {
  const raw = useId();
  const id = raw.replace(/:/g, "");
  const ringId = `ring_${id}`;
  const faceId = `face_${id}`;
  const gemId = `gem_${id}`;

  const ringStops = earned
    ? [[0, GOLD_BRIGHT], [0.5, GOLD], [1, BRONZE]]
    : [[0, STONE_LIGHT], [0.6, STONE], [1, STONE_DARK]];
  const faceStops = earned
    ? [[0, "#fdf6e3"], [0.7, "#f0e3c4"], [1, "#d8c896"]]
    : [[0, "#ece8e0"], [0.7, "#d6d0c6"], [1, "#bdb6ab"]];

  return (
    <svg viewBox="0 0 64 64" width={size} height={size} style={{ display: "block" }}>
      <defs>
        <radialGradient id={ringId} cx="35%" cy="28%" r="80%">
          {ringStops.map(([o, c], i) => (
            <stop key={i} offset={o} stopColor={c} />
          ))}
        </radialGradient>
        <radialGradient id={faceId} cx="50%" cy="36%" r="66%">
          {faceStops.map(([o, c], i) => (
            <stop key={i} offset={o} stopColor={c} />
          ))}
        </radialGradient>
        <radialGradient id={gemId} cx="35%" cy="30%" r="72%">
          <stop offset="0%" stopColor={earned ? "#fff3c4" : "#e6e2da"} />
          <stop offset="55%" stopColor={earned ? "#e0a93a" : "#b4aca0"} />
          <stop offset="100%" stopColor={earned ? "#9a6a1a" : "#8a8278"} />
        </radialGradient>
      </defs>

      {/* soft outer halo for earned */}
      {earned && <circle cx="32" cy="32" r="31.5" fill="none" stroke={GOLD} strokeWidth="2.5" opacity="0.18" />}

      {/* outer ring */}
      <circle cx="32" cy="32" r="30" fill={`url(#${ringId})`} />
      <circle cx="32" cy="32" r="30" fill="none" stroke={earned ? BRONZE_DEEP : STONE_DARK} strokeWidth="1" />
      <circle cx="32" cy="32" r="28.6" fill="none" stroke={earned ? GOLD_BRIGHT : STONE_LIGHT} strokeWidth="0.7" opacity="0.7" />

      {/* rope-twist ticks */}
      {Array.from({ length: 48 }).map((_, i) => {
        const a = (i / 48) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={32 + Math.cos(a) * 29.2}
            y1={32 + Math.sin(a) * 29.2}
            x2={32 + Math.cos(a) * 27.4}
            y2={32 + Math.sin(a) * 27.4}
            stroke={earned ? BRONZE_DEEP : STONE_DARK}
            strokeWidth="0.5"
            opacity={earned ? 0.55 : 0.4}
          />
        );
      })}

      {/* inner engraved band */}
      <circle cx="32" cy="32" r="25.5" fill="none" stroke={earned ? BRONZE : STONE_DARK} strokeWidth="0.6" opacity="0.55" />

      {/* gem studs */}
      {showGems &&
        Array.from({ length: 8 }).map((_, i) => {
          const a = (i / 8) * Math.PI * 2 + Math.PI / 8;
          return (
            <circle
              key={i}
              cx={32 + Math.cos(a) * 26.2}
              cy={32 + Math.sin(a) * 26.2}
              r="1.7"
              fill={`url(#${gemId})`}
              stroke={earned ? BRONZE_DEEP : STONE_DARK}
              strokeWidth="0.3"
            />
          );
        })}

      {/* face */}
      <circle cx="32" cy="32" r="22.5" fill={`url(#${faceId})`} />
      <circle cx="32" cy="32" r="22.5" fill="none" stroke={earned ? BRONZE : STONE_DARK} strokeWidth="0.5" opacity="0.45" />
      <circle cx="32" cy="32" r="21.5" fill="none" stroke={earned ? "#fff8e0" : "#f2eee8"} strokeWidth="0.6" opacity="0.4" />

      {/* top sheen (under emblem) */}
      <ellipse cx="24" cy="20" rx="9" ry="4.5" fill="#fff" opacity={earned ? 0.35 : 0.15} />

      {children}
    </svg>
  );
}