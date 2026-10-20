import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";
import OakTree from "@/components/trends/OakTree";
import RomanRoad from "@/components/RomanRoad";
import Tornado from "@/components/Tornado";
import TornadoScene from "@/components/TornadoScene";
import OakScene from "@/components/OakScene";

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
  { min: 70, text: "You have become the oak. Unshakable, enduring, and fully your own." },
  { min: 90, text: "Your branches shelter others now. A living testament to all you have weathered and overcome." },
  { min: 111, text: "You've walked the full road — one hundred and eleven reckonings. The cycle resets, and your rewards await you once more. The Full Moon reading is unlocked — the lunar path and the houses it illuminates are revealed." },
  { min: 250, text: "You have passed through the first gate of the grove. The druids taught that truth is a living fire — not a thing to be held, but a light to be tended. You tend it well; the unseen world leans closer to listen. The Twin Flames reading is unlocked — the karmic chart of you and your twin is revealed." },
  { min: 400, text: "The Soul reading is unlocked — the Draconic chart of your soul's deeper layer is revealed. The Ogham marks your path now — each cut in the stone a letter the trees themselves taught. You read the world as the ancients did: not as surface, but as sign. Every word you meet is a branch of the great Tree of Life." },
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



export default function JourneyOak({ firstDate, lastDate, total }) {
  const message = pickMessage(total);
  const activeStage = stageIndex(growthTier(total));
  const journeyDay = useMemo(() => {
    if (!firstDate) return 0;
    const first = new Date(firstDate);
    first.setHours(0, 0, 0, 0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return Math.max(1, Math.floor((today - first) / 86400000) + 1);
  }, [firstDate]);
  const dateLabel = (date) => new Date(date).toLocaleDateString("en-AU", { day: "numeric", month: "short" });
  const sameDay = new Date(firstDate).toDateString() === new Date(lastDate).toDateString();

  if (!firstDate) {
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

  // Scene geometry, shared by the full canvas and the phone-sized crop of it.
  const oakScene = { width: W, height: H, cx: treeCx, groundY, plotL, plotR, baseLine, roadTop, roadHeight };

  return localize(
    <div>
      <p className="text-sm italic mb-4 leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
        “{message}”
      </p>

      {/* Phones: the same scene, cropped around the storm or the tree so the
          subject sits centred and legible rather than being clipped by the wide
          scrolling canvas. The full canvas below stays for larger screens. */}
      <div className="w-full sm:hidden">
        <svg
          viewBox={isTornado ? `${treeCx - 170} 0 340 ${H}` : `${treeCx - 220} 0 440 ${H}`}
          className="w-full"
        >
          {isTornado ? (
            <TornadoScene width={W} height={H} cx={treeCx} groundY={groundY} total={total} />
          ) : (
            <OakScene {...oakScene} total={total} treeSrc={STAGE_IMG[activeStage]} />
          )}
        </svg>
      </div>

      <div className="w-full overflow-x-auto hidden sm:block">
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
            <OakTree cx={treeCx} groundY={groundY} src={STAGE_IMG[activeStage]} />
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
              {sameDay ? (
                <text x={W / 2} y={roadTop + roadHeight + 14} textAnchor="middle" fontSize="10" fill={MUTE} fontFamily={SERIF}>
                  {dateLabel(firstDate)}
                </text>
              ) : (
                <>
                  <text x={plotL} y={roadTop + roadHeight + 14} textAnchor="start" fontSize="10" fill={MUTE} fontFamily={SERIF}>
                    {dateLabel(firstDate)}
                  </text>
                  <text x={plotR} y={roadTop + roadHeight + 14} textAnchor="end" fontSize="10" fill={MUTE} fontFamily={SERIF}>
                    {dateLabel(lastDate)}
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