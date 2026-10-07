import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, Gauge, Download } from "lucide-react";
import { downloadAnalysisPDF } from "@/lib/exportAnalysis";
import { getVerdict, getMarkerBand } from "@/lib/deceptionAnalyzer";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import InstagramShare from "@/components/InstagramShare";
import FacebookShare from "@/components/FacebookShare";
import DeceitGauge from "@/components/DeceitGauge";
import WhyVerdict from "@/components/WhyVerdict";
import NarcissistAlert from "@/components/NarcissistAlert";
import ReplySuggestions from "@/components/ReplySuggestions";
import ExpertOpinion from "@/components/ExpertOpinion";

export default function AnalysisResults({ result, text, subjectName }) {
  const { parameters, truth_score, deceit_score, summary, confidence, triggeredCount, total } = result;
  const { lang, t } = useLanguage();
  const { truthful, label: verdictLabel } = getVerdict(deceit_score, truth_score, lang);
  const markerBand = getMarkerBand(triggeredCount, lang);
  const tone = truthful ? (deceit_score <= 5 ? "emerald" : "amber") : "rose";
  const toneStyles = {
    emerald: { card: "border-emerald-200/70 bg-emerald-50/40", icon: "bg-emerald-500", text: "text-emerald-700", pill: "bg-emerald-50 border-emerald-200 text-emerald-700", dot: "bg-emerald-500" },
    amber: { card: "border-amber-200/70 bg-amber-50/40", icon: "bg-amber-500", text: "text-amber-700", pill: "bg-amber-50 border-amber-200 text-amber-700", dot: "bg-amber-500" },
    rose: { card: "border-rose-200/70 bg-rose-50/40", icon: "bg-rose-500", text: "text-rose-700", pill: "bg-rose-50 border-rose-200 text-rose-700", dot: "bg-rose-500" },
  };
  const s = toneStyles[tone];

  return localize(
    <div className="mt-6 space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <NarcissistAlert deceitScore={deceit_score} />
      {/* Verdict card */}
      <Card className={`p-6 rounded-2xl border shadow-sm ${s.card}`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${s.icon}`}>
            {truthful ? <ShieldCheck className="w-6 h-6 text-white" /> : <ShieldAlert className="w-6 h-6 text-white" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{t("results.assessment")}</p>
            <h3 className={`text-2xl font-semibold tracking-tight mt-0.5 ${s.text}`}>
              {verdictLabel}
            </h3>
            <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">{summary}</p>
          </div>
        </div>

        {/* Deceit gauge */}
        <div className="mt-5 flex flex-col sm:flex-row items-center gap-5 pt-4 border-t border-slate-200/60">
          <DeceitGauge deceitScore={deceit_score} />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">{t("results.truthful")}</span>
              <span className="text-sm font-semibold text-emerald-600">{truth_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${truth_score}%` }} />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-medium text-slate-600">{t("results.deceitful")}</span>
              <span className="text-sm font-semibold text-rose-600">{deceit_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-rose-100 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full transition-all duration-700" style={{ width: `${deceit_score}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/60 space-y-3">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Gauge className="w-4 h-4" />
            <span>{t("results.deceivingPotential")}: <span className="font-semibold text-slate-700">{confidence}%</span> <span className="italic text-slate-400">{t("results.mindFrameNote")}</span></span>
          </div>
          <div className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold border ${s.pill}`}>
            <span className={`w-2 h-2 rounded-full ${s.dot}`} />
            {markerBand}
          </div>
        </div>
      </Card>

      <ExpertOpinion result={result} subjectName={subjectName} />

      <div className="flex justify-end items-center gap-2 -mt-1 mb-1">
        <InstagramShare result={result} subjectName={subjectName} />
        <FacebookShare result={result} subjectName={subjectName} />
      </div>

      <WhyVerdict result={{ ...result, text }} />

      <ReplySuggestions result={{ ...result, text }} />

      <div className="flex justify-center pt-2">
        <Button variant="outline" size="sm" onClick={() => downloadAnalysisPDF(text, result, subjectName, lang)} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900">
          <Download className="w-4 h-4 mr-1.5" /> {t("results.downloadReport")}
        </Button>
      </div>

    </div>
  );
}