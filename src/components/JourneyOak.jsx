import React, { useMemo } from "react";
import { motion } from "framer-motion";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#4A3728";
const MUTE = "#8B7355";
const BARK = "#5C4A3A";
const BARK_LIGHT = "#7A6452";
const LEAF = "#5C7A4E";
const LEAF_DARK = "#3F5A36";
const LEAF_LIGHT = "#7A9A68";
const LINE = "#A0522D";
const LINE_GLOW = "#D4A86A";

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

function OakTree({ cx, groundY, total }) {
  const tier = growthTier(total);
  // Canopy clusters — each unlocks at a growth tier, blooming in organically
  const canopy = [
    { x: cx, y: groundY - 150, r: 70, tier: 0 },
    { x: cx - 70, y: groundY - 120, r: 55, tier: 1 },
    { x: cx + 70, y: groundY - 120, r: 55, tier: 2 },
    { x: cx - 120, y: groundY - 90, r: 45, tier: 3 },
    { x: cx + 120, y: groundY - 90, r: 45, tier: 4 },
    { x: cx - 40, y: groundY - 180, r: 48, tier: 5 },
    { x: cx + 40, y: groundY - 180, r: 48, tier: 6 },
    { x: cx, y: groundY - 210, r: 42, tier: 7 },
  ];
  // Extra sprouts that appear at the fullest growth
  const sprouts = [
    { x: cx - 95, y: groundY - 165, r: 26 },
    { x: cx + 95, y: groundY - 165, r: 26 },
    { x: cx - 30, y: groundY - 215, r: 30 },
    { x: cx + 30, y: groundY - 215, r: 30 },
  ];

  return (
    <g>
      <defs>
        <radialGradient id="canopyGrad" cx="40%" cy="35%" r="70%">
          <stop offset="0%" stopColor={LEAF_LIGHT} />
          <stop offset="60%" stopColor={LEAF} />
          <stop offset="100%" stopColor={LEAF_DARK} />
        </radialGradient>
        <linearGradient id="barkGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={BARK} />
          <stop offset="50%" stopColor={BARK_LIGHT} />
          <stop offset="100%" stopColor={BARK} />
        </linearGradient>
      </defs>

      {/* Roots */}
      <g stroke={BARK} strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.85}>
        <path d={`M ${cx - 18} ${groundY} C ${cx - 50} ${groundY + 8}, ${cx - 80} ${groundY + 6}, ${cx - 110} ${groundY + 18}`} />
        <path d={`M ${cx - 14} ${groundY} C ${cx - 30} ${groundY + 14}, ${cx - 45} ${groundY + 22}, ${cx - 60} ${groundY + 30}`} />
        <path d={`M ${cx + 18} ${groundY} C ${cx + 50} ${groundY + 8}, ${cx + 80} ${groundY + 6}, ${cx + 110} ${groundY + 18}`} />
        <path d={`M ${cx + 14} ${groundY} C ${cx + 30} ${groundY + 14}, ${cx + 45} ${groundY + 22}, ${cx + 60} ${groundY + 30}`} />
        <path d={`M ${cx} ${groundY + 4} C ${cx - 8} ${groundY + 18}, ${cx + 8} ${groundY + 18}, ${cx} ${groundY + 28}`} />
      </g>

      {/* Trunk */}
      <path
        d={`M ${cx - 20} ${groundY}
            C ${cx - 26} ${groundY - 40}, ${cx - 22} ${groundY - 80}, ${cx - 28} ${groundY - 110}
            L ${cx - 16} ${groundY - 130}
            C ${cx - 10} ${groundY - 120}, ${cx - 8} ${groundY - 100}, ${cx - 6} ${groundY - 70}
            L ${cx + 6} ${groundY - 70}
            C ${cx + 8} ${groundY - 100}, ${cx + 10} ${groundY - 120}, ${cx + 16} ${groundY - 130}
            L ${cx + 28} ${groundY - 110}
            C ${cx + 22} ${groundY - 80}, ${cx + 26} ${groundY - 40}, ${cx + 20} ${groundY}
            Z`}
        fill="url(#barkGrad)"
        stroke={BARK}
        strokeWidth={1.2}
      />
      {/* Bark texture */}
      <g stroke={BARK} strokeWidth={1} fill="none" opacity={0.5}>
        <path d={`M ${cx - 14} ${groundY - 20} C ${cx - 18} ${groundY - 60}, ${cx - 14} ${groundY - 100}, ${cx - 18} ${groundY - 120}`} />
        <path d={`M ${cx} ${groundY - 10} C ${cx - 2} ${groundY - 50}, ${cx + 2} ${groundY - 90}, ${cx} ${groundY - 120}`} />
        <path d={`M ${cx + 14} ${groundY - 20} C ${cx + 18} ${groundY - 60}, ${cx + 14} ${groundY - 100}, ${cx + 18} ${groundY - 120}`} />
      </g>

      {/* Main branches */}
      <g stroke={BARK} strokeWidth={7} strokeLinecap="round" fill="none">
        <path d={`M ${cx - 18} ${groundY - 125} C ${cx - 60} ${groundY - 150}, ${cx - 110} ${groundY - 140}, ${cx - 150} ${groundY - 160}`} />
        <path d={`M ${cx + 18} ${groundY - 125} C ${cx + 60} ${groundY - 150}, ${cx + 110} ${groundY - 140}, ${cx + 150} ${groundY - 160}`} />
        <path d={`M ${cx - 10} ${groundY - 140} C ${cx - 30} ${groundY - 180}, ${cx - 20} ${groundY - 200}, ${cx - 10} ${groundY - 220}`} />
        <path d={`M ${cx + 10} ${groundY - 140} C ${cx + 30} ${groundY - 180}, ${cx + 20} ${groundY - 200}, ${cx + 10} ${groundY - 220}`} />
        <path d={`M ${cx} ${groundY - 145} C ${cx} ${groundY - 190}, ${cx} ${groundY - 220}, ${cx} ${groundY - 240}`} />
      </g>
      {/* Secondary branches */}
      <g stroke={BARK} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.9}>
        <path d={`M ${cx - 90} ${groundY - 148} C ${cx - 110} ${groundY - 130}, ${cx - 130} ${groundY - 120}, ${cx - 140} ${groundY - 110}`} />
        <path d={`M ${cx + 90} ${groundY - 148} C ${cx + 110} ${groundY - 130}, ${cx + 130} ${groundY - 120}, ${cx + 140} ${groundY - 110}`} />
        <path d={`M ${cx - 120} ${groundY - 158} C ${cx - 140} ${groundY - 175}, ${cx - 150} ${groundY - 190}, ${cx - 155} ${groundY - 200}`} />
        <path d={`M ${cx + 120} ${groundY - 158} C ${cx + 140} ${groundY - 175}, ${cx + 150} ${groundY - 190}, ${cx + 155} ${groundY - 200}`} />
      </g>

      {/* Canopy — clusters bloom in as growth rises */}
      {canopy.map((c, i) => {
        if (c.tier > tier) return null;
        return (
          <motion.circle
            key={i}
            cx={c.x}
            cy={c.y}
            r={c.r}
            fill="url(#canopyGrad)"
            initial={{ scale: 0, opacity: 0, originX: `${c.x}px`, originY: `${c.y}px` }}
            animate={{ scale: 1, opacity: 0.92 }}
            transition={{ type: "spring", stiffness: 60, damping: 12, delay: 0.2 + i * 0.18 }}
            style={{ transformOrigin: `${c.x}px ${c.y}px` }}
          />
        );
      })}
      {/* Extra sprouts at fullest growth */}
      {tier >= 7 &&
        sprouts.map((c, i) => (
          <motion.circle
            key={`s${i}`}
            cx={c.x}
            cy={c.y}
            r={c.r}
            fill="url(#canopyGrad)"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 0.85 }}
            transition={{ type: "spring", stiffness: 55, damping: 11, delay: 0.4 + i * 0.15 }}
            style={{ transformOrigin: `${c.x}px ${c.y}px` }}
          />
        ))}
      {/* Canopy highlights */}
      {canopy.map((c, i) => {
        if (c.tier > tier) return null;
        return (
          <motion.circle
            key={`h${i}`}
            cx={c.x - c.r * 0.3}
            cy={c.y - c.r * 0.3}
            r={c.r * 0.35}
            fill={LEAF_LIGHT}
            initial={{ opacity: 0 }}
            animate={{ opacity: 0.35 }}
            transition={{ duration: 0.8, delay: 0.5 + i * 0.18 }}
          />
        );
      })}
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

  const W = 720;
  const H = 420;
  const groundY = 300;
  const treeCx = W / 2;

  // Graph geometry: line flows across full width, weaving around the tree
  const plotL = 54;
  const plotR = W - 30;
  const plotW = plotR - plotL;
  const baseLine = groundY + 26; // baseline near the roots
  const peakTop = groundY - 70; // peaks rise toward the canopy

  const maxCount = Math.max(...rows.map((d) => d.count), 1);

  const x = (i) => plotL + (plotW * i) / Math.max(1, rows.length - 1);
  const y = (count) => baseLine - (count / maxCount) * (baseLine - peakTop);

  // Build the flowing path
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
      {/* Affirming message */}
      <p className="text-sm italic mb-4 leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
        “{message}”
      </p>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 520 }}>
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

          {/* The line itself (behind the trunk, in front of area) */}
          <path d={linePath} fill="none" stroke={LINE} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" opacity={0.85} />

          {/* The ancient oak */}
          <OakTree cx={treeCx} groundY={groundY} total={total} />

          {/* Milestone dots on top of everything */}
          {pts.map(([px, py], i) => (
            <circle key={i} cx={px} cy={py} r={3} fill={LINE} stroke="#FAF4EA" strokeWidth={1.2} />
          ))}

          {/* Start & end labels — anchored to plot edges so they never overlap */}
          {rows.length === 1 ? (
            <text x={W / 2} y={baseLine + 18} textAnchor="middle" fontSize="10" fill={MUTE} fontFamily={SERIF}>
              {rows[0].date}
            </text>
          ) : (
            <>
              <text x={plotL} y={baseLine + 18} textAnchor="start" fontSize="10" fill={MUTE} fontFamily={SERIF}>
                {rows[0].date}
              </text>
              <text x={plotR} y={baseLine + 18} textAnchor="end" fontSize="10" fill={MUTE} fontFamily={SERIF}>
                {rows[rows.length - 1].date}
              </text>
            </>
          )}

          {/* Hallmarks — milestone markers at 2, 5, 15, 35, 70, 90, 111 */}
          {(() => {
            const HALLMARKS = [2, 5, 15, 35, 70, 90, 111];
            const cellGap = 6;
            const cellW = (plotW - cellGap * (HALLMARKS.length - 1)) / HALLMARKS.length;
            const cellH = 14;
            const gridY = baseLine + 30;
            return HALLMARKS.map((m, i) => {
              const cx = plotL + i * (cellW + cellGap);
              const reached = total >= m;
              return (
                <g key={`h${i}`}>
                  <rect
                    x={cx}
                    y={gridY}
                    width={cellW}
                    height={cellH}
                    rx={3}
                    fill={reached ? LINE : "none"}
                    stroke={LINE}
                    strokeWidth={1}
                    opacity={reached ? 0.9 : 0.35}
                  />
                  <text
                    x={cx + cellW / 2}
                    y={gridY + cellH / 2 + 3}
                    textAnchor="middle"
                    fontSize="9"
                    fontFamily={SERIF}
                    fill={reached ? "#FAF4EA" : MUTE}
                  >
                    {m}
                  </text>
                </g>
              );
            });
          })()}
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