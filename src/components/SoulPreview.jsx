import React from "react";
import localize from "@/lib/i18n/localize";
import { Lock } from "lucide-react";
import PreviewSubscribeButton from "@/components/PreviewSubscribeButton";
import AngelIcon from "@/components/AngelIcon";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2a2236";
const MUTE = "#6a5e7a";
const SILVER = "#b8b3cc";
const PARCHMENT = "#eceaf4";
const PARCHMENT_SHADOW = "#d8d4e8";
const SEAL = "#5a4a7a";
const THRESHOLD = 400;

export default function SoulPreview({ analysisTotalCount, onSubscribe }) {
  const { t } = useLanguage();
  const progress = Math.min(THRESHOLD, analysisTotalCount || 0);
  const remaining = Math.max(0, THRESHOLD - progress);
  const pct = Math.round((progress / THRESHOLD) * 100);
  const reckoning = remaining === 1 ? t("preview.reckoningSingular") : t("preview.reckoningPlural");

  return localize(
    <div className="max-w-3xl mx-auto">
      <div
        className="relative rounded-2xl shadow-md overflow-hidden"
        style={{
          background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
          boxShadow: "0 4px 24px rgba(80,70,100,0.15), inset 0 0 60px rgba(180,170,200,0.12)",
        }}
      >
        <div className="h-3 rounded-t-2xl" style={{ background: `linear-gradient(180deg, #d8d4e8, ${PARCHMENT})` }} />

        <div className="px-6 sm:px-10 py-8">
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <span className="animate-soul-glimmer inline-flex items-center">
              <AngelIcon className="w-6 h-6" style={{ filter: "drop-shadow(0 0 4px rgba(208,208,220,0.95)) drop-shadow(0 0 8px rgba(180,180,200,0.6))" }} />
            </span>
            <h2 className="text-2xl font-semibold tracking-tight text-center" style={{ fontFamily: SERIF, color: INK }}>
              {t("soul.preview.title")}
            </h2>
            <span className="animate-soul-glimmer inline-flex items-center">
              <AngelIcon className="w-6 h-6" style={{ filter: "drop-shadow(0 0 4px rgba(208,208,220,0.95)) drop-shadow(0 0 8px rgba(180,180,200,0.6))" }} />
            </span>
          </div>
          <p className="text-sm text-center italic mb-6 max-w-xl mx-auto leading-relaxed" style={{ fontFamily: SERIF, color: MUTE }}>
            {t("soul.preview.description")}
          </p>

          <div className="flex flex-col items-center text-center gap-2 mb-6 px-5 py-4 rounded-xl" style={{ background: "rgba(90,74,122,0.08)", border: `1px dashed ${SILVER}` }}>
            <Lock className="w-5 h-5" style={{ color: SEAL }} />
            <p className="text-[15px] font-semibold" style={{ fontFamily: SERIF, color: INK }}>
              {t("soul.preview.unlocksAt")}
            </p>
            <p className="text-sm leading-relaxed max-w-md" style={{ fontFamily: SERIF, color: MUTE }}>
              {t("soul.preview.walkRoad", { n: remaining, reckoning })}
            </p>
          </div>

          <div className="mb-7">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>
                {t("soul.preview.yourJourney")}
              </span>
              <span className="text-xs font-semibold" style={{ fontFamily: SERIF, color: INK }}>
                {progress} / {THRESHOLD}
              </span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ background: "rgba(90,74,122,0.15)" }}>
              <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: `linear-gradient(90deg, ${SILVER}, #9a93b0)` }} />
            </div>
          </div>

          {/* The way out of the preview: the plans screen, one tap. */}
          <div className="flex justify-center">
            <PreviewSubscribeButton onClick={onSubscribe} />
          </div>
        </div>

        <div className="h-3 rounded-b-2xl" style={{ background: `linear-gradient(0deg, #d8d4e8, ${PARCHMENT})` }} />
      </div>

      <p className="mt-6 text-center text-[10px] leading-relaxed select-none" style={{ color: "#b8a7c8" }} title={t("entertainmentOnly")}>
        {t("entertainmentOnly")}
      </p>
    </div>
  );
}