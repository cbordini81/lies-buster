import React from "react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const STONE = "#9C8B72";
const STONE_LIGHT = "#B8A78A";
const STONE_DARK = "#6E5E48";
const STONE_WORN = "#8A7960";
const MORTAR = "#C9BFA8";
const INK = "#4A3728";
const MUTE = "#8B7355";

const HALLMARKS = [2, 5, 15, 35, 70, 90, 111];

export default function RomanRoad({ x0, x1, roadTop, roadHeight, total }) {
  const roadW = x1 - x0;
  const roadBottom = roadTop + roadHeight;

  // Cobblestones — staggered rows of worn paving slabs
  const rows = 2;
  const stonesPerRow = Math.max(8, Math.ceil(roadW / 18));
  const stoneW = roadW / stonesPerRow;
  const stoneH = roadHeight / rows;

  // Milestone pillars evenly spaced along the road
  const msGap = roadW / HALLMARKS.length;
  const milestones = HALLMARKS.map((m, i) => ({
    m,
    cx: x0 + msGap * (i + 0.5),
    reached: total >= m,
  }));

  const pillarW = 18;
  const pillarH = 20;

  return (
    <g>
      <defs>
        <linearGradient id="roadStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={STONE_LIGHT} />
          <stop offset="100%" stopColor={STONE} />
        </linearGradient>
        <linearGradient id="pillarStone" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={STONE_LIGHT} />
          <stop offset="55%" stopColor={STONE} />
          <stop offset="100%" stopColor={STONE_DARK} />
        </linearGradient>
      </defs>

      {/* Road bed */}
      <rect x={x0} y={roadTop} width={roadW} height={roadHeight} fill="url(#roadStone)" stroke={STONE_DARK} strokeWidth={0.8} rx={2} />

      {/* Worn cart tracks — two faint parallel grooves */}
      <line x1={x0} y1={roadTop + roadHeight * 0.4} x2={x1} y2={roadTop + roadHeight * 0.4} stroke={STONE_DARK} strokeWidth={1} opacity={0.25} />
      <line x1={x0} y1={roadTop + roadHeight * 0.65} x2={x1} y2={roadTop + roadHeight * 0.65} stroke={STONE_DARK} strokeWidth={1} opacity={0.25} />

      {/* Cobblestones */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: stonesPerRow }).map((_, c) => {
          const offset = r % 2 === 0 ? 0 : stoneW / 2;
          const sx = x0 + c * stoneW + offset;
          const sy = roadTop + r * stoneH;
          const worn = (c * 7 + r * 13) % 5 === 0;
          return (
            <rect
              key={`${r}-${c}`}
              x={sx + 1}
              y={sy + 1}
              width={stoneW - 2}
              height={stoneH - 2}
              rx={2}
              fill={worn ? STONE_WORN : STONE}
              stroke={MORTAR}
              strokeWidth={0.6}
            />
          );
        })
      )}

      {/* Stone milestone pillars standing on the road */}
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
            {/* carved inscription */}
            <text
              x={ms.cx}
              y={pyTop + 13}
              textAnchor="middle"
              fontSize="9"
              fontFamily={SERIF}
              fill={ms.reached ? INK : MUTE}
            >
              {ms.m}
            </text>
          </g>
        );
      })}
    </g>
  );
}