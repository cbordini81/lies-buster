import React, { Suspense } from "react";
import { Link } from "react-router-dom";
import lazyWithRetry from "@/lib/lazyWithRetry";
import { Button } from "@/components/ui/button";
import { Check, History } from "lucide-react";
import ReadingStage from "@/components/analyze/ReadingStage";

// The offer made to a visitor the moment their first reading lands.
const KEEP = {
  en: {
    title: "Keep this reading",
    body: "A free account saves it to your history, lets you put two messages side by side, and shows you the pattern over time.",
    action: "Create a free account",
    have: "I already have one",
  },
  it: {
    title: "Tieni questa lettura",
    body: "Un account gratuito la salva nella cronologia, ti fa mettere due messaggi a confronto e mostra l'andamento nel tempo.",
    action: "Crea un account gratuito",
    have: "Ne ho già uno",
  },
  es: {
    title: "Guarda este análisis",
    body: "Una cuenta gratis lo guarda en tu historial, te deja comparar dos mensajes uno al lado del otro y ver el patrón con el tiempo.",
    action: "Crear una cuenta gratis",
    have: "Ya tengo una",
  },
};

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
  analyzing,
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
  // A reading on its way is shown, not left as an empty column: this is the
  // second after a message was handed over from another app, and the person is
  // watching the screen that was promised to answer them.
  if (!result) return analyzing ? <ReadingStage text={analyzedText} lang={lang} /> : null;

  const keep = KEEP[lang] || KEEP.en;

  return (
    <div ref={resultsRef}>
      <Suspense
        fallback={<div className="mt-8 h-48 animate-pulse rounded-2xl border border-neutral-800 bg-neutral-900" />}
      >
        <AnalysisResults result={result} text={analyzedText} subjectName={subjectName} />
      </Suspense>

      {/* A visitor has just read their answer. This is the one moment the app has
          something worth keeping, so it is the one moment it asks: not a login
          form, but the offer to keep what is already on their screen. */}
      {guest ? (
        <div className="mt-4 rounded-2xl border border-gold/40 bg-neutral-900 p-4 text-center">
          <p className="text-[15px] font-semibold text-white">{keep.title}</p>
          <p className="mx-auto mt-1 max-w-md text-[13px] leading-relaxed text-neutral-400">{keep.body}</p>
          <Link
            to="/register"
            className="mt-3 inline-flex h-12 w-full items-center justify-center rounded-xl bg-gradient-to-b from-gold-light via-gold to-gold-deep px-4 font-semibold text-neutral-950 shadow-lg shadow-black/40 active:scale-95 hover:brightness-110"
          >
            <History className="mr-2 h-4 w-4" /> {keep.action}
          </Link>
          <Link to="/login" className="mt-2 inline-block text-xs text-neutral-500 underline underline-offset-2 hover:text-neutral-300">
            {keep.have}
          </Link>
        </div>
      ) : (
        <Button
          onClick={onSave}
          disabled={saving || saved}
          variant="outline"
          className="mt-4 h-12 w-full rounded-xl border-gold/50 text-gold-light hover:bg-neutral-800/60 hover:text-gold-light"
        >
          {saved ? <Check className="mr-2 h-4 w-4 text-emerald-400" /> : <History className="mr-2 h-4 w-4" />}
          {saving ? t("analyze.saving")
            : saved ? t("analyze.savedToHistory")
              : t("analyze.saveToHistory")}
        </Button>
      )}

      {savedFlash && (
        <p className="mt-2.5 flex items-center gap-1.5 text-[13px] text-emerald-400 animate-in fade-in">
          <Check className="h-3.5 w-3.5" /> {t("analyze.savedFlash")}
        </p>
      )}
    </div>
  );
}