import React, { useId } from "react";

// Shared ornate medallion frame used by both badge tiers.
// earned = vivid theme; locked = muted theme (or stone if none provided).
// palette = { earned: {...}, locked: {...} } — each with ring/face/gem (3-stop
// arrays) plus edge, band, faceEdge, halo.

const GOLD_BRIGHT = "#f4d98a";
const GOLD = "#c5a059";
const BRONZE = "#8a6a2a";
const BRONZE_DEEP = "#5a3f15";
const STONE_LIGHT = "#c9c2ba";
const STONE = "#9a9088";
const STONE_DARK = "#6b6258";

const DEFAULT_PALETTE = {
  ring: [GOLD_BRIGHT, GOLD, BRONZE],
  face: ["#fdf6e3", "#f0e3c4", "#d8c896"],
  gem: ["#fff3c4", "#e0a93a", "#9a6a1a"],
  edge: BRONZE_DEEP, band: BRONZE, faceEdge: BRONZE, halo: GOLD,
};

const STONE_PALETTE = {
  ring: [STONE_LIGHT, STONE, STONE_DARK],
  face: ["#ece8e0", "#d6d0c6", "#bdb6ab"],
  gem: ["#e6e2da", "#b4aca0", "#8a8278"],
  edge: STONE_DARK, band: STONE_DARK, faceEdge: STONE_DARK, halo: STONE,
};

export default function Medallion({ earned = true, size = 56, children, showGems = true, palette }) {
  const raw = useId();
  const id = raw.replace(/:/g, "");
  const ringId = `ring_${id}`;
  const faceId = `face_${id}`;
  const gemId = `gem_${id}`;

  const p = earned
    ? (palette?.earned || DEFAULT_PALETTE)
    : (palette?.locked || STONE_PALETTE);
  const toStops = (arr) => arr.map((c, i) => [i / (arr.length - 1), c]);
  const ringStops = toStops(p.ring);
  const faceStops = toStops(p.face);
  const gemStops = toStops(p.gem);
  const edge = p.edge;
  const band = p.band;
  const faceEdge = p.faceEdge;
  const halo = p.halo;
  const ringInner = p.ring[0];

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
          {gemStops.map(([o, c], i) => (
            <stop key={i} offset={o} stopColor={c} />
          ))}
        </radialGradient>
      </defs>

      {/* soft outer halo for earned */}
      {earned && <circle cx="32" cy="32" r="31.5" fill="none" stroke={halo} strokeWidth="2.5" opacity="0.2" />}

      {/* outer ring */}
      <circle cx="32" cy="32" r="30" fill={`url(#${ringId})`} />
      <circle cx="32" cy="32" r="30" fill="none" stroke={edge} strokeWidth="1" />
      <circle cx="32" cy="32" r="28.6" fill="none" stroke={ringInner} strokeWidth="0.7" opacity="0.7" />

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
            stroke={edge}
            strokeWidth="0.5"
            opacity={earned ? 0.55 : 0.4}
          />
        );
      })}

      {/* inner engraved band */}
      <circle cx="32" cy="32" r="25.5" fill="none" stroke={band} strokeWidth="0.6" opacity="0.55" />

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
              stroke={edge}
              strokeWidth="0.3"
            />
          );
        })}

      {/* face */}
      <circle cx="32" cy="32" r="22.5" fill={`url(#${faceId})`} />
      <circle cx="32" cy="32" r="22.5" fill="none" stroke={faceEdge} strokeWidth="0.5" opacity="0.45" />
      <circle cx="32" cy="32" r="21.5" fill="none" stroke={earned ? "#fff8e0" : "#f2eee8"} strokeWidth="0.6" opacity="0.4" />

      {/* top sheen (under emblem) */}
      <ellipse cx="24" cy="20" rx="9" ry="4.5" fill="#fff" opacity={earned ? 0.35 : 0.15} />

      {children}
    </svg>
  );
}