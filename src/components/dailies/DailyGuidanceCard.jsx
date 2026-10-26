import React from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { CANDY, CANDY_CSS, CANDY_STRIP, CANDY_SURFACE } from "@/components/dailies/candyTheme";

// The day's brief itself: the date, then the guidance, and nothing else. It
// wears the same Candy Confetti surface as the scroll above it, so the brief is
// never mistaken for the parchment Astro card. The reading never names a planet
// or an aspect, so the card shows none either.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function DailyGuidanceCard({ guidance, dateLabel, chartLabel }) {
  const { t } = useLanguage();

  return (
    <div className="dailies-candy relative rounded-[24px] p-2 mt-5 sm:rounded-[30px] sm:p-[10px] sm:mt-6" style={CANDY_SURFACE}>
      <style>{CANDY_CSS}</style>

      <div className="h-2.5 rounded-[14px] sm:h-3 sm:rounded-[18px]" style={{ background: CANDY_STRIP }} />

      <div className="relative px-4 py-[22px] sm:px-[35px] sm:py-[26px]">
        {/* The same sprinkles and sparks as the scroll, so the brief reads as
            the second half of one thing rather than another feature. */}
        <span className="candy-deco candy-sprinkle" style={{ left: "20px", top: "24px" }} />
        <span className="candy-deco candy-sprinkle candy-mint-piece hidden sm:block" style={{ right: "92px", top: "30px" }} />
        <span className="candy-deco candy-spark candy-spark-mint" style={{ right: "30px", top: "42%" }} />
        <span className="candy-deco candy-spark hidden sm:block" style={{ left: "26px", bottom: "34px" }} />

        <div className="relative z-10">
          <div className="text-center mb-4">
            <p
              className="text-[10px] font-extrabold uppercase"
              style={{ color: CANDY.orange, letterSpacing: "0.24em" }}
            >
              {t("dailies.today")}
            </p>
            <p className="text-[13px] italic mt-1" style={{ fontFamily: SERIF, color: CANDY.mute }}>
              {dateLabel}
            </p>
          </div>

          <div
            className="mx-auto mb-4 sm:mb-5"
            style={{ width: "64px", height: "1px", background: `linear-gradient(90deg, transparent, ${CANDY.pink}, transparent)` }}
          />

          <p
            className="text-[16px] leading-[1.78] whitespace-pre-line px-0.5 sm:px-2 sm:text-[15px]"
            style={{ fontFamily: SERIF, color: CANDY.ink }}
          >
            {guidance}
          </p>

          {/* The chart this brief was read from. The reading names no planet, so
              the card names no chart either: just the details the member gave,
              so they can see the brief follows the date of birth they entered. */}
          {chartLabel && (
            <p className="mt-4 text-center text-[10.5px] italic" style={{ fontFamily: SERIF, color: CANDY.mute }}>
              {t("dailies.readFor")} {chartLabel}
            </p>
          )}
        </div>
      </div>

      <div className="h-2.5 rounded-[14px] sm:h-3 sm:rounded-[18px]" style={{ background: CANDY_STRIP }} />
    </div>
  );
}