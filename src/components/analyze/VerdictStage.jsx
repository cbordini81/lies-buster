import React, { Suspense } from "react";
import lazyWithRetry from "@/lib/lazyWithRetry";
import { Button } from "@/components/ui/button";
import { Check, History } from "lucide-react";

// The full reading is only ever on screen after an analysis, so it is fetched
// when there is one to show rather than travelling with the tool.
const AnalysisResults = lazyWithRetry(() => import("@/components/AnalysisResults"));

// One tick for each of the 25 parameters the engine reads.
const TICKS = Array.from({ length: 25 }, (_, i) => i);

// The same three bands the score is always read in: low risk, watch it, high.
function bandFor(score) {
  if (score <= 33) return { text: "text-emerald-400", fill: "bg-emerald-500" };
  if (score <= 66) return { text: "text-amber-400", fill: "bg-amber-500" };
  return { text: "text-rose-400", fill: "bg-rose-500" };
}

// The verdict has a home on the screen from the moment it opens, so the person
// can see where the answer will land before they have written anything. It used
// to be drawn only after an analysis finished, which left the payoff somewhere
// below a tall form that nobody could see while they were still deciding whether
// to paste anything at all.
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
  const score = result ? Number(result.deceit_score ?? 0) : null;
  const tone = result ? bandFor(score) : null;
  const clamped = result ? Math.max(0, Math.min(100, score)) : 0;

  return (
    <div
      ref={resultsRef}
      className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-xl shadow-black/20 sm:p-6"
    >
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-neutral-500">
          {lang === "it" ? "Punteggio" : lang === "es" ? "Puntuación" : "Score"}
        </span>
        {result && (
          <span className="text-[12px] text-neutral-500">
            {lang === "it" ? "su 100" : lang === "es" ? "de 100" : "out of 100"}
          </span>
        )}
      </div>

      <div className="mt-1 flex items-end">
        <span
          className={`text-[64px] font-semibold leading-none tracking-tight tabular-nums sm:text-[76px] ${
            tone ? tone.text : "text-neutral-700"
          }`}
        >
          {result ? score : "—"}
        </span>
      </div>

      {/* The scale the score is read on, with one tick for each parameter. */}
      <div className="mt-4">
        <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-800">
          <div
            className={`h-full rounded-full transition-all duration-700 ease-out ${
              tone ? tone.fill : "bg-transparent"
            }`}
            style={{ width: `${clamped}%` }}
          />
        </div>
        <div className="mt-2 flex items-center gap-[2px]">
          {TICKS.map((i) => (
            <span
              key={i}
              className={`h-1 w-full rounded-full transition-colors duration-300 ${
                result ? "bg-neutral-700" : analyzing ? "bg-gold/60 animate-pulse" : "bg-neutral-800"
              }`}
              style={analyzing && !result ? { animationDelay: `${i * 40}ms` } : undefined}
            />
          ))}
        </div>
      </div>

      {/* Until there is a reading, the panel says what it is for — and while one
          is running it says that, instead of looking like empty furniture. */}
      {!result && (
        <p className="mt-4 text-[13px] leading-relaxed text-neutral-500">
          {analyzing
            ? lang === "it" ? "Stiamo leggendo il messaggio…"
              : lang === "es" ? "Estamos leyendo el mensaje…"
                : "Reading the message…"
            : lang === "it" ? "Il verdetto compare qui appena analizzi un messaggio."
              : lang === "es" ? "El veredicto aparece aquí en cuanto analices un mensaje."
                : "The verdict appears here as soon as you analyze a message."}
        </p>
      )}

      {result && (
        <>
          <div className="mt-5">
            <Suspense fallback={null}>
              <AnalysisResults result={result} text={analyzedText} subjectName={subjectName} />
            </Suspense>
          </div>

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
        </>
      )}
    </div>
  );
}