import React from "react";
import { Card } from "@/components/ui/card";
import { ShieldCheck, ShieldAlert, Check, X, ArrowLeftRight } from "lucide-react";

function ScoreCard({ item, label }) {
  if (!item) {
    return (
      <Card className="p-5 rounded-2xl border-dashed border-slate-200 flex flex-col items-center justify-center text-center min-h-[180px]">
        <p className="text-sm text-slate-400">Select a second analysis</p>
        <p className="text-xs text-slate-300 mt-1">Pick two from the list to compare</p>
      </Card>
    );
  }
  const truthful = item.truth_score >= 50;
  return (
    <Card className={`p-5 rounded-2xl border shadow-sm ${truthful ? "border-emerald-200/70 bg-emerald-50/40" : "border-rose-200/70 bg-rose-50/40"}`}>
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${truthful ? "bg-emerald-500" : "bg-rose-500"}`}>
          {truthful ? <ShieldCheck className="w-5 h-5 text-white" /> : <ShieldAlert className="w-5 h-5 text-white" />}
        </div>
        <div>
          <p className="text-[11px] uppercase tracking-wide text-slate-500">{label}</p>
          <p className={`text-lg font-semibold ${truthful ? "text-emerald-700" : "text-rose-700"}`}>
            {truthful ? "Likely Truthful" : "Likely Deceitful"}
          </p>
        </div>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Truthful</span><span className="font-semibold text-emerald-600">{item.truth_score}%</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Deceitful</span><span className="font-semibold text-rose-600">{item.deceit_score}%</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Triggered</span><span className="font-semibold text-slate-700">{item.triggered_count}/{item.total}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Confidence</span><span className="font-semibold text-slate-700">{item.confidence}%</span></div>
      </div>
      <p className="mt-3 pt-3 border-t border-slate-200/50 text-xs text-slate-500 line-clamp-3 leading-relaxed">{item.text}</p>
    </Card>
  );
}

export default function AnalysisCompare({ analyses }) {
  const [a, b] = analyses;
  const paramsA = a?.parameters || [];
  const paramsB = b?.parameters || [];
  const merged = paramsA.map((p) => {
    const pb = paramsB.find((x) => x.number === p.number);
    return { number: p.number, name: p.name, a: p.triggered, b: pb?.triggered };
  });

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <ScoreCard item={a} label="Analysis A" />
        <ScoreCard item={b} label="Analysis B" />
      </div>

      {a && b && (
        <Card className="p-4 rounded-2xl border-slate-200/80 shadow-sm">
          <h4 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-3 flex items-center gap-2">
            <ArrowLeftRight className="w-4 h-4" /> Parameter Comparison
          </h4>
          <div className="grid grid-cols-[2.5rem_1fr_3rem_3rem] gap-x-2 items-center pb-2 mb-1 border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
            <span>#</span>
            <span>Parameter</span>
            <span className="text-center">A</span>
            <span className="text-center">B</span>
          </div>
          <div className="space-y-0.5">
            {merged.map((p) => {
              const diff = p.a !== p.b;
              return (
                <div
                  key={p.number}
                  className={`grid grid-cols-[2.5rem_1fr_3rem_3rem] gap-x-2 items-center py-1.5 px-2 rounded-lg ${diff ? "bg-amber-50" : ""}`}
                >
                  <span className="text-xs font-mono text-slate-400">{String(p.number).padStart(2, "0")}</span>
                  <span className="text-sm text-slate-700">{p.name}</span>
                  <span className={`flex justify-center ${p.a ? "text-rose-500" : "text-emerald-500"}`}>
                    {p.a ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  </span>
                  <span className={`flex justify-center ${p.b ? "text-rose-500" : "text-emerald-500"}`}>
                    {p.b ? <X className="w-4 h-4" /> : <Check className="w-4 h-4" />}
                  </span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-slate-400 flex items-center gap-1.5">
            <span className="inline-block w-3 h-3 rounded bg-amber-50 border border-amber-200"></span>
            Highlighted rows differ between the two analyses
          </p>
        </Card>
      )}
    </div>
  );
}