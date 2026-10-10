import React from "react";
import localize from "@/lib/i18n/localize";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

// Aged stone palette — darker, higher contrast, weathered
const STONE = "#7A6B58";
const STONE_LIGHT = "#C8B79A";
const STONE_DARK = "#4A3E30";
const STONE_WORN = "#6A5B48";
const STONE_COOL = "#6E665A";
const STONE_WARM = "#8A7458";
const MORTAR_DARK = "#3A3128";
const INK = "#3A2A1E";
const MUTE = "#8B7355";
const MOSS = "#4A6048";
const MOSS_DARK = "#2A4030";

// Milestone colors — cold gray when unreached, warm gold when reached
const REACHED_STONE = "#B89060";
const REACHED_LIGHT = "#E8C88A";
const REACHED_DARK = "#7A5A30";
const UNREACHED_STONE = "#6A6A62";
const UNREACHED_LIGHT = "#8A8A82";
const UNREACHED_DARK = "#3E3E36";

const HALLMARKS = [2, 5, 15, 20, 35, 60, 70, 90, 111];

// Feature unlock labels shown above their milestone pillar
const FEATURE_LABELS = {
  20: "Astro",
  60: "Full Moon",
  111: "Twin Flames",
};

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

  // === Pockmarks — deep worn pits ===
  const pockmarks = [];
  for (let i = 0; i < 420; i++) {
    const x = x0 + pr(i, 1) * roadW;
    const y = roadTop + pr(i, 2) * roadHeight;
    const size = 0.5 + pr(i, 3) * 1.8;
    const depth = 0.25 + pr(i, 4) * 0.4;
    const hlAngle = pr(i, 5) * Math.PI * 2;
    const hlOffset = size * 0.35;
    pockmarks.push({
      x, y, r: size, opacity: depth,
      hx: x + hlOffset * Math.cos(hlAngle),
      hy: y + hlOffset * Math.sin(hlAngle),
      hr: size * 0.5,
    });
  }

  // === Scratches — thin worn marks ===
  const scratches = [];
  for (let i = 0; i < 240; i++) {
    const x = x0 + pr(i, 6) * roadW;
    const y = roadTop + pr(i, 7) * roadHeight;
    const length = 2 + pr(i, 8) * 8;
    const width = 0.2 + pr(i, 9) * 0.4;
    const angle = (pr(i, 10) - 0.5) * 1.6;
    scratches.push({
      x1: x, y1: y,
      x2: x + length * Math.cos(angle),
      y2: y + length * Math.sin(angle),
      width, dark: i % 2 === 0,
    });
  }

  // === Moss / lichen — heavier, greener ===
  const moss = [];
  for (let i = 0; i < 130; i++) {
    const x = x0 + pr(i, 11) * roadW;
    const y = roadTop + pr(i, 12) * roadHeight;
    const size = 1.2 + pr(i, 13) * 5;
    moss.push({
      x, y, r: size,
      opacity: 0.1 + pr(i, 14) * 0.18,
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
      const depth = 0.25 + pr(idx, 23) * 0.35;
      pillarPockmarks.push({ x, y, r: size, opacity: depth, mi });
    }
  });

  const stoneColors = [STONE, STONE_WARM, STONE_COOL, STONE_WORN, STONE_DARK];

  return localize(
    <g>
      <defs>
        <linearGradient id="roadStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={STONE_LIGHT} />
          <stop offset="40%" stopColor={STONE} />
          <stop offset="100%" stopColor={STONE_DARK} />
        </linearGradient>

        <linearGradient id="pillarReached" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={REACHED_LIGHT} />
          <stop offset="55%" stopColor={REACHED_STONE} />
          <stop offset="100%" stopColor={REACHED_DARK} />
        </linearGradient>

        <linearGradient id="pillarUnreached" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={UNREACHED_LIGHT} />
          <stop offset="55%" stopColor={UNREACHED_STONE} />
          <stop offset="100%" stopColor={UNREACHED_DARK} />
        </linearGradient>

        <radialGradient id="pockmark" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#0A0602" stopOpacity="0.8" />
          <stop offset="50%" stopColor="#0A0602" stopOpacity="0.3" />
          <stop offset="80%" stopColor="#C8B79A" stopOpacity="0.06" />
          <stop offset="100%" stopColor="#C8B79A" stopOpacity="0" />
        </radialGradient>

        <radialGradient id="roadLight" cx="25%" cy="15%" r="80%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.15" />
          <stop offset="35%" stopColor="#FFFFFF" stopOpacity="0" />
          <stop offset="75%" stopColor="#000000" stopOpacity="0.15" />
          <stop offset="100%" stopColor="#000000" stopOpacity="0.4" />
        </radialGradient>

        {/* Dark aging vignette — deepens edges for old look */}
        <radialGradient id="ageVignette" cx="50%" cy="50%" r="60%">
          <stop offset="0%" stopColor="#000000" stopOpacity="0" />
          <stop offset="70%" stopColor="#000000" stopOpacity="0" />
          <stop offset="100%" stopColor="#1A0E04" stopOpacity="0.35" />
        </radialGradient>

        {/* Glow for reached milestones */}
        <filter id="reachedGlow" x="-80%" y="-80%" width="260%" height="260%">
          <feGaussianBlur stdDeviation="2.5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id="stoneGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.22" numOctaves="2" seed="5" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.25  0 0 0 0 0.18  0 0 0 0 0.1  0 0 0 0.35 0" />
        </filter>

        <filter id="roadFineGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="13" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.18 0" />
        </filter>

        <filter id="roadMicroGrain" x="0%" y="0%" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="1.6" numOctaves="1" seed="23" result="noise" />
          <feColorMatrix in="noise" type="matrix" values="0 0 0 0 0.4  0 0 0 0 0.3  0 0 0 0 0.18  0 0 0 0.12 0" />
        </filter>

        <clipPath id="roadClip">
          <rect x={x0} y={roadTop} width={roadW} height={roadHeight} rx={2} />
        </clipPath>
      </defs>

      {/* Road bed */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="url(#roadStone)" stroke={STONE_DARK} strokeWidth={1} rx={2} />

      {/* Surface grain noise */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="white" filter="url(#stoneGrain)" clipPath="url(#roadClip)" opacity={0.35} />
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="white" filter="url(#roadFineGrain)" clipPath="url(#roadClip)" opacity={0.18} />
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="white" filter="url(#roadMicroGrain)" clipPath="url(#roadClip)" opacity={0.1} />

      {/* Worn cart tracks — deeper, more visible */}
      <line x1={x0} y1={roadTop + roadHeight * 0.38} x2={x1} y2={roadTop + roadHeight * 0.38} stroke={STONE_DARK} strokeWidth={1.5} opacity={0.4} />
      <line x1={x0} y1={roadTop + roadHeight * 0.68} x2={x1} y2={roadTop + roadHeight * 0.68} stroke={STONE_DARK} strokeWidth={1.5} opacity={0.4} />

      {/* Cobblestones — varied, dark mortar, beveled */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: stonesPerRow }).map((_, c) => {
          const offset = r % 2 === 0 ? 0 : stoneW / 2;
          const sx = x0 + c * stoneW + offset;
          const sy = roadTop + r * stoneH;
          const colorIdx = Math.floor(pr(r * 100 + c, 15) * stoneColors.length);
          const baseColor = stoneColors[colorIdx];
          const worn = pr(r * 50 + c, 16) > 0.65;
          return localize(
            <g key={`${r}-${c}`}>
              <rect x={sx + 1} y={sy + 1} width={stoneW - 2} height={stoneH - 2} rx={2}
                fill={worn ? STONE_WORN : baseColor}
                stroke={MORTAR_DARK} strokeWidth={0.7} />
              <line x1={sx + 2} y1={sy + 2} x2={sx + stoneW - 2} y2={sy + 2} stroke={STONE_LIGHT} strokeWidth={0.6} opacity={0.35} />
              <line x1={sx + 2} y1={sy + stoneH - 2} x2={sx + stoneW - 2} y2={sy + stoneH - 2} stroke={STONE_DARK} strokeWidth={0.7} opacity={0.45} />
            </g>
          );
        })
      )}

      {/* Pockmarks */}
      <g clipPath="url(#roadClip)">
        {pockmarks.map((p, i) => (
          <g key={`pm${i}`}>
            <circle cx={p.x} cy={p.y} r={p.r} fill="url(#pockmark)" opacity={p.opacity} />
            <circle cx={p.hx} cy={p.hy} r={p.hr} fill={STONE_LIGHT} opacity={p.opacity * 0.2} />
          </g>
        ))}
      </g>

      {/* Scratches */}
      <g clipPath="url(#roadClip)">
        {scratches.map((s, i) => (
          <line key={`sc${i}`} x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2}
            stroke={s.dark ? "#0A0602" : STONE_LIGHT}
            strokeWidth={s.width}
            opacity={s.dark ? 0.35 : 0.18}
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* Moss / lichen */}
      <g clipPath="url(#roadClip)">
        {moss.map((m, i) => (
          <circle key={`ms${i}`} cx={m.x} cy={m.y} r={m.r}
            fill={m.dark ? MOSS_DARK : MOSS}
            opacity={m.opacity}
          />
        ))}
      </g>

      {/* Aging vignette — darkens edges for old look */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="url(#ageVignette)" rx={2} />

      {/* 3D lighting */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="url(#roadLight)" rx={2} />

      {/* Milestone pillars — gray when unreached, gold + glow when reached */}
      {milestones.map((ms, i) => {
        const px = ms.cx - pillarW / 2;
        const pyTop = roadTop - pillarH;
        const grad = ms.reached ? "url(#pillarReached)" : "url(#pillarUnreached)";
        const darkStroke = ms.reached ? REACHED_DARK : UNREACHED_DARK;
        const lightColor = ms.reached ? REACHED_LIGHT : UNREACHED_LIGHT;
        const inscColor = ms.reached ? "#3A2A0E" : "#5A5A52";
        return localize(
          <g key={`ms${i}`} filter={ms.reached ? "url(#reachedGlow)" : undefined}>
            {/* base block */}
            <rect x={px - 2} y={roadTop - 3} width={pillarW + 4} height={4} rx={1} fill={darkStroke} />
            {/* pillar */}
            <path
              d={`M ${px} ${roadTop} L ${px} ${pyTop + 6} Q ${px} ${pyTop} ${px + pillarW / 2} ${pyTop} Q ${px + pillarW} ${pyTop} ${px + pillarW} ${pyTop + 6} L ${px + pillarW} ${roadTop} Z`}
              fill={grad}
              stroke={darkStroke}
              strokeWidth={0.9}
            />
            {/* face highlight */}
            <rect x={px + 2} y={pyTop + 6} width={pillarW - 4} height={pillarH - 8} fill={lightColor} opacity={0.3} />
            {/* pockmarks */}
            {pillarPockmarks.filter((p) => p.mi === i).map((p, j) => (
              <circle key={`pp${j}`} cx={p.x} cy={p.y} r={p.r} fill="#0A0602" opacity={p.opacity} />
            ))}
            {/* moss at base */}
            <ellipse cx={ms.cx} cy={roadTop - 1} rx={pillarW / 2 + 1} ry={2} fill={MOSS} opacity={0.3} />
            {/* inscription */}
            <text x={ms.cx} y={pyTop + 13} textAnchor="middle" fontSize="9" fontFamily={SERIF}
              fill={inscColor} fontWeight={ms.reached ? "700" : "400"}>
              {ms.m}
            </text>
            {/* Feature unlock label — small italic text above the pillar */}
            {FEATURE_LABELS[ms.m] && (
              <text x={ms.cx} y={pyTop - 5} textAnchor="middle" fontSize="7" fontFamily={SERIF}
                fontStyle="italic"
                fill={ms.reached ? REACHED_DARK : UNREACHED_DARK}
                fontWeight={ms.reached ? "600" : "400"}
                stroke="#FAF4EA"
                strokeWidth="2.5"
                paintOrder="stroke"
                style={{ letterSpacing: "0.3px" }}>
                {FEATURE_LABELS[ms.m]}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}