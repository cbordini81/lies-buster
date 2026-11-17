import React, { memo } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb, Loader2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Presentational only. The single LLM request per analysis lives in
// useExpertOpinion on the results screen, so the share card reuses this exact
// text instead of asking the model a second time.
function ExpertOpinionImpl({ opinion, loading, failed }) {
  const { lang, t } = useLanguage();

  const loadingText =
    lang === "it"
      ? "Composizione dell'opinione dell'esperto in corso…"
      : lang === "es"
      ? "Componiendo la opinión del experto…"
      : "Composing your expert opinion…";

  const failedText =
    lang === "it"
      ? "Opinione non disponibile al momento. Riprova tra poco."
      : lang === "es"
      ? "Opinión no disponible en este momento. Inténtalo de nuevo en un momento."
      : "Opinion unavailable right now. Please try again in a moment.";

  const paragraphs = (opinion || "")
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  // The opinion is the model's or absent: with nothing to show and nothing on
  // the way, the card never appears.
  if (!loading && paragraphs.length === 0) return null;

  return (
    <Card className="p-4 sm:p-5 rounded-2xl border-amber-800/60 bg-amber-950/40 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500">
          {loading ? (
            <Loader2 className="w-5 h-5 text-white animate-spin" />
          ) : failed ? (
            <AlertCircle className="w-5 h-5 text-white" />
          ) : (
            <Lightbulb className="w-5 h-5 text-white" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-300 flex items-center gap-1.5">
            {t("expert.label")}
          </p>
          {loading ? (
            <div className="mt-3 space-y-2.5">
              <div className="h-4 bg-amber-500/20 rounded animate-pulse" />
              <div className="h-4 bg-amber-500/20 rounded animate-pulse w-5/6" />
              <div className="h-4 bg-amber-500/20 rounded animate-pulse w-4/6" />
              <p className="text-sm text-amber-200/80 italic pt-1">{loadingText}</p>
            </div>
          ) : (
            <>
              {failed && (
                <p className="mt-1 text-xs text-amber-300/70 italic">{failedText}</p>
              )}
              <div className="mt-2.5 space-y-4 sm:space-y-5">
                {paragraphs.map((para, i) => (
                  <p key={i} className="text-sm sm:text-[15px] text-white leading-relaxed sm:leading-relaxed border-l-2 border-amber-400/40 pl-3.5 sm:pl-4">
                    {para}
                  </p>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </Card>
  );
}

export default memo(ExpertOpinionImpl);