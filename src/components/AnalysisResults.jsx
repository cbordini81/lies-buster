import React, { useMemo } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, Gauge, Download } from "lucide-react";
import { downloadAnalysisPDF } from "@/lib/exportAnalysis";
import { getTriggerSpans, getVerdict } from "@/lib/deceptionAnalyzer";
import ShareResults from "@/components/ShareResults";
import InstagramShare from "@/components/InstagramShare";
import DeceitGauge from "@/components/DeceitGauge";
import HighlightedText from "@/components/HighlightedText";
import WhyVerdict from "@/components/WhyVerdict";
import NarcissistAlert from "@/components/NarcissistAlert";
import ReplySuggestions from "@/components/ReplySuggestions";

export default function AnalysisResults({ result, text }) {
  const { parameters, truth_score, deceit_score, summary, confidence, triggeredCount, total } = result;
  const { truthful, label: verdictLabel } = getVerdict(deceit_score, truth_score);
  const spans = useMemo(() => getTriggerSpans(text), [text]);
  const indicatorPct = total > 0 ? Math.round((triggeredCount / total) * 100) : 0;
  const indicatorPhrase =
    indicatorPct <= 25
      ? "Few deceptive markers detected — appears largely truthful."
      : indicatorPct <= 50
      ? "Some deceptive markers are present — worth a closer look."
      : indicatorPct <= 75
      ? "Substantial number of deceptive markers are present — treat with caution."
      : "High concentration of deceptive markers — strong likelihood of deceit.";

  return (
    <div className="mt-6 space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <NarcissistAlert deceitScore={deceit_score} />
      {/* Verdict card */}
      <Card className={`p-6 rounded-2xl border shadow-sm ${truthful ? "border-emerald-200/70 bg-emerald-50/40" : "border-rose-200/70 bg-rose-50/40"}`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${truthful ? "bg-emerald-500" : "bg-rose-500"}`}>
            {truthful ? <ShieldCheck className="w-6 h-6 text-white" /> : <ShieldAlert className="w-6 h-6 text-white" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Assessment</p>
            <h3 className={`text-2xl font-semibold tracking-tight mt-0.5 ${truthful ? "text-emerald-700" : "text-rose-700"}`}>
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
              <span className="text-sm font-medium text-slate-600">Truthful</span>
              <span className="text-sm font-semibold text-emerald-600">{truth_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${truth_score}%` }} />
            </div>
            <div className="flex items-center justify-between pt-1">
              <span className="text-sm font-medium text-slate-600">Deceitful</span>
              <span className="text-sm font-semibold text-rose-600">{deceit_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-rose-100 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full transition-all duration-700" style={{ width: `${deceit_score}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/60 space-y-1.5">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <Gauge className="w-4 h-4" />
            <span>Contained parameters: <span className="font-semibold text-slate-700">{confidence}%</span></span>
          </div>
          <p className="text-sm text-slate-600">
            <span className="font-semibold text-slate-800">{indicatorPct}%</span> of indicators were triggered. {indicatorPhrase}
          </p>
        </div>
      </Card>

      <div className="flex justify-end items-center gap-2 -mt-1 mb-1">
        <ShareResults truthScore={truth_score} deceitScore={deceit_score} truthful={truthful} verdictLabel={verdictLabel} />
        <InstagramShare result={result} />
        <Button variant="outline" size="sm" onClick={() => downloadAnalysisPDF(text, result)} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900">
          <Download className="w-4 h-4 mr-1.5" /> Download report
        </Button>
      </div>

      {spans.length > 0 && (
        <Card className="p-5 rounded-2xl border-slate-200/80 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <span className="inline-block w-3 h-3 rounded-full bg-rose-500" />
            <h4 className="text-sm font-semibold text-slate-700">Triggered words found in your text</h4>
            <span className="ml-auto text-xs text-slate-400">{spans.length} match{spans.length === 1 ? "" : "es"}</span>
          </div>
          <HighlightedText text={text} spans={spans} />
        </Card>
      )}

      <WhyVerdict result={{ ...result, text }} />

      <ReplySuggestions result={{ ...result, text }} />

    </div>
  );
}