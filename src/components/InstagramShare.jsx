import React, { useState, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Instagram, Loader2 } from "lucide-react";
import html2canvas from "html2canvas";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";

export default function InstagramShare({ result }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const cardRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [hint, setHint] = useState("");

  const truthful = result.truth_score >= 50;
  const verdict = truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful");
  const accent = truthful ? "#10b981" : "#f43f5e";

  const buildImage = async () => {
    const node = cardRef.current;
    const canvas = await html2canvas(node, { scale: 1, backgroundColor: null, useCORS: true });
    const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    return new File([blob], "lies-buster-result.png", { type: "image/png" });
  };

  const share = async () => {
    setBusy(true);
    setHint("");
    try {
      const file = await buildImage();
      const shareText = t("share.text", { verdict, truth: result.truth_score, deceit: result.deceit_score });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: shareText, title: t("share.title") });
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement("a");
        a.href = url;
        a.download = "lies-buster-result.png";
        a.click();
        URL.revokeObjectURL(url);
        window.open("https://www.instagram.com/", "_blank", "noopener");
        setHint(t("ig.imageSaved"));
      }
    } catch (e) {
      // user cancelled or error — ignore
    }
    setBusy(false);
  };

  const summary = (result.summary || "").slice(0, 180);

  return localize(
    <>
      <Button variant="outline" size="sm" onClick={share} disabled={busy} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Instagram className="w-3.5 h-3.5" />}
        {busy ? t("ig.preparing") : (lang === "it" ? "Condividi" : "Share")}
      </Button>
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}

      {/* Offscreen shareable card — 1080x1080 for Instagram */}
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true">
        <div ref={cardRef} style={{ width: 1080, height: 1080, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, boxSizing: "border-box", background: "linear-gradient(160deg, #1e1b4b 0%, #4c1d95 55%, #831843 100%)", fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif", color: "#ffffff" }}>
          {/* Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36 }}>🎭</div>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>Lies Buster</span>
          </div>

          {/* Verdict */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <p style={{ fontSize: 26, opacity: 0.7, margin: 0, letterSpacing: 2, textTransform: "uppercase" }}>{t("ig.assessment")}</p>
            <h1 style={{ fontSize: 96, fontWeight: 800, margin: "12px 0 0", lineHeight: 1.05, color: accent }}>{verdict}</h1>

            {/* Score split bar */}
            <div style={{ marginTop: 48 }}>
              <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, fontWeight: 600, marginBottom: 14 }}>
                <span>{t("ig.truthful")} {result.truth_score}%</span>
                <span style={{ color: "#fda4af" }}>{t("ig.deceitful")} {result.deceit_score}%</span>
              </div>
              <div style={{ height: 26, borderRadius: 999, overflow: "hidden", display: "flex", background: "rgba(255,255,255,0.15)" }}>
                <div style={{ width: `${result.truth_score}%`, background: "#10b981" }} />
                <div style={{ width: `${result.deceit_score}%`, background: "#f43f5e" }} />
              </div>
              <p style={{ fontSize: 24, opacity: 0.75, margin: "28px 0 0", lineHeight: 1.5 }}>{summary}</p>
            </div>
          </div>

          {/* Footer */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1px solid rgba(255,255,255,0.18)", paddingTop: 28 }}>
            <div>
              <p style={{ fontSize: 24, fontWeight: 600, margin: 0 }}>{t("ig.indicatorsTriggered", { triggered: result.triggeredCount, total: result.total })}</p>
              <p style={{ fontSize: 20, opacity: 0.6, margin: "6px 0 0" }}>{t("ig.analystConfidence", { n: result.confidence })}</p>
            </div>
            <p style={{ fontSize: 22, opacity: 0.7, margin: 0 }}>{t("ig.runYourOwn")}</p>
          </div>
        </div>
      </div>
    </>
  );
}