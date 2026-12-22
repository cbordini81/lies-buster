import React, { Suspense } from "react";
import lazyWithRetry from "@/lib/lazyWithRetry";
import { Button } from "@/components/ui/button";
import { Check, History } from "lucide-react";

// The full reading is only ever on screen after an analysis, so it is fetched
// when there is one to show rather than travelling with the tool.
const AnalysisResults = lazyWithRetry(() => import("@/components/AnalysisResults"));

// The reading itself, and nothing of its own.
//
// This used to draw a second, larger score above the report: a 76px numeral, a
// bar and 25 ticks. The report already opens with the verdict, the summary and
// the deceit gauge, so the screen showed the same number twice in two different
// designs and the person had to work out which one was the answer. It is one
// reading now, in the design the report already had.
//
// Before an analysis there is nothing here at all. An empty panel holding a dash
// and a row of dead ticks looks like a dashboard waiting for data, which is the
// opposite of a tool that simply answers when asked.
export default function VerdictStage({
  result,
  analyzedText,
  subjectName,
  lang,
  t,
  guest,
  saving,
  saved,
  savedFlash,
  onSave,
  resultsRef,
}) {
  if (!result) return null;

  return (
    <div ref={resultsRef}>
      <Suspense
        fallback={<div className="mt-8 h-48 animate-pulse rounded-2xl border border-neutral-800 bg-neutral-900" />}
      >
        <AnalysisResults result={result} text={analyzedText} subjectName={subjectName} />
      </Suspense>

      <Button
        onClick={onSave}
        disabled={saving || saved}
        variant="outline"
        className="mt-4 h-12 w-full rounded-xl border-gold/50 text-gold-light hover:bg-neutral-800/60 hover:text-gold-light"
      >
        {saved ? <Check className="mr-2 h-4 w-4 text-emerald-400" /> : <History className="mr-2 h-4 w-4" />}
        {guest
          ? lang === "it" ? "Accedi per salvare"
            : lang === "es" ? "Inicia sesión para guardar"
              : "Sign in to save"
          : saving ? t("analyze.saving")
            : saved ? t("analyze.savedToHistory")
              : t("analyze.saveToHistory")}
      </Button>

      {savedFlash && (
        <p className="mt-2.5 flex items-center gap-1.5 text-[13px] text-emerald-400 animate-in fade-in">
          <Check className="h-3.5 w-3.5" /> {t("analyze.savedFlash")}
        </p>
      )}
    </div>
  );
}