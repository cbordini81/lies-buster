import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";
import OakTree from "@/components/trends/OakTree";
import RomanRoad from "@/components/RomanRoad";
import Tornado from "@/components/Tornado";
import TornadoScene from "@/components/TornadoScene";
import OakScene from "@/components/OakScene";
import { journeyMessage } from "@/lib/i18n/journeyMessages";
import { useLanguage } from "@/lib/i18n/LanguageContext";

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
  const { t, lang } = useLanguage();
  const message = journeyMessage(total, lang);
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
        {journeyMessage(0, lang)}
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
          {t("journey.day", { n: journeyDay })}
        </span>
        <span className="text-xs" style={{ fontFamily: SERIF, color: INK }}>
          {total} {total === 1 ? t("journey.powerStep") : t("journey.powerSteps")}
        </span>
      </div>
    </div>
  );
}