import React from "react";
import localize from "@/lib/i18n/localize";
import { Star, Lock } from "lucide-react";
import FireFlame from "@/components/FireFlame";
import FullMoonIcon from "@/components/FullMoonIcon";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useToast } from "@/components/ui/use-toast";

export default function AstroSubNav({ tab, setTab, astroUnlocked, twinFlamesUnlocked, analysisCycleCount }) {
  const { lang, t } = useLanguage();
  const { toast } = useToast();

  const goAstro = () => {
    if (!astroUnlocked) {
      const remaining = 90 - analysisCycleCount;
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

  return localize(
    <div className="inline-flex gap-1 mb-6 bg-amber-50/60 p-1 rounded-xl border border-amber-200/60">
      <button
        onClick={goAstro}
        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
          tab === "astro" ? "bg-amber-50 text-amber-900 shadow-sm border-amber-300" : "text-amber-700 hover:text-amber-900 border-amber-200/60 hover:bg-amber-50/50"
        }`}>
        <Star className="w-4 h-4 fill-amber-400 text-amber-500" /> {t("tab.astro")}
        {!astroUnlocked && <Lock className="w-3 h-3 text-amber-500/70" />}
      </button>
      <button
        onClick={goTwinFlames}
        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
          tab === "twinflames" ? "bg-red-50 text-red-900 shadow-sm border-red-300" : "text-red-700 hover:text-red-900 border-red-200/60 hover:bg-red-50/50"
        }`}>
        <FireFlame size={18} /> {t("tab.twinflames")}
        {!twinFlamesUnlocked && <Lock className="w-3 h-3 text-red-500/70" />}
      </button>
      <button
        onClick={() => setTab("fullmoon")}
        className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-medium transition border ${
          tab === "fullmoon" ? "bg-slate-100 text-slate-700 shadow-sm border-slate-300" : "text-slate-500 hover:text-slate-700 border-slate-200/60 hover:bg-slate-50/50"
        }`}>
        <FullMoonIcon className="w-4 h-4" />
        <span className="bg-gradient-to-r from-slate-200 via-slate-400 to-slate-500 bg-clip-text text-transparent">{t("tab.fullmoon")}</span>
      </button>
    </div>
  );
}