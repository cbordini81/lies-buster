import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldCheck, ShieldAlert, Gauge, Check, X, Download } from "lucide-react";
import { downloadAnalysisPDF } from "@/lib/exportAnalysis";

export default function AnalysisResults({ result, text }) {
  const { parameters, truth_score, deceit_score, summary, confidence, triggeredCount, total } = result;
  const truthful = truth_score >= 50;

  return (
    <div className="mt-6 space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Verdict card */}
      <Card className={`p-6 rounded-2xl border shadow-sm ${truthful ? "border-emerald-200/70 bg-emerald-50/40" : "border-rose-200/70 bg-rose-50/40"}`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${truthful ? "bg-emerald-500" : "bg-rose-500"}`}>
            {truthful ? <ShieldCheck className="w-6 h-6 text-white" /> : <ShieldAlert className="w-6 h-6 text-white" />}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Assessment</p>
            <h3 className={`text-2xl font-semibold tracking-tight mt-0.5 ${truthful ? "text-emerald-700" : "text-rose-700"}`}>
              {truthful ? "Likely Truthful" : "Likely Deceitful"}
            </h3>
            <p className="mt-2 text-[15px] text-slate-600 leading-relaxed">{summary}</p>
          </div>
        </div>

        {/* Score bars */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-slate-600">Truthful</span>
              <span className="text-sm font-semibold text-emerald-600">{truth_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${truth_score}%` }} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-slate-600">Deceitful</span>
              <span className="text-sm font-semibold text-rose-600">{deceit_score}%</span>
            </div>
            <div className="h-2 rounded-full bg-rose-100 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full transition-all duration-700" style={{ width: `${deceit_score}%` }} />
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-200/60 flex items-center gap-2 text-sm text-slate-500">
          <Gauge className="w-4 h-4" />
          <span>Analyst confidence: <span className="font-semibold text-slate-700">{confidence}%</span></span>
          <span className="ml-auto text-xs text-slate-400">{triggeredCount} of {total} indicators triggered</span>
        </div>
      </Card>

      <div className="flex justify-end -mt-1 mb-1">
        <Button variant="outline" size="sm" onClick={() => downloadAnalysisPDF(text, result)} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900">
          <Download className="w-4 h-4 mr-1.5" /> Download report
        </Button>
      </div>

      {/* Parameter breakdown */}
      <div>
        <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 px-1">Parameter Breakdown</h4>
        <div className="space-y-2">
          {parameters.map((p) => (
            <Card key={p.number} className="p-3.5 rounded-xl border-slate-200/80 shadow-sm flex items-start gap-3">
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${p.triggered ? "bg-rose-100 text-rose-600" : "bg-emerald-100 text-emerald-600"}`}>
                {p.triggered ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-400">{String(p.number).padStart(2, "0")}</span>
                  <span className="text-sm font-medium text-slate-800">{p.name}</span>
                </div>
                <p className="text-[13px] text-slate-500 leading-relaxed mt-0.5">{p.detail}</p>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}