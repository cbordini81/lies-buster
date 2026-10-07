import React, { forwardRef } from "react";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";

// A 1080x1080 shareable card for analysis results. Rendered offscreen and
// captured to a PNG by html2canvas, then shared via navigator.share (mobile)
// or downloaded (desktop fallback). Carries the verdict + scores as an image
// so the content travels with the share instead of relying on URL scraping.
const LOGO = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/781f757b7_davinci__image1__i_want_actual_binary_code_to_show_through3.png";

const AnalysisShareCard = forwardRef(function AnalysisShareCard({ result }, ref) {
  const { t } = useTranslation();
  const { lang } = useLanguage();

  const truthful = result.truth_score >= 50;
  const verdict = truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful");
  const accent = truthful ? "#10b981" : "#f43f5e";
  const summary = (result.summary || "").slice(0, 180);

  return (
    <div ref={ref} style={{ width: 1080, height: 1080, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, boxSizing: "border-box", background: "linear-gradient(160deg, #1e1b4b 0%, #4c1d95 55%, #831843 100%)", fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif", color: "#ffffff" }}>
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <img src={LOGO} alt="Lies Buster" crossOrigin="anonymous" style={{ width: 72, height: 72, borderRadius: 18, objectFit: "cover", background: "rgba(255,255,255,0.08)" }} />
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
  );
});

export default AnalysisShareCard;