import React, { useState, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Facebook, Loader2 } from "lucide-react";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";
import AnalysisShareCard from "@/components/AnalysisShareCard";
import { buildShareImage, shareImageCard } from "@/lib/buildShareImage";

export default function FacebookShare({ result }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");

  const truthful = result.truth_score >= 50;
  const verdict = truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful");
  const shareText = t("share.text", { verdict, truth: result.truth_score, deceit: result.deceit_score });

  const share = async () => {
    setBusy(true);
    setHint("");
    try {
      const file = await buildShareImage(cardRef.current, "lies-buster-result.png");
      const h = await shareImageCard(file, {
        text: shareText,
        title: t("share.title"),
        fallbackUrl: "https://www.facebook.com/",
        fallbackHint: lang === "it" ? "Immagine salvata — caricala su Facebook." : "Image saved — upload it to Facebook.",
      });
      if (h) setHint(h);
    } catch (e) {
      // user cancelled or error — ignore
    }
    setBusy(false);
  };

  return localize(
    <>
      <Button variant="outline" size="sm" onClick={share} disabled={busy} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Facebook className="w-3.5 h-3.5" />}
        {lang === "it" ? "Condividi" : "Share"}
      </Button>
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}

      {/* Offscreen shareable card — 1080x1080 */}
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true">
        <AnalysisShareCard ref={cardRef} result={result} />
      </div>
    </>
  );
}