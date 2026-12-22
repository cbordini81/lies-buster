import React from "react";
import localize from "@/lib/i18n/localize";
import { Star, Lock, Sparkles, Sun } from "lucide-react";
import FullMoonIcon from "@/components/FullMoonIcon";
import FeatureExplainer from "@/components/FeatureExplainer";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function AstroSubNav({ tab, setTab, astroUnlocked, twinFlamesUnlocked, soulUnlocked, analysisCycleCount, analysisTotalCount }) {
  const { t } = useLanguage();

  const Hint = ({ remaining }) => (
    // On a phone the lock alone carries the message — the count needs the room
    // the label itself wants, and the locked screen spells the milestone out.
    <span
      className="ml-1 text-[10px] font-normal italic opacity-80 hidden sm:inline"
      style={{ fontFamily: "Georgia, serif" }}
    >
      {t("features.toUnlock", { n: remaining })}
    </span>
  );

  // Always navigate to the feature tab. Locked features show their preview
  // screen so new users can see what's there without using it.
  const goAstro = () => setTab("astro");
  const goFullMoon = () => setTab("fullmoon");

  return localize(
    <div className="flex flex-wrap items-start justify-between gap-x-3">
      {/* On a phone the four features sit as a comfortable 2x2 board — two full
          pills per row, each a proper touch target — and return to a single
          inline row from the tablet breakpoint up. */}
      <div className="grid grid-cols-2 gap-1.5 w-full sm:inline-flex sm:w-auto sm:flex-nowrap mb-6 bg-amber-50/60 p-1.5 rounded-xl border border-amber-200/60">
        <button
          onClick={() => setTab("tarot")}
          className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 sm:py-1.5 rounded-lg text-sm font-medium transition border active:scale-95 ${
            tab === "tarot" ? "bg-indigo-50 text-indigo-900 shadow-sm border-indigo-300" : "text-indigo-700 hover:text-indigo-900 border-indigo-200/60 hover:bg-indigo-50/50"
          }`}>
          <Sparkles className="w-4 h-4 fill-indigo-400 text-indigo-500 shrink-0" /> <span className="truncate">{t("tab.tarot")}</span>
        </button>
        {/* Dailies stands beside Tarot: it is always open, so it carries no lock.
            It wears the Candy Confetti tangerine-to-pink rather than the pale
            outline its neighbours use, so it reads at a glance as its own thing.
            Its sun is filled and glowing instead of a thin outline, so the mark
            actually reads as a sun. */}
        <button
          onClick={() => setTab("dailies")}
          className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 sm:py-1.5 rounded-lg text-sm font-extrabold text-white border transition active:scale-95 ${
            tab === "dailies"
              ? "bg-gradient-to-br from-orange-500 to-pink-500 border-white/50 ring-2 ring-orange-300 shadow-lg shadow-orange-500/40"
              : "bg-gradient-to-br from-orange-400 to-orange-600 border-orange-300/70 shadow-md shadow-orange-500/25 hover:from-orange-500 hover:to-pink-500"
          }`}>
          <Sun
            className="w-[17px] h-[17px] shrink-0 fill-amber-100 text-amber-100 drop-shadow-[0_0_5px_rgba(255,255,255,0.95)]"
            strokeWidth={2.5}
          />
          <span className="truncate">{t("tab.dailies")}</span>
        </button>
        <button
          onClick={goAstro}
          className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 sm:py-1.5 rounded-lg text-sm font-medium transition border active:scale-95 ${
            tab === "astro" ? "bg-amber-50 text-amber-900 shadow-sm border-amber-300" : "text-amber-700 hover:text-amber-900 border-amber-200/60 hover:bg-amber-50/50"
          }`}>
          <Star className="w-4 h-4 fill-amber-400 text-amber-500 shrink-0" /> <span className="truncate">{t("tab.astro")}</span>
          {!astroUnlocked && <>
            <Lock className="w-3 h-3 text-amber-500/70 shrink-0" />
            <Hint remaining={Math.max(0, 20 - (analysisTotalCount || 0))} />
          </>}
        </button>
        <button
          onClick={goFullMoon}
          className={`w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 sm:py-1.5 rounded-lg text-sm font-medium transition border active:scale-95 ${
            tab === "fullmoon" ? "bg-slate-100 text-slate-700 shadow-sm border-slate-300" : "text-slate-500 hover:text-slate-700 border-slate-200/60 hover:bg-slate-50/50"
          }`}>
          <FullMoonIcon className="w-4 h-4 shrink-0" />
          <span className="bg-gradient-to-r from-slate-200 via-slate-400 to-slate-500 bg-clip-text text-transparent truncate">{t("tab.fullmoon")}</span>
        </button>
      </div>
      {/* Full explanation of whatever feature is open — shown by itself the
          first time, and on demand afterwards. */}
      <FeatureExplainer feature={tab} theme={tab === "dailies" ? "candy" : "parchment"} />
    </div>
  );
}