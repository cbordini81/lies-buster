import React, { useState, useMemo, useEffect, memo } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, Loader2, ChevronDown, ChevronUp, Lock } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import { composeWhyVerdict } from "@/lib/whyVerdictComposer";
import { isPremiumUser } from "@/lib/premiumCheck";

function WhyVerdictImpl({ result }) {
  const { lang, t } = useLanguage();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [locked, setLocked] = useState(false);
  const [data, setData] = useState(null);

  // Compose instantly — pure client-side logic, no network call.
  const composed = useMemo(() => {
    return composeWhyVerdict({
      text: result?.text || "",
      parameters: result?.parameters || [],
      verdict: result?.truth_score >= 50 ? "truthful" : "deceitful",
      deceitScore: result?.deceit_score ?? 0,
      truthScore: result?.truth_score ?? 0,
      lang,
    });
  }, [result, lang]);

  // A new analysis means a fresh verdict — drop any cached state so the
  // panel never shows the previous analysis's explanation.
  useEffect(() => {
    setOpen(false);
    setLocked(false);
    setData(null);
  }, [composed]);

  const handleToggle = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    // First open: verify premium (cached, one lightweight query).
    if (!data) {
      setLoading(true);
      try {
        const premium = await isPremiumUser(user);
        if (!premium) {
          setLocked(true);
          setLoading(false);
          return;
        }
        setData(composed);
      } catch {
        setLocked(true);
      }
      setLoading(false);
    }
    setOpen(true);
  };

  return localize(
    <Card className="p-5 rounded-2xl border-neutral-800 bg-neutral-900/60 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5 text-amber-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-white">{t("why.title")}</h3>
          <p className="text-xs text-neutral-400">{lang === "it" ? t("why.descriptionIt") : t("why.description")}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleToggle}
          disabled={loading}
          className="rounded-full border-neutral-700 bg-transparent text-neutral-200 hover:bg-neutral-800 hover:text-white shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : open ? <ChevronUp className="w-4 h-4 mr-1.5" /> : <ChevronDown className="w-4 h-4 mr-1.5" />}
          {loading ? t("why.analyzing") : open ? t("why.hide") : t("why.explain")}
        </Button>
      </div>

      {locked && (
        <p className="mt-3 text-sm text-rose-400 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5" />
          {lang === "it" ? "Questa analisi dettagliata è riservata agli abbonati Premium." : lang === "es" ? "Este análisis detallado es exclusivo para suscriptores Premium." : "This detailed analysis is a Premium feature."}
        </p>
      )}

      {open && data && (
        <div className="mt-4 pt-4 border-t border-white/10 animate-in fade-in slide-in-from-top-1 duration-300">
          <p className="text-[15px] leading-relaxed text-neutral-200 whitespace-pre-wrap">{composed.explanation}</p>
          {Array.isArray(composed.keyReasons) && composed.keyReasons.length > 0 && (
            <>
              <h4 className="mt-5 mb-2 text-xs font-semibold uppercase tracking-wide text-amber-300">{t("why.keyReasons")}</h4>
              <ul className="space-y-2.5">
                {composed.keyReasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-neutral-300 leading-relaxed">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </Card>
  );
}

export default memo(WhyVerdictImpl);