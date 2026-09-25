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
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/08239953d_generated_image.png",
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/2d01e64b1_generated_image.png",
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/5ec8b35f8_generated_image.png",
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

// Map growth tier to a tree stage: 0-3 sapling, 4-5 maturing (35-89), 6-7 ancient (90+)
function stageIndex(tier) {
  if (tier >= 6) return 2;
  if (tier >= 4) return 1;
  return 0;
}

function OakTree({ cx, groundY, active }) {
  const imgW = 400;
  const imgH = 310;
  const ix = cx - imgW / 2;
  const iy = groundY - 295;

  return (
    <g>
      <defs>
        <filter id="groundShadow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur in="SourceGraphic" stdDeviation="6" />
        </filter>
      </defs>

      {/* Soft grounding shadow under the tree */}
      <ellipse cx={cx} cy={groundY + 10} rx={130} ry={15} fill="#3D3025" opacity={0.18} filter="url(#groundShadow)" />

      {/* The live oak — three stages crossfade as the user grows.
          The generated images have pure-white backgrounds, so mix-blend-mode:
          multiply drops the white out entirely and leaves only the tree and its
          diffused water base blending straight into the cream card — no mask, no
          hard border, no vertical line. */}
      {STAGE_IMG.map((src, i) => (
        <motion.image
          key={i}
          href={src}
          x={ix}
          y={iy}
          width={imgW}
          height={imgH}
          initial={{ opacity: 0 }}
          animate={{ opacity: i === active ? 1 : 0 }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          style={{ mixBlendMode: "multiply" }}
        />
      ))}
    </g>
  );
}

export default function JourneyOak({ data }) {
  const rows = useMemo(() => data.filter((d) => d.count > 0), [data]);

  const total = rows.reduce((s, d) => s + d.count, 0);
  const message = pickMessage(total);

  // Tree stage is tied to milestones: sapling (0–34), maturing (35–89), ancient (90+)
  const activeStage = stageIndex(growthTier(total));

  if (rows.length === 0) {
    return (
      <p className="text-sm italic" style={{ fontFamily: SERIF, color: MUTE }}>
        Your journey begins here. Like a sapling, every word you face sends down roots.
      </p>
    );
  }

  const W = 760;
  const H = 420;
  const groundY = 295;
  const treeCx = W / 2;

  const plotL = 54;
  const plotR = W - 30;
  const baseLine = groundY + 30;

  const roadTop = baseLine + 39;
  const roadHeight = 40;

  return (
    <div>
      <p className="text-sm italic mb-4 leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
        “{message}”
      </p>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 560 }}>
          {/* Cream backdrop */}
          <rect x="0" y="0" width={W} height={H} fill="#FAF4EA" />

          {/* Ground line */}
          <line x1={plotL} y1={baseLine} x2={plotR} y2={baseLine} stroke={INK} strokeWidth={1} opacity={0.4} />

          {/* Area wash removed — its straight left edge was bleeding through the
              translucent water as a vertical line. The trend line itself remains. */}

          {/* The live oak — sapling from the start, growing with the journey */}
          <OakTree cx={treeCx} groundY={groundY} active={activeStage} />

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

      {/* Preview strip — all three stages shown large so you can see the detail */}
      <div className="flex items-end justify-center gap-4 mt-6 flex-wrap">
        {STAGE_IMG.map((src, i) => {
          const labels = ["Sapling", "Maturing", "Ancient"];
          const descs = ["0–34 steps", "35–89 steps", "90+ steps"];
          const isActive = i === activeStage;
          return (
            <div
              key={i}
              className="flex flex-col items-center gap-2 px-3 py-2 rounded-xl transition-all"
              style={{
                background: isActive ? "#F3E9D6" : "#FAF4EA",
                opacity: isActive ? 1 : 0.7,
                border: isActive ? "2px solid #D4A86A" : "1px solid #E8DCC8",
              }}
            >
              <div
                className="rounded-lg overflow-hidden flex items-end justify-center"
                style={{ background: "#FAF4EA", width: 220, height: 170 }}
              >
                <img
                  src={src}
                  alt={labels[i]}
                  style={{ width: 220, height: 170, objectFit: "contain", mixBlendMode: "multiply" }}
                />
              </div>
              <div className="text-center">
                <span
                  className="block text-sm font-semibold"
                  style={{ fontFamily: SERIF, color: isActive ? INK : MUTE }}
                >
                  {labels[i]}
                </span>
                <span
                  className="block text-[10px]"
                  style={{ fontFamily: SERIF, color: MUTE }}
                >
                  {descs[i]}
                </span>
              </div>
            </div>
          );
        })}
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