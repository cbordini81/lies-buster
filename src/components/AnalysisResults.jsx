import React, { useMemo } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, Gauge, Download, Info } from "lucide-react";
import { downloadAnalysisPDF } from "@/lib/exportAnalysis";
import { getVerdict, getMarkerBand } from "@/lib/verdictDisplay";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareButtons from "@/components/sharing/AnalysisShareButtons";
import DeceitGauge from "@/components/DeceitGauge";
import WhyVerdict from "@/components/WhyVerdict";
import NarcissistAlert from "@/components/NarcissistAlert";
import ExpertOpinion from "@/components/ExpertOpinion";
import useExpertOpinion from "@/hooks/useExpertOpinion";

export default function AnalysisResults({ result, text, subjectName }) {
  const { truth_score, deceit_score, summary, confidence, triggeredCount, total } = result;
  const { lang, t } = useLanguage();
  const { truthful, label: verdictLabel } = getVerdict(deceit_score, truth_score, lang);
  const markerBand = getMarkerBand(result.weightedCount ?? result.weighted_count ?? triggeredCount ?? 0, lang);
  const tone = truthful ? (deceit_score <= 5 ? "emerald" : "amber") : "rose";
  // The results sit on the analyze screen's dark surface, so the tint is a dark
  // one: a pale wash left the white verdict text and the metric labels sitting
  // on a mid-tone grey-green, barely readable on a phone.
  const toneStyles = {
    emerald: { card: "border-emerald-800/60 bg-emerald-950/40", icon: "bg-emerald-500", text: "text-emerald-300", pill: "bg-emerald-500/10 border-emerald-500/30 text-emerald-300", dot: "bg-emerald-400" },
    amber: { card: "border-amber-800/60 bg-amber-950/40", icon: "bg-amber-500", text: "text-amber-300", pill: "bg-amber-500/10 border-amber-500/30 text-amber-300", dot: "bg-amber-400" },
    rose: { card: "border-rose-800/60 bg-rose-950/40", icon: "bg-rose-500", text: "text-rose-300", pill: "bg-rose-500/10 border-rose-500/30 text-rose-300", dot: "bg-rose-400" },
  };
  const s = toneStyles[tone];
  const fullResult = useMemo(() => ({ ...result, text }), [result, text]);
  // One LLM request per analysis, shared by the opinion card and the share card.
  const expert = useExpertOpinion(fullResult, subjectName);

  // Shown on the results itself, not only in the downloaded report: the reading
  // is a linguistic opinion, never a verdict about a person.
  const disclaimer =
    lang === "it"
      ? "Lies Buster offre una lettura linguistica del testo che incolli. Non è una macchina della verità e non sostituisce un parere legale, medico o professionale. Usalo solo a scopo informativo e di riflessione."
      : lang === "es"
      ? "Lies Buster ofrece una lectura lingüística del texto que pegas. No es un detector de mentiras y no sustituye el asesoramiento legal, médico o profesional. Úsalo solo con fines informativos y de reflexión."
      : "Lies Buster offers a linguistic reading of the text you paste. It is not a lie detector, and it is not a substitute for legal, medical or professional advice. Use it for information and reflection only.";

  return localize(
    <div className="mt-8 space-y-6 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <NarcissistAlert deceitScore={deceit_score} />
      {/* Verdict card */}
      <Card className={`p-6 sm:p-7 rounded-2xl border shadow-lg shadow-black/5 ${s.card}`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${s.icon}`}>
            {truthful ? <ShieldCheck className="w-6 h-6 text-white" /> : <ShieldAlert className="w-6 h-6 text-white" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-white">{t("results.assessment")}</p>
            <h3 className="text-2xl font-semibold tracking-tight mt-0.5 text-white">
              {verdictLabel}
            </h3>
            <p className="mt-2 text-[15px] text-white leading-relaxed">{summary}</p>
          </div>
        </div>

        {/* Deceit gauge */}
        <div className="mt-5 flex flex-col sm:flex-row items-center gap-5 pt-4 border-t border-white/10">
          <DeceitGauge deceitScore={deceit_score} />
          <div className="flex-1 min-w-0 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-neutral-300">{t("results.truthful")}</span>
              <span className="text-sm font-semibold text-emerald-400">{truth_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-500/20 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${truth_score}%` }} />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-medium text-neutral-300">{t("results.deceitful")}</span>
              <span className="text-sm font-semibold text-rose-400">{deceit_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-rose-500/20 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full transition-all duration-700" style={{ width: `${deceit_score}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-white/10 space-y-3">
          <div className="flex items-center gap-2 text-sm text-white">
            <Gauge className="w-4 h-4" />
            <span>{t("results.deceivingPotential")}: <span className="font-semibold text-white">{confidence}%</span> <span className="italic text-neutral-300">{t("results.mindFrameNote")}</span></span>
          </div>
          <div className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-full text-sm font-semibold border ${s.pill}`}>
            <span className={`w-2 h-2 rounded-full ${s.dot}`} />
            {markerBand}
          </div>
        </div>
      </Card>

      <div className="flex items-start gap-2.5 rounded-xl border border-white/10 bg-white/5 px-4 py-3">
        <Info className="w-4 h-4 shrink-0 mt-0.5 text-neutral-400" />
        <p className="text-xs leading-relaxed text-neutral-400">{disclaimer}</p>
      </div>

      <ExpertOpinion opinion={expert.opinion} loading={expert.loading} failed={expert.failed} />

      <AnalysisShareButtons result={fullResult} subjectName={subjectName} expert={expert} />

      <WhyVerdict result={fullResult} />

      <div className="flex justify-center pt-2">
        <Button variant="outline" size="sm" onClick={() => downloadAnalysisPDF(text, result, subjectName, lang)} className="rounded-full border-neutral-700 bg-transparent text-neutral-300 hover:bg-neutral-800 hover:text-white">
          <Download className="w-4 h-4 mr-1.5" /> {t("results.downloadReport")}
        </Button>
      </div>

    </div>
  );
}