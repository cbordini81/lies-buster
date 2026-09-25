import React from "react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

// Stone palette — warm, aged, varied like real Roman paving
const STONE = "#9C8B72";
const STONE_LIGHT = "#B8A78A";
const STONE_DARK = "#6E5E48";
const STONE_WORN = "#8A7960";
const STONE_COOL = "#888076";
const STONE_WARM = "#A89070";
const MORTAR_DARK = "#8A8070";
const INK = "#4A3728";
const MUTE = "#8B7355";
const MOSS = "#5A7050";
const MOSS_DARK = "#3A5040";

const HALLMARKS = [2, 5, 15, 35, 70, 90, 111];

// Deterministic pseudo-random
const pr = (i, s) => {
  const v = Math.sin(i * 12.9898 + s * 78.233) * 43758.5453;
  return v - Math.floor(v);
};

export default function RomanRoad({ x0, x1, roadTop, roadHeight, total }) {
  const roadW = x1 - x0;

  const rows = 2;
  const stonesPerRow = Math.max(8, Math.ceil(roadW / 18));
  const stoneW = roadW / stonesPerRow;
  const stoneH = roadHeight / rows;

  const msGap = roadW / HALLMARKS.length;
  const milestones = HALLMARKS.map((m, i) => ({
    m,
    cx: x0 + msGap * (i + 0.5),
    reached: total >= m,
  }));

  const pillarW = 18;
  const pillarH = 20;

  // === Pockmarks — worn stone pits (dark pit + light crescent highlight) ===
  const pockmarks = [];
  for (let i = 0; i < 380; i++) {
    const x = x0 + pr(i, 1) * roadW;
    const y = roadTop + pr(i, 2) * roadHeight;
    const size = 0.5 + pr(i, 3) * 1.6;
    const depth = 0.15 + pr(i, 4) * 0.35;
    const hlAngle = pr(i, 5) * Math.PI * 2;
    const hlOffset = size * 0.35;
    pockmarks.push({
      x, y, r: size, opacity: depth,
      hx: x + hlOffset * Math.cos(hlAngle),
      hy: y + hlOffset * Math.sin(hlAngle),
      hr: size * 0.5,
    });
  }

  // === Scratches — thin worn marks across the road ===
  const scratches = [];
  for (let i = 0; i < 200; i++) {
    const x = x0 + pr(i, 6) * roadW;
    const y = roadTop + pr(i, 7) * roadHeight;
    const length = 2 + pr(i, 8) * 7;
    const width = 0.2 + pr(i, 9) * 0.35;
    const angle = (pr(i, 10) - 0.5) * 1.6;
    scratches.push({
      x1: x, y1: y,
      x2: x + length * Math.cos(angle),
      y2: y + length * Math.sin(angle),
      width, dark: i % 2 === 0,
    });
  }

  // === Moss / lichen patches — greenish growth on aged stone ===
  const moss = [];
  for (let i = 0; i < 100; i++) {
    const x = x0 + pr(i, 11) * roadW;
    const y = roadTop + pr(i, 12) * roadHeight;
    const size = 1.2 + pr(i, 13) * 4;
    moss.push({
      x, y, r: size,
      opacity: 0.06 + pr(i, 14) * 0.14,
      dark: i % 3 === 0,
    });
  }

  // === Per-pillar pockmarks ===
  const pillarPockmarks = [];
  milestones.forEach((ms, mi) => {
    const px = ms.cx - pillarW / 2;
    const pyTop = roadTop - pillarH;
    for (let i = 0; i < 10; i++) {
      const idx = mi * 100 + i;
      const x = px + 2 + pr(idx, 20) * (pillarW - 4);
      const y = pyTop + 6 + pr(idx, 21) * (pillarH - 8);
      const size = 0.4 + pr(idx, 22) * 1;
      const depth = 0.2 + pr(idx, 23) * 0.3;
      pillarPockmarks.push({ x, y, r: size, opacity: depth, mi });
    }
  });

  const stoneColors = [STONE, STONE_WARM, STONE_COOL, STONE_WORN, STONE_LIGHT];

  return (
    <g>
      <defs>
        <linearGradient id="roadStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={STONE_LIGHT} />
          <stop offset="50%" stopColor={STONE} />
          <stop offset="100%" stopColor={STONE_DARK} />
        </linearGradient>

        <linearGradient id="pillarStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={STONE_LIGHT} />
          <stop offset="55%" stopColor={STONE} />
          <stop offset="100%" stopColor={STONE_DARK} />
        </linearGradient>

        <radialGradient id="pockmark" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#1A0E04" stopOpacity="0.7" />
          <stop offset="50%" stopColor="#1A0E04" stopOpacity="0.25" />
          <stop offset="80%" stopColor="#B8A78A" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#B8A78A" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="roadLight" cx="25%" cy="15%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.18" />
          <stop offset="40%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="80%" stopColor="#000000" stopOpacity="0.1" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.3" />
        </radialGradient>

        <filter id="stoneGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed="5" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.18  0 0 0 0.3 0" />
        </filter>

        <filter id="roadFineGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="13" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0.15 0" />
        </filter>

        <filter id="roadMicroGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="23" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.4  0 0 0 0 0.25  0 0 0 0.1 0" />
        </filter>

        <clipPath id="roadClip">
          <rect x={x0} y={roadTop} width={roadW} height={roadHeight} rx={2} />
        </clipPath>
      </defs>

      {/* Road bed */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="url(#roadStone)" stroke={STONE_DARK} strokeWidth={0.8} rx={2} />

      {/* Surface grain noise — coarse */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="white" filter="url(#stoneGrain)" clipPath="url(#roadClip)" opacity={0.3} />
      {/* Fine micro-texture */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="white" filter="url(#roadFineGrain)" clipPath="url(#roadClip)" opacity={0.15} />
      {/* Ultra-fine grain */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="white" filter="url(#roadMicroGrain)" clipPath="url(#roadClip)" opacity={0.08} />

      {/* Worn cart tracks */}
      <line x1={x0} y1={roadTop + roadHeight * 0.4} x2={x1} y2={roadTop + roadHeight * 0.4} stroke={STONE_DARK} strokeWidth={1} opacity={0.25} />
      <line x1={x0} y1={roadTop + roadHeight * 0.65} x2={x1} y2={roadTop + roadHeight * 0.65} stroke={STONE_DARK} strokeWidth={1} opacity={0.25} />

      {/* Cobblestones — varied colors, beveled edges */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: stonesPerRow }).map((_, c) => {
          const offset = r % 2 === 0 ? 0 : stoneW / 2;
          const sx = x0 + c * stoneW + offset;
          const sy = roadTop + r * stoneH;
          const colorIdx = Math.floor(pr(r * 100 + c, 15) * stoneColors.length);
          const baseColor = stoneColors[colorIdx];
          const worn = pr(r * 50 + c, 16) > 0.7;
          return (
            <g key={`${r}-${c}`}>
              <rect
                x={sx + 1} y={sy + 1}
                width={stoneW - 2} height={stoneH - 2}
                rx={2}
                fill={worn ? STONE_WORN : baseColor}
                stroke={MORTAR_DARK}
                strokeWidth={0.5}
              />
              {/* Top edge highlight — raised edge catches light */}
              <line x1={sx + 2} y1={sy + 2} x2={sx + stoneW - 2} y2={sy + 2} stroke={STONE_LIGHT} strokeWidth={0.6} opacity={0.4} />
              {/* Bottom edge shadow — recessed mortar */}
              <line x1={sx + 2} y1={sy + stoneH - 2} x2={sx + stoneW - 2} y2={sy + stoneH - 2} stroke={STONE_DARK} strokeWidth={0.6} opacity={0.35} />
            </g>
          );
        })
      )}

      {/* Pockmarks — worn stone pits */}
      <g clipPath="url(#roadClip)">
        {pockmarks.map((p, i) => (
          <g key={`pm${i}`}>
            <circle cx={p.x} cy={p.y} r={p.r} fill="url(#pockmark)" opacity={p.opacity} />
            <circle cx={p.hx} cy={p.hy} r={p.hr} fill={STONE_LIGHT} opacity={p.opacity * 0.25} />
          </g>
        ))}
      </g>

      {/* Scratches — thin worn marks */}
      <g clipPath="url(#roadClip)">
        {scratches.map((s, i) => (
          <line key={`sc${i}`} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
            stroke={s.dark ? "#1A0E04" : STONE_LIGHT}
            strokeWidth={s.width}
            opacity={s.dark ? 0.3 : 0.15}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Moss / lichen patches */}
      <g clipPath="url(#roadClip)">
        {moss.map((m, i) => (
          <circle key={`ms${i}`} cx={m.x} cy={m.y} r={m.r}
            fill={m.dark ? MOSS_DARK : MOSS}
            opacity={m.opacity}
          />
        ))}
      </g>

      {/* 3D lighting from upper-left */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="url(#roadLight)" rx={2} />

      {/* Stone milestone pillars */}
      {milestones.map((ms, i) => {
        const px = ms.cx - pillarW / 2;
        const pyTop = roadTop - pillarH;
        return (
          <g key={`ms${i}`} opacity={ms.reached ? 1 : 0.45}>
            {/* base block */}
            <rect x={px - 2} y={roadTop - 3} width={pillarW + 4} height={4} rx={1} fill={STONE_DARK} />
            {/* pillar with rounded top */}
            <path
              d={`M ${px} ${roadTop}
                  L ${px} ${pyTop + 6}
                  Q ${px} ${pyTop} ${px + pillarW / 2} ${pyTop}
                  Q ${px + pillarW} ${pyTop} ${px + pillarW} ${pyTop + 6}
                  L ${px + pillarW} ${roadTop}
                  Z`}
              fill="url(#pillarStone)"
              stroke={STONE_DARK}
              strokeWidth={0.8}
            />
            {/* pillar face highlight */}
            <rect x={px + 2} y={pyTop + 6} width={pillarW - 4} height={pillarH - 8} fill={STONE_LIGHT} opacity={0.25} />
            {/* pillar pockmarks */}
            {pillarPockmarks.filter((p) => p.mi === i).map((p, j) => (
              <circle key={`pp${j}`} cx={p.x} cy={p.y} r={p.r} fill="#1A0E04" opacity={p.opacity} />
            ))}
            {/* moss at pillar base */}
            <ellipse cx={ms.cx} cy={roadTop - 1} rx={pillarW / 2 + 1} ry={2} fill={MOSS} opacity={0.25} />
            {/* carved inscription */}
            <text x={ms.cx} y={pyTop + 13} textAnchor="middle" fontSize="9" fontFamily={SERIF}
              fill={ms.reached ? INK : MUTE}>
              {ms.m}
            </text>
          </g>
        );
      })}
    </g>
  );
}