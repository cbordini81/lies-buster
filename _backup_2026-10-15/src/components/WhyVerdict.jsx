import React, { useState, memo } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";

function WhyVerdictImpl({ result }) {
  const { lang, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const fetchExplanation = async () => {
    if (data) {
      setOpen((o) => !o);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("explain-deception", {
        text: result?.text || "",
        parameters: result?.parameters || [],
        verdict: result?.truth_score >= 50 ? "truthful" : "deceitful",
        deceitScore: result?.deceit_score ?? 0,
        truthScore: result?.truth_score ?? 0,
        lang,
      });
      setData(res.data);
      setOpen(true);
    } catch (e) {
      setError(e?.message || "Could not generate explanation.");
    }
    setLoading(false);
  };

  return localize(
    <Card className="p-5 rounded-2xl border-slate-200/80 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5 text-amber-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-800">{t("why.title")}</h4>
          <p className="text-xs text-slate-500">{lang === "it" ? t("why.descriptionIt") : t("why.description")}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchExplanation}
          disabled={loading}
          className="rounded-full border-slate-200 text-slate-700 hover:text-slate-900 shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : data ? (open ? <ChevronUp className="w-4 h-4 mr-1.5" /> : <ChevronDown className="w-4 h-4 mr-1.5" />) : <Lightbulb className="w-4 h-4 mr-1.5" />}
          {loading ? t("why.analyzing") : data ? (open ? t("why.hide") : t("why.show")) : t("why.explain")}
        </Button>
      </div>

      {error && (
        <p className="mt-3 text-sm text-rose-600">{t("why.error")}</p>
      )}

      {open && data && (
        <div className="mt-4 pt-4 border-t border-slate-100 animate-in fade-in slide-in-from-top-1 duration-300">
          <p className="text-[15px] leading-relaxed text-slate-700 whitespace-pre-wrap">{data.explanation}</p>
          {Array.isArray(data.keyReasons) && data.keyReasons.length > 0 && (
            <>
              <h5 className="mt-5 mb-2 text-xs font-semibold uppercase tracking-wide text-amber-700">{t("why.keyReasons")}</h5>
              <ul className="space-y-2.5">
                {data.keyReasons.map((r, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-slate-600 leading-relaxed">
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