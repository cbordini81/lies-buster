import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function AnalysisHistory({ analyses, loading, selectedIds, onToggleSelect, onDelete }) {
  const { lang, t } = useLanguage();
  if (loading) {
    return localize(
      <div className="flex items-center justify-center py-16">
        <div className="w-6 h-6 border-4 border-slate-200 border-t-slate-700 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!analyses.length) {
    return localize(
      <Card className="p-10 text-center rounded-2xl border-slate-200/80">
        <p className="text-slate-500 font-medium">{t("history.empty.title")}</p>
        <p className="text-sm text-slate-400 mt-1">{t("history.empty.body")}</p>
      </Card>
    );
  }

  return localize(
    <div className="space-y-2.5">
      {analyses.map((a) => {
        const selected = selectedIds.includes(a.id);
        const truthful = a.truth_score >= 50;
        return localize(
          <Card
            key={a.id}
            onClick={() => onToggleSelect(a.id)}
            className={`p-4 rounded-xl border shadow-sm flex items-start gap-3 cursor-pointer transition-all ${
              selected ? "border-slate-900 ring-1 ring-slate-900 bg-slate-50/50" : "border-slate-200/80 hover:border-slate-300"
            }`}
          >
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 ${selected ? "bg-slate-900 border-slate-900" : "border-slate-300"}`}>
              {selected && <Check className="w-3.5 h-3.5 text-white" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap break-words">{a.text}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs">
                <span className={`font-semibold ${truthful ? "text-emerald-600" : "text-rose-600"}`}>
                  {truthful ? t("results.truthful") : t("results.deceitful")} · {a.deceit_score}% {t("results.deceitful").toLowerCase()}
                </span>
                <span className="text-slate-400">{new Date(a.created_date).toLocaleDateString(lang === "it" ? "it-IT" : lang === "es" ? "es-ES" : undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-slate-300 hover:text-rose-600 shrink-0 -mr-1"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(a.id);
              }}
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </Card>
        );
      })}
    </div>
  );
}