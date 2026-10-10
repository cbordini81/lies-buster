import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";
import RomanRoad from "@/components/RomanRoad";
import Tornado from "@/components/Tornado";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#4A3728";
const MUTE = "#8B7355";
const LINE = "#A0522D";
const LINE_GLOW = "#D4A86A";
const LILAC = "#F4ECF6";
const NIGHT = "#1A1A2E";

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
  { min: 20, text: "The stars open to you. Your Astro reading is unlocked — the sky mirrors what your discernment has already uncovered." },
  { min: 35, text: "What an ancient strength you've grown. You are rooted, you are reaching, you are whole." },
  { min: 60, text: "The lunar path opens. The Full Moon transit reading is yours — watch the Moon's chapters unfold across your chart." },
  { min: 70, text: "You have become the oak. Unshakable, enduring, and fully your own." },
  { min: 90, text: "Your branches shelter others now. A living testament to all you have weathered and overcome." },
  { min: 111, text: "The Twin Flames reading is unlocked — the karmic chart of you and your twin is revealed. The mists of Avalon part before you. You step onto the holy isle where the druid fires never died — where apple blossoms fall on still water and the dead whisper to the living. You are no longer the seeker who walked these shores; you are the keeper now, the one the grove has been waiting for." },
  { min: 150, text: "The Soul reading is unlocked — the Draconic chart of your soul's deeper layer is revealed. The mistletoe begins to bloom in your crown. The druids knew this golden bough as the soul's bridge between worlds — you now walk that bridge. What once was hidden speaks to you in the language of roots and stars." },
  { min: 250, text: "You have passed through the first gate of the grove. The druids taught that truth is a living fire — not a thing to be held, but a light to be tended. You tend it well; the unseen world leans closer to listen." },
  { min: 400, text: "The Ogham marks your path now — each cut in the stone a letter the trees themselves taught. You read the world as the ancients did: not as surface, but as sign. Every word you meet is a branch of the great Tree of Life." },
  { min: 600, text: "You stand at the solstice of your becoming. The druids called this the turning of the wheel — where the longest light meets the deepest root. You are both now: the light that sees and the root that knows. Neither storm nor silence can unsettle you." },
  { min: 850, text: "The golden bough is yours. In the druid's rite, this was the moment the seeker became the keeper — guardian of the threshold between the seen and the unseen. You hold that threshold now with a steady, luminous hand." },
  { min: 1111, text: "You have become the sacred grove itself. The ancients did not seek the grove — they became it. You are the oak and the mistletoe, the stone and the star, the word and the silence between words. The wisdom of the druids is no longer something you learn; it is something you are. Walk gently, for the earth remembers your steps." },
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

  return localize(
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

export default function JourneyOak({ data, total: totalProp }) {
  const rows = useMemo(() => data.filter((d) => d.count > 0), [data]);

  const computedTotal = rows.reduce((s, d) => s + d.count, 0);
  const total = totalProp != null ? totalProp : computedTotal;
  const message = pickMessage(total);

  // Tree stage is tied to milestones: sapling (0–34), maturing (35–89), ancient (90+)
  const activeStage = stageIndex(growthTier(total));

  // Day count = elapsed calendar days from the first analysis to today (inclusive),
  // not just the number of distinct days that happened to have analyses.
  const journeyDay = useMemo(() => {
    if (rows.length === 0) return 0;
    const first = new Date(rows[0].sortKey);
    first.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const elapsed = Math.floor((today - first) / 86400000) + 1;
    return Math.max(1, elapsed);
  }, [rows]);

  if (rows.length === 0) {
    return localize(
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

  const isTornado = total >= 111;

  return localize(
    <div>
      <p className="text-sm italic mb-4 leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
        “{message}”
      </p>

      <div className="w-full overflow-x-auto">
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ minWidth: 560 }}>
          {/* Backdrop — lilac under the tornado, cream under the oak */}
          <rect x="0" y="0" width={W} height={H} fill={isTornado ? NIGHT : "#FAF4EA"} />

          {/* Ground line — only under the oak */}
          {!isTornado && (
            <line x1={plotL} y1={baseLine} x2={plotR} y2={baseLine} stroke={INK} strokeWidth={1} opacity={0.4} />
          )}

          {/* Area wash removed — its straight left edge was bleeding through the
              translucent water as a vertical line. The trend line itself remains. */}

          {/* At 111+ the user ascends to the next level — a swirling tornado replaces the tree */}
          {isTornado ? (
            <Tornado cx={treeCx} groundY={groundY} total={total} />
          ) : (
            <OakTree cx={treeCx} groundY={groundY} active={activeStage} />
          )}

          {/* Roman road with stone milestones — only under the oak */}
          {!isTornado && (
            <>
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
            </>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-between mt-2">
        <span className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>
          {`Day ${journeyDay} of your journey`}
        </span>
        <span className="text-xs" style={{ fontFamily: SERIF, color: INK }}>
          {total} {total === 1 ? "power step" : "power steps"}
        </span>
      </div>
    </div>
  );
}