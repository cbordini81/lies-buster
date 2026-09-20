import React from "react";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ShieldCheck, ShieldAlert, Gauge } from "lucide-react";

function scoreColor(score) {
  // score here is deceit indicator (0-100), higher = more deceptive
  if (score < 33) return { bar: "bg-emerald-500", text: "text-emerald-600", label: "Low" };
  if (score < 66) return { bar: "bg-amber-500", text: "text-amber-600", label: "Moderate" };
  return { bar: "bg-rose-500", text: "text-rose-600", label: "High" };
}

export default function AnalysisResults({ result }) {
  const { parameters, truth_score, deceit_score, summary, confidence } = result;
  const truthful = truth_score >= 50;
  const verdictColor = truthful ? "emerald" : "rose";

  return (
    <div className="mt-6 space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-500">
      {/* Verdict card */}
      <Card className={`p-6 rounded-2xl border shadow-sm ${truthful ? "border-emerald-200/70 bg-emerald-50/40" : "border-rose-200/70 bg-rose-50/40"}`}>
        <div className="flex items-start gap-4">
          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${truthful ? "bg-emerald-500" : "bg-rose-500"}`}>
            {truthful ? (
              <ShieldCheck className="w-6 h-6 text-white" />
            ) : (
              <ShieldAlert className="w-6 h-6 text-white" />
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Assessment
            </p>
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
              <span className="text-sm font-semibold text-emerald-600">{Math.round(truth_score)}%</span>
            </div>
            <div className="h-2 rounded-full bg-emerald-100 overflow-hidden">
              <div className="h-full bg-emerald-500 rounded-full transition-all duration-700" style={{ width: `${truth_score}%` }} />
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-sm font-medium text-slate-600">Deceitful</span>
              <span className="text-sm font-semibold text-rose-600">{Math.round(deceit_score)}%</span>
            </div>
            <div className="h-2 rounded-full bg-rose-100 overflow-hidden">
              <div className="h-full bg-rose-500 rounded-full transition-all duration-700" style={{ width: `${deceit_score}%` }} />
            </div>
          </div>
        </div>

        {/* Confidence */}
        <div className="mt-5 pt-4 border-t border-slate-200/60 flex items-center gap-2 text-sm text-slate-500">
          <Gauge className="w-4 h-4" />
          <span>Analyst confidence: <span className="font-semibold text-slate-700">{Math.round(confidence)}%</span></span>
        </div>
      </Card>

      {/* Parameter breakdown */}
      <div>
        <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 px-1">
          Parameter Breakdown
        </h4>
        <div className="space-y-2.5">
          {parameters.map((p, i) => {
            const c = scoreColor(p.score);
            return (
              <Card key={i} className="p-4 rounded-xl border-slate-200/80 shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between gap-3 mb-2">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${c.text} bg-white border border-slate-200`}>
                      {c.label}
                    </span>
                    <span className="text-sm font-medium text-slate-800 truncate">{p.name}</span>
                  </div>
                  <span className={`text-sm font-semibold ${c.text} shrink-0`}>{Math.round(p.score)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden mb-2.5">
                  <div className={`h-full ${c.bar} rounded-full transition-all duration-700`} style={{ width: `${p.score}%` }} />
                </div>
                <p className="text-[13px] text-slate-500 leading-relaxed">{p.explanation}</p>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}