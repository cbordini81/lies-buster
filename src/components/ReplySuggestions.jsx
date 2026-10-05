import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Drama, Loader2, ChevronDown, ChevronUp, Copy, Check, Shield } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { getReplyTips } from "@/lib/replyPlaybook";
import { useAuth } from "@/lib/AuthContext";
import { displayName } from "@/lib/userName";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ReplySuggestions({ result }) {
  const { user } = useAuth();
  const { lang, t } = useLanguage();
  const userName = displayName(user) || "friend";

  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(null);

  const tips = result?.parameters
    ? getReplyTips(result.parameters.filter((p) => p.triggered), result.deceit_score)
    : { tips: [], reminder: "" };

  const fetchReplies = async () => {
    if (data) {
      setOpen((o) => !o);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await base44.functions.invoke("suggest-reply", {
        text: result?.text || "",
        parameters: result?.parameters || [],
        verdict: result?.truth_score >= 50 ? "truthful" : "deceitful",
        deceitScore: result?.deceit_score ?? 0,
        truthScore: result?.truth_score ?? 0,
        userName,
        lang,
      });
      setData(res.data);
      setOpen(true);
    } catch (e) {
      setError(e?.message || "Could not generate replies.");
    }
    setLoading(false);
  };

  const copy = async (text, i) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(i);
      setTimeout(() => setCopied(null), 1800);
    } catch {}
  };

  return localize(
    <Card className="p-5 rounded-2xl border-rose-200/70 bg-rose-50/30 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-rose-100 flex items-center justify-center shrink-0">
          <Drama className="w-5 h-5 text-rose-600" />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-sm font-semibold text-slate-800">{t("reply.title")}</h4>
          <p className="text-xs text-slate-500">{t("reply.description")}</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={fetchReplies}
          disabled={loading}
          className="rounded-full border-rose-200 text-rose-700 hover:text-rose-900 shrink-0"
        >
          {loading ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : data ? (open ? <ChevronUp className="w-4 h-4 mr-1.5" /> : <ChevronDown className="w-4 h-4 mr-1.5" />) : <Drama className="w-4 h-4 mr-1.5" />}
          {loading ? t("reply.drafting") : data ? (open ? t("reply.hide") : t("reply.show")) : t("reply.suggest")}
        </Button>
      </div>

      {error && <p className="mt-3 text-sm text-rose-600">{t("reply.error")}</p>}

      {open && (
        <div className="mt-4 pt-4 border-t border-rose-100 space-y-4 animate-in fade-in slide-in-from-top-1 duration-300">
          {/* Deterministic compassionate tips */}
          {tips.tips.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-500 mb-2">{t("reply.tacticsUsed")}</p>
              <ul className="space-y-2">
                {tips.tips.map((t) => (
                  <li key={t.number} className="flex items-start gap-2 text-sm text-slate-700">
                    <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" />
                    <span><span className="font-medium text-slate-800">{t.name}:</span> {t.tactic}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* AI-drafted replies */}
          {data && (
            <div className="pt-2">
              <p className="text-xs font-semibold uppercase tracking-wide text-rose-500 mb-2">{t("reply.repliesExpose")}</p>
              <div className="space-y-2.5">
                {data.replies.map((r, i) => (
                  <div key={i} className="group rounded-xl border border-rose-100 bg-white/80 p-3.5">
                    <p className="text-[15px] leading-relaxed text-slate-700">{r}</p>
                    <div className="mt-2 flex justify-end">
                      <Button variant="ghost" size="sm" onClick={() => copy(r, i)} className="h-7 px-2 text-xs text-slate-500 hover:text-rose-700">
                        {copied === i ? <><Check className="w-3.5 h-3.5 mr-1" /> {t("reply.copied")}</> : <><Copy className="w-3.5 h-3.5 mr-1" /> {t("reply.copy")}</>}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {data.reminder && (
                <div className="mt-3 flex items-start gap-2.5 rounded-xl bg-rose-100/60 p-3.5">
                  <Shield className="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
                  <p className="text-sm leading-relaxed text-rose-800">{data.reminder}</p>
                </div>
              )}
            </div>
          )}

          {/* Always-on grounding reminder */}
          <div className="flex items-start gap-2.5 rounded-xl bg-amber-50/80 border border-amber-100 p-3.5">
            <Shield className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
            <p className="text-sm leading-relaxed text-amber-800">{tips.reminder}</p>
          </div>
        </div>
      )}
    </Card>
  );
}