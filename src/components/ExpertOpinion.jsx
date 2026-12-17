import React, { memo } from "react";
import { Link } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Lightbulb, Loader2, AlertCircle, Lock, RotateCw } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Presentational only. The single LLM request per analysis lives in
// useExpertOpinion on the results screen, so the share card reuses this exact
// text instead of asking the model a second time.
//
// The card is always on the reading, in every state: the Expert Opinion is what
// this app is for, so it must never simply vanish. When there is no text it says
// why — the plan it belongs to, a request to try again, or a message that needed
// nothing explained.
function ExpertOpinionImpl({ opinion, loading, failed, locked, empty, limited, orphan, onRetry }) {
  const { lang, t } = useLanguage();

  const copy = {
    en: {
      loading: "Composing your expert opinion…",
      failed: "Opinion unavailable right now. Please try again in a moment.",
      retry: "Try again",
      limited: "That is a lot of opinions in one hour. Give it a few minutes and it will write again.",
      orphan: "This opinion belongs to a reading, and that reading is no longer on record. Run the message through the analyser again and it comes with it.",
      locked: "The Expert Opinion comes with a membership: the full reading of what their words were doing, in plain language.",
      plans: "See the plans",
      empty: "Nothing in this message called for an explanation. That is a good sign.",
    },
    it: {
      loading: "Composizione dell'opinione dell'esperto in corso…",
      failed: "Opinione non disponibile al momento. Riprova tra poco.",
      retry: "Riprova",
      limited: "Sono molte opinioni in un'ora. Fra qualche minuto la scriverà di nuovo.",
      orphan: "Questa opinione appartiene a una lettura che non risulta più. Ripassa il messaggio dall'analizzatore e arriva con essa.",
      locked: "L'Opinione dell'esperto è inclusa nell'abbonamento: la lettura completa di cosa stavano facendo le sue parole, in parole semplici.",
      plans: "Vedi i piani",
      empty: "Niente in questo messaggio richiedeva una spiegazione. È un buon segno.",
    },
    es: {
      loading: "Componiendo la opinión del experto…",
      failed: "Opinión no disponible en este momento. Inténtalo de nuevo en un momento.",
      retry: "Reintentar",
      limited: "Son muchas opiniones en una hora. En unos minutos volverá a escribirla.",
      orphan: "Esta opinión pertenece a una lectura que ya no consta. Vuelve a pasar el mensaje por el analizador y viene con ella.",
      locked: "La Opinión del experto viene con la membresía: la lectura completa de lo que hacían sus palabras, en lenguaje sencillo.",
      plans: "Ver los planes",
      empty: "Nada en este mensaje pedía una explicación. Es buena señal.",
    },
  }[lang === "it" ? "it" : lang === "es" ? "es" : "en"];

  const paragraphs = (opinion || "")
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  const Icon = loading ? Loader2 : locked ? Lock : failed || limited || orphan ? AlertCircle : Lightbulb;

  return (
    <Card className="p-4 sm:p-5 rounded-2xl border-amber-800/60 bg-amber-950/40 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500">
          <Icon className={`w-5 h-5 text-white ${loading ? "animate-spin" : ""}`} />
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
              <p className="text-sm text-amber-200/80 italic pt-1">{copy.loading}</p>
            </div>
          ) : locked ? (
            <>
              <p className="mt-2 text-sm text-amber-100/90 leading-relaxed">{copy.locked}</p>
              <Link
                to="/plans"
                className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-amber-500 px-3.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-400 transition"
              >
                {copy.plans}
              </Link>
            </>
          ) : failed || limited || orphan ? (
            <>
              <p className="mt-1 text-xs text-amber-300/70 italic">
                {limited ? copy.limited : orphan ? copy.orphan : copy.failed}
              </p>
              {/* A reading that is no longer on record cannot be asked for again,
                  so it is the one refusal that carries no retry. */}
              {!orphan && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-amber-400/50 px-3.5 py-1.5 text-xs font-semibold text-amber-200 hover:bg-amber-500/15 transition"
                >
                  <RotateCw className="w-3.5 h-3.5" />
                  {copy.retry}
                </button>
              )}
            </>
          ) : paragraphs.length === 0 ? (
            <p className="mt-2 text-sm text-amber-100/90 leading-relaxed">{copy.empty}</p>
          ) : (
            <div className="mt-2.5 space-y-4 sm:space-y-5">
              {paragraphs.map((para, i) => (
                <p key={i} className="text-sm sm:text-[15px] text-white leading-relaxed sm:leading-relaxed border-l-2 border-amber-400/40 pl-3.5 sm:pl-4">
                  {para}
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export default memo(ExpertOpinionImpl);