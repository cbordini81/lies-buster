import React, { useState, useEffect, memo } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";
import { composeExpertOpinion } from "@/lib/expertOpinionComposer";
import { displayName } from "@/lib/userName";

function ExpertOpinionImpl({ result, subjectName }) {
  const { lang, t } = useLanguage();
  const { user } = useAuth();

  const [opinion, setOpinion] = useState(null);
  const [loading, setLoading] = useState(false);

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
    // Don't show the short fallback while the LLM is loading — only use it
    // if the LLM call actually fails. This way the user sees the real dialogue.
    setOpinion(null);
    setLoading(true);
    base44.functions
      .invoke("expert-opinion", { result, subjectName, lang, userName })
      .then((res) => {
        if (cancelled) return;
        if (res?.opinion) setOpinion(res.opinion);
        else setOpinion(fallback);
      })
      .catch((e) => {
        console.error("expert-opinion LLM call failed:", e);
        if (!cancelled) setOpinion(fallback);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [result, lang, subjectName, user]);

  return (
    <Card className="p-5 rounded-2xl border-amber-200/70 bg-amber-50/40 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500">
          {loading ? (
            <Loader2 className="w-5 h-5 text-white animate-spin" />
          ) : (
            <Lightbulb className="w-5 h-5 text-white" />
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-bold uppercase tracking-wide text-amber-300 flex items-center gap-1.5">
            {t("expert.label")}
          </p>
          <p className="mt-1 text-[15px] text-white leading-relaxed">
            {opinion || (loading ? t("expert.loading") : "")}
          </p>
        </div>
      </div>
    </Card>
  );
}

export default memo(ExpertOpinionImpl);