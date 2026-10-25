import React from "react";
import { Sun } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The day's brief itself: the date, then the guidance, and nothing else. The
// reading never names a planet or an aspect, so the card shows none either.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

export default function DailyGuidanceCard({ guidance, dateLabel }) {
  const { t } = useLanguage();

  return (
    <div
      className="mt-6 p-5 sm:p-8 rounded-2xl relative overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
      }}
    >
      <div className="absolute top-3 right-4 select-none" style={{ color: GOLD, opacity: 0.5 }}>
        <Sun className="w-5 h-5" />
      </div>
      <div className="absolute top-3 left-4 select-none" style={{ color: GOLD, opacity: 0.5 }}>
        <Sun className="w-5 h-5" />
      </div>

      <div className="text-center mb-4 px-6">
        <p
          className="text-[10px] font-semibold uppercase"
          style={{ fontFamily: SERIF, color: GOLD, letterSpacing: "0.24em" }}
        >
          {t("dailies.today")}
        </p>
        <p className="text-[13px] italic mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
          {dateLabel}
        </p>
      </div>

      <div
        className="mx-auto mb-5"
        style={{ width: "64px", height: "1px", background: `linear-gradient(90deg, transparent, ${GOLD}, transparent)` }}
      />

      <p className="text-[15px] leading-relaxed whitespace-pre-line px-1 sm:px-2" style={{ fontFamily: SERIF, color: INK }}>
        {guidance}
      </p>
    </div>
  );
}