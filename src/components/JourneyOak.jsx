import React, { useMemo } from "react";
import { motion } from "framer-motion";
import RomanRoad from "@/components/RomanRoad";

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

  // Deterministic pseudo-random so organic shapes stay stable across renders
  const rng = (n) => {
    const x = Math.sin(n * 12.9898) * 43758.5453;
    return x - Math.floor(x);
  };

  // Smooth organic blob — closed bezier through midpoints with irregular radius
  const blob = (bcx, bcy, r, points, irregularity, seed) => {
    const verts = [];
    for (let i = 0; i < points; i++) {
      const a = (i / points) * Math.PI * 2;
      const rr = r * (1 - irregularity + rng(seed + i * 1.7) * irregularity * 2);
      verts.push([bcx + Math.cos(a) * rr, bcy + Math.sin(a) * rr * 0.82]);
    }
    const N = verts.length;
    const mid = (i, j) => [((verts[i][0] + verts[j][0]) / 2).toFixed(1), ((verts[i][1] + verts[j][1]) / 2).toFixed(1)];
    const [sx, sy] = mid(N - 1, 0);
    let p = `M ${sx} ${sy} `;
    for (let i = 0; i < N; i++) {
      const [mx, my] = mid(i, (i + 1) % N);
      p += `Q ${verts[i][0].toFixed(1)} ${verts[i][1].toFixed(1)} ${mx} ${my} `;
    }
    return p + "Z";
  };

  // Canopy clusters — three depth layers (back / mid / front) for richness
  const clusters = [
    // BACK — darker, behind branches
    { x: cx - 128, y: groundY - 92, r: 60, tier: 3, layer: 0, seed: 101, pts: 9 },
    { x: cx + 128, y: groundY - 92, r: 60, tier: 4, layer: 0, seed: 202, pts: 9 },
    { x: cx - 78, y: groundY - 172, r: 54, tier: 5, layer: 0, seed: 303, pts: 8 },
    { x: cx + 78, y: groundY - 172, r: 54, tier: 6, layer: 0, seed: 404, pts: 8 },
    { x: cx, y: groundY - 212, r: 52, tier: 7, layer: 0, seed: 505, pts: 8 },
    // MID — main body
    { x: cx, y: groundY - 148, r: 76, tier: 0, layer: 1, seed: 11, pts: 10 },
    { x: cx - 74, y: groundY - 118, r: 58, tier: 1, layer: 1, seed: 22, pts: 9 },
    { x: cx + 74, y: groundY - 118, r: 58, tier: 2, layer: 1, seed: 33, pts: 9 },
    { x: cx - 42, y: groundY - 186, r: 52, tier: 5, layer: 1, seed: 44, pts: 8 },
    { x: cx + 42, y: groundY - 186, r: 52, tier: 6, layer: 1, seed: 55, pts: 8 },
    { x: cx, y: groundY - 225, r: 46, tier: 7, layer: 1, seed: 66, pts: 8 },
    // FRONT — lighter, closest
    { x: cx - 28, y: groundY - 132, r: 42, tier: 1, layer: 2, seed: 77, pts: 8 },
    { x: cx + 36, y: groundY - 138, r: 44, tier: 2, layer: 2, seed: 88, pts: 8 },
    { x: cx - 102, y: groundY - 106, r: 40, tier: 3, layer: 2, seed: 99, pts: 8 },
    { x: cx + 102, y: groundY - 106, r: 40, tier: 4, layer: 2, seed: 111, pts: 8 },
    { x: cx - 14, y: groundY - 202, r: 38, tier: 6, layer: 2, seed: 122, pts: 7 },
    { x: cx + 22, y: groundY - 208, r: 40, tier: 7, layer: 2, seed: 133, pts: 7 },
  ];

  const layerFill = ["url(#canopyBack)", "url(#canopyGrad)", "url(#canopyFront)"];
  const layerOpacity = [0.88, 0.95, 0.93];
  const visible = clusters.filter((c) => c.tier <= tier);

  // Scattered individual leaves for texture across the visible canopy
  const leafSpots = [];
  visible.forEach((c) => {
    const n = Math.floor(c.r / 9);
    for (let i = 0; i < n; i++) {
      const a = rng(c.seed + i * 3.3) * Math.PI * 2;
      const dist = rng(c.seed + i * 7.7) * c.r * 0.88;
      leafSpots.push({
        x: c.x + Math.cos(a) * dist,
        y: c.y + Math.sin(a) * dist * 0.82,
        rot: rng(c.seed + i * 5.1) * 360,
        s: 3 + rng(c.seed + i * 9.9) * 2.5,
        layer: c.layer,
      });
    }
  });

  return (
    <g>
      <defs>
        <radialGradient id="canopyBack" cx="40%" cy="35%" r="75%">
          <stop offset="0%" stopColor={LEAF} />
          <stop offset="60%" stopColor={LEAF_DARK} />
          <stop offset="100%" stopColor="#2E4528" />
        </radialGradient>
        <radialGradient id="canopyGrad" cx="38%" cy="32%" r="72%">
          <stop offset="0%" stopColor={LEAF_LIGHT} />
          <stop offset="55%" stopColor={LEAF} />
          <stop offset="100%" stopColor={LEAF_DARK} />
        </radialGradient>
        <radialGradient id="canopyFront" cx="35%" cy="28%" r="70%">
          <stop offset="0%" stopColor="#9CBA88" />
          <stop offset="55%" stopColor={LEAF_LIGHT} />
          <stop offset="100%" stopColor={LEAF} />
        </radialGradient>
        <linearGradient id="barkGrad" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3D3025" />
          <stop offset="35%" stopColor={BARK_LIGHT} />
          <stop offset="65%" stopColor={BARK} />
          <stop offset="100%" stopColor="#3D3025" />
        </linearGradient>
        <radialGradient id="rootGrad" cx="50%" cy="0%" r="100%">
          <stop offset="0%" stopColor={BARK_LIGHT} />
          <stop offset="100%" stopColor="#3D3025" />
        </radialGradient>
      </defs>

      {/* Roots — spreading, branching, tapering */}
      <g stroke="url(#rootGrad)" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.82}>
        <path d={`M ${cx - 20} ${groundY} C ${cx - 55} ${groundY + 6}, ${cx - 90} ${groundY + 4}, ${cx - 125} ${groundY + 16}`} />
        <path d={`M ${cx - 125} ${groundY + 16} C ${cx - 145} ${groundY + 22}, ${cx - 155} ${groundY + 30}, ${cx - 168} ${groundY + 34}`} />
        <path d={`M ${cx - 16} ${groundY} C ${cx - 34} ${groundY + 12}, ${cx - 50} ${groundY + 22}, ${cx - 66} ${groundY + 32}`} />
        <path d={`M ${cx + 20} ${groundY} C ${cx + 55} ${groundY + 6}, ${cx + 90} ${groundY + 4}, ${cx + 125} ${groundY + 16}`} />
        <path d={`M ${cx + 125} ${groundY + 16} C ${cx + 145} ${groundY + 22}, ${cx + 155} ${groundY + 30}, ${cx + 168} ${groundY + 34}`} />
        <path d={`M ${cx + 16} ${groundY} C ${cx + 34} ${groundY + 12}, ${cx + 50} ${groundY + 22}, ${cx + 66} ${groundY + 32}`} />
        <path d={`M ${cx} ${groundY + 4} C ${cx - 10} ${groundY + 18}, ${cx + 10} ${groundY + 18}, ${cx} ${groundY + 30}`} />
      </g>
      <g stroke={BARK} strokeWidth={2.5} strokeLinecap="round" fill="none" opacity={0.6}>
        <path d={`M ${cx - 90} ${groundY + 4} C ${cx - 100} ${groundY + 12}, ${cx - 108} ${groundY + 18}, ${cx - 112} ${groundY + 26}`} />
        <path d={`M ${cx + 90} ${groundY + 4} C ${cx + 100} ${groundY + 12}, ${cx + 108} ${groundY + 18}, ${cx + 112} ${groundY + 26}`} />
      </g>

      {/* Trunk — wider base, flared buttresses */}
      <path
        d={`M ${cx - 30} ${groundY}
            C ${cx - 34} ${groundY - 30}, ${cx - 28} ${groundY - 70}, ${cx - 30} ${groundY - 105}
            L ${cx - 18} ${groundY - 132}
            C ${cx - 12} ${groundY - 122}, ${cx - 10} ${groundY - 100}, ${cx - 8} ${groundY - 68}
            L ${cx + 8} ${groundY - 68}
            C ${cx + 10} ${groundY - 100}, ${cx + 12} ${groundY - 122}, ${cx + 18} ${groundY - 132}
            L ${cx + 30} ${groundY - 105}
            C ${cx + 28} ${groundY - 70}, ${cx + 34} ${groundY - 30}, ${cx + 30} ${groundY}
            C ${cx + 22} ${groundY + 6}, ${cx - 22} ${groundY + 6}, ${cx - 30} ${groundY}
            Z`}
        fill="url(#barkGrad)"
        stroke="#3D3025"
        strokeWidth={1}
      />
      {/* Buttress roots flaring at the base */}
      <path d={`M ${cx - 30} ${groundY} C ${cx - 42} ${groundY - 8}, ${cx - 48} ${groundY - 4}, ${cx - 52} ${groundY + 2} L ${cx - 30} ${groundY + 2} Z`} fill="url(#barkGrad)" opacity={0.9} />
      <path d={`M ${cx + 30} ${groundY} C ${cx + 42} ${groundY - 8}, ${cx + 48} ${groundY - 4}, ${cx + 52} ${groundY + 2} L ${cx + 30} ${groundY + 2} Z`} fill="url(#barkGrad)" opacity={0.9} />

      {/* Bark grooves — deep vertical furrows */}
      <g stroke="#3D3025" strokeWidth={1.2} fill="none" opacity={0.55}>
        <path d={`M ${cx - 20} ${groundY - 18} C ${cx - 24} ${groundY - 55}, ${cx - 20} ${groundY - 95}, ${cx - 24} ${groundY - 122}`} />
        <path d={`M ${cx - 10} ${groundY - 14} C ${cx - 12} ${groundY - 50}, ${cx - 8} ${groundY - 90}, ${cx - 12} ${groundY - 120}`} />
        <path d={`M ${cx + 2} ${groundY - 10} C ${cx - 1} ${groundY - 48}, ${cx + 3} ${groundY - 88}, ${cx} ${groundY - 122}`} />
        <path d={`M ${cx + 12} ${groundY - 14} C ${cx + 14} ${groundY - 50}, ${cx + 10} ${groundY - 90}, ${cx + 14} ${groundY - 120}`} />
        <path d={`M ${cx + 22} ${groundY - 18} C ${cx + 24} ${groundY - 55}, ${cx + 20} ${groundY - 95}, ${cx + 24} ${groundY - 122}`} />
      </g>
      {/* Bark knots */}
      <ellipse cx={cx - 6} cy={groundY - 60} rx={3} ry={4} fill="#3D3025" opacity={0.5} />
      <ellipse cx={cx + 10} cy={groundY - 90} rx={2.5} ry={3} fill="#3D3025" opacity={0.45} />

      {/* BACK canopy layer — behind the branches */}
      {visible.filter((c) => c.layer === 0).map((c, i) => (
        <motion.path
          key={`b${i}`}
          d={blob(c.x, c.y, c.r, c.pts, 0.22, c.seed)}
          fill={layerFill[0]}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: layerOpacity[0] }}
          transition={{ type: "spring", stiffness: 55, damping: 12, delay: 0.15 + i * 0.12 }}
          style={{ transformOrigin: `${c.x}px ${c.y}px` }}
        />
      ))}

      {/* Primary branches — thick, tapering, organic */}
      <g stroke="url(#barkGrad)" strokeLinecap="round" fill="none">
        <path d={`M ${cx - 20} ${groundY - 128} C ${cx - 58} ${groundY - 150}, ${cx - 108} ${groundY - 138}, ${cx - 148} ${groundY - 158}`} strokeWidth={8} />
        <path d={`M ${cx + 20} ${groundY - 128} C ${cx + 58} ${groundY - 150}, ${cx + 108} ${groundY - 138}, ${cx + 148} ${groundY - 158}`} strokeWidth={8} />
        <path d={`M ${cx - 12} ${groundY - 142} C ${cx - 32} ${groundY - 180}, ${cx - 22} ${groundY - 205}, ${cx - 12} ${groundY - 228}`} strokeWidth={6} />
        <path d={`M ${cx + 12} ${groundY - 142} C ${cx + 32} ${groundY - 180}, ${cx + 22} ${groundY - 205}, ${cx + 12} ${groundY - 228}`} strokeWidth={6} />
        <path d={`M ${cx} ${groundY - 148} C ${cx - 4} ${groundY - 190}, ${cx + 4} ${groundY - 220}, ${cx} ${groundY - 245}`} strokeWidth={6} />
      </g>
      {/* Secondary branches */}
      <g stroke={BARK} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.92}>
        <path d={`M ${cx - 92} ${groundY - 146} C ${cx - 112} ${groundY - 128}, ${cx - 130} ${groundY - 118}, ${cx - 142} ${groundY - 108}`} />
        <path d={`M ${cx + 92} ${groundY - 146} C ${cx + 112} ${groundY - 128}, ${cx + 130} ${groundY - 118}, ${cx + 142} ${groundY - 108}`} />
        <path d={`M ${cx - 120} ${groundY - 156} C ${cx - 138} ${groundY - 172}, ${cx - 148} ${groundY - 188}, ${cx - 154} ${groundY - 200}`} />
        <path d={`M ${cx + 120} ${groundY - 156} C ${cx + 138} ${groundY - 172}, ${cx + 148} ${groundY - 188}, ${cx + 154} ${groundY - 200}`} />
        <path d={`M ${cx - 40} ${groundY - 175} C ${cx - 60} ${groundY - 165}, ${cx - 72} ${groundY - 155}, ${cx - 80} ${groundY - 142}`} />
        <path d={`M ${cx + 40} ${groundY - 175} C ${cx + 60} ${groundY - 165}, ${cx + 72} ${groundY - 155}, ${cx + 80} ${groundY - 142}`} />
      </g>
      {/* Tertiary twigs — fine reachers */}
      <g stroke={BARK_LIGHT} strokeWidth={2} strokeLinecap="round" fill="none" opacity={0.75}>
        <path d={`M ${cx - 140} ${groundY - 110} C ${cx - 150} ${groundY - 100}, ${cx - 156} ${groundY - 92}, ${cx - 160} ${groundY - 84}`} />
        <path d={`M ${cx + 140} ${groundY - 110} C ${cx + 150} ${groundY - 100}, ${cx + 156} ${groundY - 92}, ${cx + 160} ${groundY - 84}`} />
        <path d={`M ${cx - 150} ${groundY - 195} C ${cx - 158} ${groundY - 205}, ${cx - 162} ${groundY - 215}, ${cx - 164} ${groundY - 224}`} />
        <path d={`M ${cx + 150} ${groundY - 195} C ${cx + 158} ${groundY - 205}, ${cx + 162} ${groundY - 215}, ${cx + 164} ${groundY - 224}`} />
        <path d={`M ${cx - 14} ${groundY - 224} C ${cx - 22} ${groundY - 232}, ${cx - 28} ${groundY - 240}, ${cx - 30} ${groundY - 248}`} />
        <path d={`M ${cx + 14} ${groundY - 224} C ${cx + 22} ${groundY - 232}, ${cx + 28} ${groundY - 240}, ${cx + 30} ${groundY - 248}`} />
      </g>

      {/* MID canopy layer */}
      {visible.filter((c) => c.layer === 1).map((c, i) => (
        <motion.path
          key={`m${i}`}
          d={blob(c.x, c.y, c.r, c.pts, 0.2, c.seed)}
          fill={layerFill[1]}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: layerOpacity[1] }}
          transition={{ type: "spring", stiffness: 60, damping: 12, delay: 0.2 + i * 0.14 }}
          style={{ transformOrigin: `${c.x}px ${c.y}px` }}
        />
      ))}

      {/* FRONT canopy layer */}
      {visible.filter((c) => c.layer === 2).map((c, i) => (
        <motion.path
          key={`f${i}`}
          d={blob(c.x, c.y, c.r, c.pts, 0.2, c.seed)}
          fill={layerFill[2]}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: layerOpacity[2] }}
          transition={{ type: "spring", stiffness: 65, damping: 11, delay: 0.3 + i * 0.13 }}
          style={{ transformOrigin: `${c.x}px ${c.y}px` }}
        />
      ))}

      {/* Individual leaves scattered for texture */}
      {leafSpots.map((l, i) => (
        <ellipse
          key={`l${i}`}
          cx={l.x}
          cy={l.y}
          rx={l.s}
          ry={l.s * 0.5}
          fill={l.layer === 2 ? LEAF_LIGHT : l.layer === 1 ? LEAF : LEAF_DARK}
          transform={`rotate(${l.rot} ${l.x} ${l.y})`}
          opacity={0.8}
        />
      ))}

      {/* Sunlit canopy highlights */}
      {visible.map((c, i) => (
        <motion.ellipse
          key={`hl${i}`}
          cx={c.x - c.r * 0.32}
          cy={c.y - c.r * 0.36}
          rx={c.r * 0.3}
          ry={c.r * 0.22}
          fill="#B8D4A0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.3 }}
          transition={{ duration: 0.9, delay: 0.5 + i * 0.1 }}
        />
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

  const W = 720;
  const H = 460;
  const groundY = 305;
  const treeCx = W / 2;

  // Graph geometry: line flows across full width, weaving around the tree
  const plotL = 54;
  const plotR = W - 30;
  const plotW = plotR - plotL;
  const baseLine = groundY + 26; // baseline near the roots
  const peakTop = groundY - 70; // peaks rise toward the canopy

  // Roman road with stone milestones
  const roadTop = baseLine + 39;
  const roadHeight = 40;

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

          {/* Roman road with stone milestones at 2, 5, 15, 35, 70, 90, 111 */}
          <RomanRoad
            x0={plotL}
            x1={plotR}
            roadTop={roadTop}
            roadHeight={roadHeight}
            total={total}
          />

          {/* Start & end labels — anchored to plot edges below the road */}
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