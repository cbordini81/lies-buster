import React from "react";
import localize from "@/lib/i18n/localize";
import { Star, Lock, Sparkles } from "lucide-react";
import FireFlame from "@/components/FireFlame";
import FullMoonIcon from "@/components/FullMoonIcon";
import AngelIcon from "@/components/AngelIcon";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useToast } from "@/components/ui/use-toast";

export default function AstroSubNav({ tab, setTab, astroUnlocked, twinFlamesUnlocked, soulUnlocked, analysisCycleCount, analysisTotalCount, showTwinFlames = true, showSoul = true }) {
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const Hint = ({ remaining }) => (
    <span
      className="ml-1 text-[10px] font-normal italic opacity-80"
      style={{ fontFamily: "Georgia, serif" }}
    >
      {t("features.toUnlock", { n: remaining })}
    </span>
  );

  const goAstro = () => {
    if (!astroUnlocked) {
      const remaining = 30 - analysisCycleCount;
      toast({
        title: t("toast.astroSealed.title"),
        description: t("toast.astroSealed.body", { n: remaining, analyses: remaining === 1 ? (lang === "it" ? "analisi" : "analysis") : (lang === "it" ? "analisi" : "analyses") })
      });
    }
    setTab("astro");
  };

  const goTwinFlames = () => {
    if (!twinFlamesUnlocked) {
      toast({ title: t("toast.twinFlamesSealed.title"), description: t("toast.twinFlamesSealed.body") });
      return;
    }
    setTab("twinflames");
  };

  const goSoul = () => {
    if (!soulUnlocked) {
      toast({ title: t("toast.soulSealed.title"), description: t("toast.soulSealed.body") });
      return;
    }
    setTab("soul");
  };

  return localize(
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
          <Hint remaining={Math.max(0, 30 - (analysisCycleCount || 0))} />
        </>}
      </button>
      <button
        onClick={() => setTab("fullmoon")}
        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
          tab === "fullmoon" ? "bg-slate-100 text-slate-700 shadow-sm border-slate-300" : "text-slate-500 hover:text-slate-700 border-slate-200/60 hover:bg-slate-50/50"
        }`}>
        <FullMoonIcon className="w-4 h-4" />
        <span className="bg-gradient-to-r from-slate-200 via-slate-400 to-slate-500 bg-clip-text text-transparent">{t("tab.fullmoon")}</span>
      </button>
      {showTwinFlames && (
        <button
          onClick={goTwinFlames}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
            tab === "twinflames" ? "bg-red-50 text-red-900 shadow-sm border-red-300" : "text-red-700 hover:text-red-900 border-red-200/60 hover:bg-red-50/50"
          }`}>
          <FireFlame size={18} /> {t("tab.twinflames")}
          {!twinFlamesUnlocked && <>
            <Lock className="w-3 h-3 text-red-500/70" />
            <Hint remaining={Math.max(0, 400 - (analysisTotalCount || 0))} />
          </>}
        </button>
      )}
      {showSoul && (
        <button
          onClick={goSoul}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
            tab === "soul" ? "bg-violet-50 text-violet-900 shadow-sm border-violet-300" : "text-violet-700 hover:text-violet-900 border-violet-200/60 hover:bg-violet-50/50"
          }`}>
          <span className="animate-soul-glimmer inline-flex items-center">
            <AngelIcon className="w-4 h-4" style={{ filter: "drop-shadow(0.5px 0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(-0.5px -0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(0 0 4px rgba(208,208,220,0.95)) drop-shadow(0 0 8px rgba(180,180,200,0.6))" }} />
          </span>
          <span style={{ color: "#f4f2fa", textShadow: "0.5px 0.5px 0.5px rgba(20,15,35,1), -0.5px -0.5px 0.5px rgba(20,15,35,1), 0 0 6px rgba(220,215,240,0.85)" }}>Soul</span>
          {!soulUnlocked && <>
            <Lock className="w-3 h-3 text-violet-500/70" />
            <Hint remaining={Math.max(0, 850 - (analysisTotalCount || 0))} />
          </>}
        </button>
      )}
    </div>
  );
}