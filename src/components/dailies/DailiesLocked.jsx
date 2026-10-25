import React from "react";
import { Sun } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Shown while the daily brief is still sealed — the same milestone as the Astro
// reading, so the scroll is never hidden, only closed.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

export default function DailiesLocked({ analysisTotalCount }) {
  const { t } = useLanguage();

  return (
    <div className="max-w-3xl mx-auto">
      <div
        className="relative rounded-2xl shadow-md px-6 sm:px-10 py-10 text-center"
        style={{
          background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
          boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
        }}
      >
        <div className="flex items-center justify-center gap-2.5 mb-3">
          <Sun className="w-5 h-5" style={{ color: GOLD }} />
          <h2 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: SERIF, color: INK }}>
            {t("dailies.lockedTitle")}
          </h2>
          <Sun className="w-5 h-5" style={{ color: GOLD }} />
        </div>
        <p className="text-[15px] leading-relaxed italic max-w-xl mx-auto" style={{ fontFamily: SERIF, color: MUTE }}>
          {t("dailies.lockedBody1")}
          <strong style={{ color: INK }}>{t("dailies.lockedBodyStrong1")}</strong>
          {t("dailies.lockedBody2")}
          <strong style={{ color: INK }}>{t("dailies.lockedBodyStrong2")}</strong>
          {t("dailies.lockedBody3")}
        </p>
        <p className="text-[13px] leading-relaxed mt-4 max-w-lg mx-auto" style={{ fontFamily: SERIF, color: MUTE }}>
          {t("dailies.lockedProgress1")}
          <strong style={{ color: GOLD }}>{analysisTotalCount ?? 0}</strong>
          {t("dailies.lockedProgress2")}
        </p>
      </div>
    </div>
  );
}