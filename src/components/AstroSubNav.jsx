import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { Star, Lock, Sparkles } from "lucide-react";
import FullMoonIcon from "@/components/FullMoonIcon";
import FeatureInfoPopup from "@/components/FeatureInfoPopup";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function AstroSubNav({ tab, setTab, astroUnlocked, twinFlamesUnlocked, soulUnlocked, analysisCycleCount, analysisTotalCount }) {
  const { t } = useLanguage();
  const [popupFeature, setPopupFeature] = useState(null);

  const Hint = ({ remaining }) => (
    <span
      className="ml-1 text-[10px] font-normal italic opacity-80"
      style={{ fontFamily: "Georgia, serif" }}
    >
      {t("features.toUnlock", { n: remaining })}
    </span>
  );

  const goAstro = () => {
    if (astroUnlocked) {
      setTab("astro");
    } else {
      setPopupFeature("astro");
    }
  };

  const goFullMoon = () => {
    if ((analysisTotalCount || 0) >= 60) {
      setTab("fullmoon");
    } else {
      setPopupFeature("fullmoon");
    }
  };

  return localize(
    <div>
      <div className="inline-flex gap-1 mb-6 bg-amber-50/60 p-1 rounded-xl border border-amber-200/60">
        <button
          onClick={() => setTab("tarot")}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
            tab === "tarot" ? "bg-indigo-50 text-indigo-900 shadow-sm border-indigo-300" : "text-indigo-700 hover:text-indigo-900 border-indigo-200/60 hover:bg-indigo-50/50"
          }`}>
          <Sparkles className="w-4 h-4 fill-indigo-400 text-indigo-500" /> {t("tab.tarot")}
        </button>
        <button
          onClick={goAstro}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
            tab === "astro" ? "bg-amber-50 text-amber-900 shadow-sm border-amber-300" : "text-amber-700 hover:text-amber-900 border-amber-200/60 hover:bg-amber-50/50"
          }`}>
          <Star className="w-4 h-4 fill-amber-400 text-amber-500" /> {t("tab.astro")}
          {!astroUnlocked && <>
            <Lock className="w-3 h-3 text-amber-500/70" />
            <Hint remaining={Math.max(0, 20 - (analysisTotalCount || 0))} />
          </>}
        </button>
        <button
          onClick={goFullMoon}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
            tab === "fullmoon" ? "bg-slate-100 text-slate-700 shadow-sm border-slate-300" : "text-slate-500 hover:text-slate-700 border-slate-200/60 hover:bg-slate-50/50"
          }`}>
          <FullMoonIcon className="w-4 h-4" />
          <span className="bg-gradient-to-r from-slate-200 via-slate-400 to-slate-500 bg-clip-text text-transparent">{t("tab.fullmoon")}</span>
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