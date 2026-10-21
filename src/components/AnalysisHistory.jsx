import React from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trash2, Check } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import PullToRefresh from "@/components/PullToRefresh";

export default function AnalysisHistory({ analyses, loading, selectedIds, onToggleSelect, onDelete, onRefresh }) {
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
      <Card className="p-10 text-center rounded-2xl border-border">
        <p className="text-foreground font-medium">{t("history.empty.title")}</p>
        <p className="text-sm text-muted-foreground mt-1">{t("history.empty.body")}</p>
      </Card>
    );
  }

  return localize(
    <PullToRefresh onRefresh={onRefresh}>
    <div className="space-y-2.5">
      {analyses.map((a) => {
        const selected = selectedIds.includes(a.id);
        const truthful = a.truth_score >= 50;
        return localize(
          <Card
            key={a.id}
            onClick={() => onToggleSelect(a.id)}
            className={`p-4 rounded-xl border shadow-sm flex items-start gap-3 cursor-pointer transition-all ${
              selected ? "border-primary ring-1 ring-primary bg-primary/5" : "border-border hover:border-primary/40"
            }`}
          >
            <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 mt-0.5 ${selected ? "bg-primary border-primary" : "border-border"}`}>
              {selected && <Check className="w-3.5 h-3.5 text-white" />}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">{a.text}</p>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2 text-xs">
                <span className={`font-semibold ${truthful ? "text-emerald-600" : "text-rose-600"}`}>
                  {truthful ? t("results.truthful") : t("results.deceitful")} · {a.deceit_score}% {t("results.deceitful").toLowerCase()}
                </span>
                <span className="text-muted-foreground">{new Date(a.created_date).toLocaleDateString(lang === "it" ? "it-IT" : lang === "es" ? "es-ES" : undefined, { month: "short", day: "numeric", year: "numeric" })}</span>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="text-muted-foreground/60 hover:text-rose-600 shrink-0 -mr-1"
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
    </PullToRefresh>
  );
}