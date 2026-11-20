import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { ShieldCheck, ShieldAlert } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { getVerdict } from "@/lib/verdictDisplay";

function ScoreCard({ item, label }) {
  const { t } = useLanguage();
  if (!item) {
    return localize(
      <Card className="p-5 rounded-2xl border-dashed border-neutral-700 bg-neutral-900/40 flex flex-col items-center justify-center text-center min-h-[180px]">
        <p className="text-sm text-neutral-200">{t("compare.selectSecond")}</p>
        <p className="text-xs text-neutral-400 mt-1">{t("compare.pickTwo")}</p>
      </Card>
    );
  }
  const { truthful } = getVerdict(item.deceit_score, item.truth_score);
  return localize(
    <Card className={`p-5 rounded-2xl border shadow-sm ${truthful ? "border-emerald-800/60 bg-emerald-950/40" : "border-rose-800/60 bg-rose-950/40"}`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${truthful ? "bg-emerald-500" : "bg-rose-500"}`}>
          {truthful ? <ShieldCheck className="w-5 h-5 text-white" /> : <ShieldAlert className="w-5 h-5 text-white" />}
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-neutral-300">{label}</p>
          <p className={`text-lg font-semibold ${truthful ? "text-emerald-300" : "text-rose-300"}`}>
            {truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful")}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div className="flex justify-between"><span className="text-neutral-300">{t("results.truthful")}</span><span className="font-semibold text-emerald-300">{item.truth_score}%</span></div>
        <div className="flex justify-between"><span className="text-neutral-300">{t("results.deceitful")}</span><span className="font-semibold text-rose-300">{item.deceit_score}%</span></div>
        <div className="flex justify-between"><span className="text-neutral-300">{t("compare.triggered")}</span><span className="font-semibold text-white">{item.total ? Math.round((item.triggered_count / item.total) * 100) : 0}%</span></div>
        <div className="flex justify-between"><span className="text-neutral-300">{t("compare.confidence")}</span><span className="font-semibold text-white">{item.confidence}%</span></div>
      </div>
      <p className="mt-3 pt-3 border-t border-white/10 text-xs text-neutral-200 line-clamp-3 leading-relaxed">{item.text}</p>
    </Card>
  );
}

export default function AnalysisCompare({ analyses }) {
  const { t } = useLanguage();
  const [a, b] = analyses;

  return localize(
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ScoreCard item={a} label={t("compare.analysisA")} />
        <ScoreCard item={b} label={t("compare.analysisB")} />
      </div>
    </div>
  );
}