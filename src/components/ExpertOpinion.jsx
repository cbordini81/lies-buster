import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Lightbulb, Loader2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { buildFallbackOpinion, fetchExpertOpinion } from "@/lib/expertOpinion";

export default function ExpertOpinion({ result, subjectName }) {
  const { lang, t } = useLanguage();
  const [opinion, setOpinion] = useState(() => buildFallbackOpinion(result.parameters, subjectName, lang));
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const triggeredParams = (result.parameters || []).filter((p) => p.triggered);

    const run = async () => {
      if (triggeredParams.length === 0) return;
      setLoading(true);
      const text = await fetchExpertOpinion(result, subjectName, lang);
      if (!cancelled) setOpinion(text);
      if (!cancelled) setLoading(false);
    };

    run();
    return () => { cancelled = true; };
  }, [result, lang]);

  return (
    <Card className="p-5 rounded-2xl border-amber-200/70 bg-amber-50/40 shadow-sm">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 bg-amber-500">
          <Lightbulb className="w-5 h-5 text-white" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-amber-700 flex items-center gap-1.5">
            {t("expert.label")}
            {loading && <Loader2 className="w-3 h-3 animate-spin" />}
          </p>
          <p className="mt-1 text-[15px] text-slate-700 leading-relaxed">{opinion}</p>
        </div>
      </div>
    </Card>
  );
}