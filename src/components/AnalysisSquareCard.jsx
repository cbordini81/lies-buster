import React, { forwardRef } from "react";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";
import DeceitGauge from "@/components/DeceitGauge";
import { getVerdict } from "@/lib/verdictDisplay";

// The square card, for Instagram's feed.
//
// The portrait card is a reading: it grows to hold the whole expert opinion and
// the why-this-verdict explanation, which is right for a story or a message and
// wrong for a feed — Instagram crops anything taller than 4:5, so the verdict at
// the top and the footer at the foot were both being cut off. This is the same
// card at the same 1080 across, composed to fit a square: the brand, the
// verdict, the short summary, the dial and the two scores, and nothing that
// needs scrolling.
const LOGO = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/781f757b7_davinci__image1__i_want_actual_binary_code_to_show_through3.png";
const SIDE = 1080;
// A square has no room to grow, so the summary is measured in characters rather
// than left to wrap past the bottom edge. Cut on a word boundary, never mid-word.
const SUMMARY_CHARS = 190;

function clamp(text, max) {
  const clean = String(text || "").trim();
  if (clean.length <= max) return clean;
  return `${clean.slice(0, max).replace(/\s+\S*$/, "")}…`;
}

const AnalysisSquareCard = forwardRef(function AnalysisSquareCard({ result }, ref) {
  const { t } = useTranslation();
  const { lang } = useLanguage();

  const { truthful } = getVerdict(result.deceit_score, result.truth_score, lang);
  const verdict = truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful");
  const accent = truthful ? "#10b981" : "#f43f5e";
  const summary = clamp(result.summary, SUMMARY_CHARS);
  const triggered = result.triggeredCount ?? result.triggered_count ?? 0;
  const total = result.total ?? 0;
  const confidence = result.confidence ?? 0;

  return (
    <div
      ref={ref}
      style={{
        width: SIDE,
        height: SIDE,
        boxSizing: "border-box",
        padding: 64,
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        background: "linear-gradient(160deg, #14131f 0%, #2a1620 58%, #3a1014 100%)",
        fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif",
        color: "#ffffff",
      }}
    >
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <img
          src={LOGO}
          alt="Lies Buster"
          crossOrigin="anonymous"
          style={{ width: 64, height: 64, borderRadius: 16, objectFit: "cover", background: "rgba(255,255,255,0.08)" }}
        />
        <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: -0.5 }}>Lies Buster</span>
        <span
          style={{
            marginLeft: "auto",
            fontSize: 20,
            letterSpacing: 2,
            textTransform: "uppercase",
            color: "#f5e0a0",
            opacity: 0.85,
          }}
        >
          liesbuster.com
        </span>
      </div>

      {/* Verdict */}
      <div style={{ marginTop: 34 }}>
        <p style={{ fontSize: 22, opacity: 0.6, margin: 0, letterSpacing: 2.5, textTransform: "uppercase" }}>
          {t("results.assessment")}
        </p>
        <h1 style={{ fontSize: 74, fontWeight: 800, margin: "8px 0 0", lineHeight: 1.02, color: accent }}>
          {verdict}
        </h1>
        {summary ? (
          <p style={{ fontSize: 27, opacity: 0.82, margin: "18px 0 0", lineHeight: 1.45 }}>{summary}</p>
        ) : null}
      </div>

      {/* Dial and the two scores, on one shelf */}
      <div
        style={{
          marginTop: "auto",
          display: "flex",
          alignItems: "center",
          gap: 40,
          background: "rgba(255,255,255,0.04)",
          borderRadius: 26,
          padding: "26px 34px",
        }}
      >
        <div style={{ width: 280, flexShrink: 0 }}>
          <DeceitGauge deceitScore={result.deceit_score} />
        </div>
        <div style={{ flex: 1 }}>
          <ScoreRow label={t("results.truthful")} value={result.truth_score} color="#10b981" track="rgba(16,185,129,0.18)" />
          <div style={{ height: 24 }} />
          <ScoreRow label={t("results.deceitful")} value={result.deceit_score} color="#f43f5e" track="rgba(244,63,94,0.18)" />
        </div>
      </div>

      {/* Footer */}
      <div
        style={{
          marginTop: 26,
          paddingTop: 22,
          borderTop: "1px solid rgba(255,255,255,0.16)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
        }}
      >
        <div>
          <p style={{ fontSize: 23, fontWeight: 600, margin: 0 }}>{t("ig.indicatorsTriggered", { triggered, total })}</p>
          <p style={{ fontSize: 19, opacity: 0.6, margin: "6px 0 0" }}>{t("ig.analystConfidence", { n: confidence })}</p>
        </div>
        <p style={{ fontSize: 21, opacity: 0.7, margin: 0 }}>{t("ig.runYourOwn")}</p>
      </div>
    </div>
  );
});

function ScoreRow({ label, value, color, track }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 27, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{label}</span>
        <span style={{ fontSize: 33, fontWeight: 800, color }}>{value}%</span>
      </div>
      <div style={{ height: 13, borderRadius: 999, overflow: "hidden", background: track, marginTop: 10 }}>
        <div style={{ height: "100%", width: `${value}%`, background: color, borderRadius: 999 }} />
      </div>
    </div>
  );
}

export default AnalysisSquareCard;