import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { Lock } from "lucide-react";
import FireFlame from "@/components/FireFlame";
import AngelIcon from "@/components/AngelIcon";
import FeatureInfoPopup from "@/components/FeatureInfoPopup";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function FeatureBottomBar({ setTab, twinFlamesUnlocked, soulUnlocked, analysisTotalCount }) {
  const { t } = useLanguage();
  const [popupFeature, setPopupFeature] = useState(null);

  const goTwinFlames = () => {
    if (twinFlamesUnlocked) {
      setTab("twinflames");
    } else {
      setPopupFeature("twinflames");
    }
  };

  const goSoul = () => {
    if (soulUnlocked) {
      setTab("soul");
    } else {
      setPopupFeature("soul");
    }
  };

  return localize(
    <div>
      <div className="grid grid-cols-2 gap-4 pt-4 mt-2">
        <button
          onClick={goTwinFlames}
          className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl border transition ${
            twinFlamesUnlocked
              ? "bg-red-50/60 border-red-200/60 hover:bg-red-50"
              : "bg-slate-50 border-slate-200 opacity-80"
          }`}
        >
          <FireFlame size={26} />
          <span className="text-sm font-semibold text-red-800">{t("tab.twinflames")}</span>
          {!twinFlamesUnlocked && (
            <span className="flex items-center gap-1 text-[10px] italic text-red-500/70">
              <Lock className="w-3 h-3" />
              {t("features.toUnlock", { n: Math.max(0, 111 - (analysisTotalCount || 0)) })}
            </span>
          )}
        </button>
        <button
          onClick={goSoul}
          className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl border transition ${
            soulUnlocked
              ? "bg-violet-50/60 border-violet-200/60 hover:bg-violet-50"
              : "bg-slate-50 border-slate-200 opacity-80"
          }`}
        >
          <span className="animate-soul-glimmer inline-flex items-center">
            <AngelIcon className="w-6 h-6" style={{ filter: "drop-shadow(0.5px 0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(-0.5px -0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(0 0 4px rgba(208,208,220,0.95)) drop-shadow(0 0 8px rgba(180,180,200,0.6))" }} />
          </span>
          <span style={{ color: "#f4f2fa", textShadow: "0.5px 0.5px 0.5px rgba(20,15,35,1), -0.5px -0.5px 0.5px rgba(20,15,35,1), 0 0 6px rgba(220,215,240,0.85)" }} className="text-sm font-semibold">Soul</span>
          {!soulUnlocked && (
            <span className="flex items-center gap-1 text-[10px] italic text-violet-500/70">
              <Lock className="w-3 h-3" />
              {t("features.toUnlock", { n: Math.max(0, 150 - (analysisTotalCount || 0)) })}
            </span>
          )}
        </button>
      </div>

      <FeatureInfoPopup
        feature={popupFeature}
        open={!!popupFeature}
        onOpenChange={(o) => { if (!o) setPopupFeature(null); }}
        analysisTotalCount={analysisTotalCount}
      />
    </div>
  );
}