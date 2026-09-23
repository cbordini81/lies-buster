import React, { useMemo } from "react";
import { motion } from "framer-motion";
import RomanRoad from "@/components/RomanRoad";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#4A3728";
const MUTE = "#8B7355";
const LINE = "#A0522D";
const LINE_GLOW = "#D4A86A";

// Generated Southern live oak stages — sapling, maturing, ancient moss-draped
const STAGE_IMG = [
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/852836c44_generated_image.png",
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/6859478eb_generated_image.png",
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/f84733f7f_generated_image.png",
];

const MESSAGES = [
  { min: 0, text: "Your journey begins here. Like a sapling, every word you face sends down roots." },
  { min: 2, text: "You are growing stronger. Each analysis deepens your roots and raises your branches." },
  { min: 5, text: "Your roots are taking hold. You are learning to stand in your own truth." },
  { min: 15, text: "Your roots run deep now. Storms may come, but you stand grounded in your own truth." },
  { min: 35, text: "What an ancient strength you've grown. You are rooted, you are reaching, you are whole." },
  { min: 70, text: "You have become the oak. Unshakable, enduring, and fully your own." },
  { min: 90, text: "Your branches shelter others now. A living testament to all you have weathered and overcome." },
  { min: 111, text: "You are the ancient one. Wise, weathered, and wholly yourself — nothing left to prove." },
];

function pickMessage(total) {
  let msg = MESSAGES[0];
  for (const m of MESSAGES) if (total >= m.min) msg = m;
  return msg.text;
}

function growthTier(total) {
  if (total >= 111) return 7;
  if (total >= 90) return 6;
  if (total >= 70) return 5;
  if (total >= 35) return 4;
  if (total >= 15) return 3;
  if (total >= 5) return 2;
  if (total >= 2) return 1;
  return 0;
}

// Map growth tier to a tree stage: 0-2 sapling, 3-4 maturing, 5-7 ancient
function stageIndex(tier) {
  if (tier >= 5) return 2;
  if (tier >= 3) return 1;
  return 0;
}

function OakTree({ cx, groundY, total }) {
  const tier = growthTier(total);
  const active = stageIndex(tier);

  const imgW = 440;
  const imgH = 340;
  const ix = cx - imgW / 2;
  const iy = groundY - 320;

  return (
    <g>
      <defs>
        <filter id="groundShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
        </filter>
        <filter id="lineGlow" x="-20%" y="-50%" width="140%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        {/* Edge feather so the entire image melts into the cream card on all four sides */}
        <linearGradient id="featherTopV" gradientUnits="userSpaceOnUse" x1={ix} y1={iy} x2={ix} y2={iy + imgH * 0.16}>
          <stop offset="0%" stopColor="black" />
          <stop offset="100%" stopColor="white" />
        </linearGradient>
        <linearGradient id="featherBottomV" gradientUnits="userSpaceOnUse" x1={ix} y1={iy + imgH * 0.84} x2={ix} y2={iy + imgH}>
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </linearGradient>
        <linearGradient id="featherLeftH" gradientUnits="userSpaceOnUse" x1={ix} y1={iy} x2={ix + imgW * 0.12} y2={iy}>
          <stop offset="0%" stopColor="black" />
          <stop offset="100%" stopColor="white" />
        </linearGradient>
        <linearGradient id="featherRightH" gradientUnits="userSpaceOnUse" x1={ix + imgW * 0.88} y1={iy} x2={ix + imgW} y2={iy}>
          <stop offset="0%" stopColor="white" />
          <stop offset="100%" stopColor="black" />
        </linearGradient>
        <mask id="treeFeather" maskUnits="userSpaceOnUse" x={ix} y={iy} width={imgW} height={imgH}>
          <rect x={ix} y={iy} width={imgW} height={imgH} fill="white" />
          <rect x={ix} y={iy} width={imgW} height={imgH * 0.16} fill="url(#featherTopV)" />
          <rect x={ix} y={iy + imgH * 0.84} width={imgW} height={imgH * 0.16} fill="url(#featherBottomV)" />
          <rect x={ix} y={iy} width={imgW * 0.12} height={imgH} fill="url(#featherLeftH)" />
          <rect x={ix + imgW * 0.88} y={iy} width={imgW * 0.12} height={imgH} fill="url(#featherRightH)" />
        </mask>
      </defs>

      {/* Soft grounding shadow under the tree */}
      <ellipse cx={cx} cy={groundY + 10} rx={130} ry={15} fill="#3D3025" opacity={0.18} filter="url(#groundShadow)" />

      {/* The live oak — three stages crossfade as the user grows */}
      {STAGE_IMG.map((src, i) => (
        <motion.image
          key={i}
          href={src}
          x={ix}
          y={iy}
          width={imgW}
          height={imgH}
          preserveAspectRatio="xMidYMax meet"
          mask="url(#treeFeather)"
          initial={{ opacity: 0 }}
          animate={{ opacity: i === active ? 1 : 0 }}
          transition={{ duration: 0.9, ease: "easeInOut" }}
        />
      ))}

      {/* Gold sparkles scattered along the feathered edge to disguise the seam */}
      {[
        [ix + imgW * 0.04, iy + imgH * 0.10],
        [ix + imgW * 0.16, iy + imgH * 0.04],
        [ix + imgW * 0.34, iy + imgH * 0.06],
        [ix + imgW * 0.52, iy + imgH * 0.03],
        [ix + imgW * 0.70, iy + imgH * 0.05],
        [ix + imgW * 0.86, iy + imgH * 0.09],
        [ix + imgW * 0.96, iy + imgH * 0.22],
        [ix + imgW * 0.97, iy + imgH * 0.42],
        [ix + imgW * 0.95, iy + imgH * 0.62],
        [ix + imgW * 0.96, iy + imgH * 0.80],
        [ix + imgW * 0.84, iy + imgH * 0.93],
        [ix + imgW * 0.64, iy + imgH * 0.97],
        [ix + imgW * 0.44, iy + imgH * 0.95],
        [ix + imgW * 0.24, iy + imgH * 0.92],
        [ix + imgW * 0.08, iy + imgH * 0.86],
        [ix + imgW * 0.03, iy + imgH * 0.66],
        [ix + imgW * 0.04, iy + imgH * 0.44],
        [ix + imgW * 0.05, iy + imgH * 0.24],
      ].map(([sx, sy], i) => (
        <text
          key={i}
          x={sx}
          y={sy}
          fontSize={i % 3 === 0 ? 13 : 9}
          fill={LINE_GLOW}
          opacity={0.55}
          textAnchor="middle"
          fontFamily={SERIF}
        >
          ✦
        </text>
      ))}
    </g>
  );
}

export default function JourneyOak({ data }) {
  const rows = useMemo(() => data.filter((d) => d.count > 0), [data]);

  const total = rows.reduce((s, d) => s + d.count, 0);
  const message = pickMessage(total);

  if (rows.length === 0) {
    return (
      <p className="text-sm italic" style={{ fontFamily: SERIF, color: MUTE }}>
        Your journey begins here. Like a sapling, every word you face sends down roots.
      </p>
    );
  }

  const W = 760;
  const H = 500;
  const groundY = 325;
  const treeCx = W / 2;

  // The trend line lives in a band around the ground line so it glows along the
  // roots without cutting through the trunk.
  const plotL = 54;
  const plotR = W - 30;
  const plotW = plotR - plotL;
  const baseLine = groundY + 30;
  const peakTop = groundY - 34;

  const roadTop = baseLine + 39;
  const roadHeight = 40;

  const maxCount = Math.max(...rows.map((d) => d.count), 1);

  const x = (i) => plotL + (plotW * i) / Math.max(1, rows.length - 1);
  const y = (count) => baseLine - (count / maxCount) * (baseLine - peakTop);

  const pts = rows.map((d, i) => [x(i), y(d.count)]);
  let linePath = `M ${pts[0][0]} ${pts[0][1]}`;
  for (let i = 1; i < pts.length; i++) {
    const [px, py] = pts[i - 1];
    const [cx, cy] = pts[i];
    const midX = (px + cx) / 2;
    linePath += ` Q ${px} ${py} ${midX} ${(py + cy) / 2}`;
  }
  linePath += ` T ${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`;

  const areaPath = `${linePath} L ${pts[pts.length - 1][0]} ${baseLine} L ${pts[0][0]} ${baseLine} Z`;

  return (
    <div>
      <p className="text-sm italic mb-4 leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
        “{message}”
      </p>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 560 }}>
          <defs>
            <linearGradient id="journeyArea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={LINE_GLOW} stopOpacity={0.4} />
              <stop offset="100%" stopColor={LINE_GLOW} stopOpacity={0.03} />
            </linearGradient>
          </defs>

          {/* Ground line */}
          <line x1={plotL} y1={baseLine} x2={plotR} y2={baseLine} stroke={INK} strokeWidth={1} opacity={0.4} />

          {/* Area under the line (behind tree) */}
          <path d={areaPath} fill="url(#journeyArea)" />

          {/* The live oak — sapling from the start, growing with the journey */}
          <OakTree cx={treeCx} groundY={groundY} total={total} />

          {/* Trend line — glowing, on top so it stays visible */}
          <path d={linePath} fill="none" stroke={LINE_GLOW} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.35} filter="url(#lineGlow)" />
          <path d={linePath} fill="none" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.9} />

          {/* Milestone dots */}
          {pts.map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r={3} fill={LINE} stroke="#FAF4EA" strokeWidth={1.2} />
          ))}

          {/* Roman road with stone milestones */}
          <RomanRoad
            x0={plotL}
            x1={plotR}
            roadTop={roadTop}
            roadHeight={roadHeight}
            total={total}
          />

          {/* Start & end labels */}
          {rows.length === 1 ? (
            <text x={W / 2} y={roadTop + roadHeight + 14} textAnchor="middle" fontSize="10" fill={MUTE} fontFamily={SERIF}>
              {rows[0].date}
            </text>
          ) : (
            <>
              <text x={plotL} y={roadTop + roadHeight + 14} textAnchor="start" fontSize="10" fill={MUTE} fontFamily={SERIF}>
                {rows[0].date}
              </text>
              <text x={plotR} y={roadTop + roadHeight + 14} textAnchor="end" fontSize="10" fill={MUTE} fontFamily={SERIF}>
                {rows[rows.length - 1].date}
              </text>
            </>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-between mt-2">
        <span className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>
          {rows.length === 1 ? "Day 1 of your journey" : `Day ${rows.length} of your journey`}
        </span>
        <span className="text-xs" style={{ fontFamily: SERIF, color: INK }}>
          {total} {total === 1 ? "power step" : "power steps"}
        </span>
      </div>
    </div>
  );
}