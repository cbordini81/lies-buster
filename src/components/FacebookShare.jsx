import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Facebook, Loader2 } from "lucide-react";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";

export default function FacebookShare({ result }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const [busy, setBusy] = useState(false);

  const truthful = result.truth_score >= 50;
  const verdict = truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful");
  const shareText = t("share.text", { verdict, truth: result.truth_score, deceit: result.deceit_score });
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const share = async () => {
    setBusy(true);
    try {
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
      window.open(url, "_blank", "noopener,noreferrer,width=600,height=600");
    } catch (e) {
      // ignore
    }
    setBusy(false);
  };

  return localize(
    <Button variant="outline" size="sm" onClick={share} disabled={busy} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
      {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Facebook className="w-3.5 h-3.5" />}
      {lang === "it" ? "Condividi" : "Share"}
    </Button>
  );
}