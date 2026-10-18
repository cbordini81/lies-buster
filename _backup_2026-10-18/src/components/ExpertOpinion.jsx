import React, { useState, useEffect, memo } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb, Loader2, AlertCircle } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { composeExpertOpinion } from "@/lib/expertOpinionComposer";
import { displayName } from "@/lib/userName";

function ExpertOpinionImpl({ result, subjectName }) {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const [opinion, setOpinion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const userName = displayName(user);
    const fallback = composeExpertOpinion({
      parameters: result?.parameters || [],
      truthScore: result?.truth_score ?? 0,
      deceitScore: result?.deceit_score ?? 0,
      subjectName: subjectName || "",
      userName,
      lang,
    });

    setLoading(true);
    setFailed(false);
    setOpinion(null);

    base44.functions
      .invoke("expert-opinion", { result, subjectName, lang })
      .then((res) => {
        if (cancelled) return;
        const opinionText = res?.data?.opinion || res?.opinion;
        if (opinionText) {
          setOpinion(opinionText);
        } else {
          // LLM returned null (clean result, no markers) — use fallback.
          setOpinion(fallback);
        }
      })
      .catch((e) => {
        if (cancelled) return;
        console.error("expert-opinion LLM call failed:", e);
        setFailed(true);
        setOpinion(fallback);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [result, lang, subjectName, user]);

  const loadingText =
    lang === "it"
      ? "Composizione dell'opinione dell'esperto in corso…"
      : lang === "es"
      ? "Componiendo la opinión del experto…"
      : "Composing your expert opinion…";

  const failedText =
    lang === "it"
      ? "Opinione completa non disponibile al momento — mostra un'analisi abbreviata."
      : lang === "es"
      ? "Opinión completa no disponible ahora — mostrando un análisis abreviado."
      : "Full opinion unavailable right now — showing a brief analysis.";

  const paragraphs = (opinion || "")
    .split(/\n{2,}/)
    .map((p) => p.replace(/\s+/g, " ").trim())
    .filter(Boolean);

  return (
    <Card className="p-4 sm:p-5 rounded-2xl border-amber-200/70 bg-amber-50/40 shadow-sm">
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
              <div className="h-4 bg-amber-100/60 rounded animate-pulse" />
              <div className="h-4 bg-amber-100/60 rounded animate-pulse w-5/6" />
              <div className="h-4 bg-amber-100/60 rounded animate-pulse w-4/6" />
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