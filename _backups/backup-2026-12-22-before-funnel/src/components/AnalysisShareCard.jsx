import React, { forwardRef } from "react";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";
import DeceitGauge from "@/components/DeceitGauge";
import { getVerdict } from "@/lib/verdictDisplay";

// A portrait shareable card for analysis results. Rendered offscreen and
// captured to a PNG by html2canvas, then shared via navigator.share (mobile)
// or downloaded (desktop fallback). Carries the FULL verdict — the deceit
// dial, the complete expert opinion, and the why-this-verdict explanation —
// so the content travels with the share instead of relying on URL scraping.
const LOGO = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/781f757b7_davinci__image1__i_want_actual_binary_code_to_show_through3.png";

const AnalysisShareCard = forwardRef(function AnalysisShareCard({ result, subjectName, expert, why }, ref) {
  const { t } = useTranslation();
  const { lang } = useLanguage();

  const { truthful } = getVerdict(result.deceit_score, result.truth_score, lang);
  const verdict = truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful");
  const accent = truthful ? "#10b981" : "#f43f5e";
  const summary = result.summary || "";
  const triggered = result.triggeredCount ?? result.triggered_count ?? 0;
  const total = result.total ?? 0;
  const confidence = result.confidence ?? 0;
  const keyReasons = Array.isArray(why?.keyReasons) ? why.keyReasons : [];

  return (
    <div ref={ref} style={{ width: 1080, display: "flex", flexDirection: "column", padding: 72, boxSizing: "border-box", background: "linear-gradient(170deg, #14131f 0%, #2a1620 55%, #3a1014 100%)", fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif", color: "#ffffff" }}>
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <img src={LOGO} alt="Lies Buster" crossOrigin="anonymous" style={{ width: 76, height: 76, borderRadius: 18, objectFit: "cover", background: "rgba(255,255,255,0.08)" }} />
        <span style={{ fontSize: 36, fontWeight: 700, letterSpacing: -0.5 }}>Lies Buster</span>
      </div>

      {/* Verdict */}
      <div style={{ marginTop: 40 }}>
        <p style={{ fontSize: 26, opacity: 0.65, margin: 0, letterSpacing: 2, textTransform: "uppercase" }}>{t("results.assessment")}</p>
        <h1 style={{ fontSize: 84, fontWeight: 800, margin: "10px 0 0", lineHeight: 1.05, color: accent }}>{verdict}</h1>
        {summary ? <p style={{ fontSize: 30, opacity: 0.82, margin: "22px 0 0", lineHeight: 1.45 }}>{summary}</p> : null}
      </div>

      {/* Deceit dial + clean score rows */}
      <div style={{ marginTop: 44, display: "flex", flexDirection: "column", alignItems: "center", background: "rgba(255,255,255,0.04)", borderRadius: 28, padding: "36px 40px 30px" }}>
        <div style={{ width: 440, display: "flex", justifyContent: "center" }}>
          <DeceitGauge deceitScore={result.deceit_score} />
        </div>
        <div style={{ width: "100%", maxWidth: 620, marginTop: 18 }}>
          <ScoreRow label={t("results.truthful")} value={result.truth_score} color="#10b981" track="rgba(16,185,129,0.18)" />
          <div style={{ height: 18 }} />
          <ScoreRow label={t("results.deceitful")} value={result.deceit_score} color="#f43f5e" track="rgba(244,63,94,0.18)" />
        </div>
      </div>

      {/* Expert opinion */}
      {expert ? (
        <Section title={t("expert.label")} accent="#f59e0b">
          <p style={{ fontSize: 27, lineHeight: 1.5, margin: 0, color: "rgba(255,255,255,0.9)" }}>{expert}</p>
        </Section>
      ) : null}

      {/* Why this verdict */}
      {why?.explanation ? (
        <Section title={t("why.title")} accent="#a78bfa">
          <p style={{ fontSize: 27, lineHeight: 1.5, margin: 0, color: "rgba(255,255,255,0.9)" }}>{why.explanation}</p>
          {keyReasons.length > 0 ? (
            <ul style={{ margin: "22px 0 0", padding: 0, listStyle: "none" }}>
              {keyReasons.map((r, i) => (
                <li key={i} style={{ display: "flex", gap: 14, alignItems: "flex-start", marginBottom: 14 }}>
                  <span style={{ marginTop: 12, width: 10, height: 10, borderRadius: 999, background: "#a78bfa", flexShrink: 0 }} />
                  <span style={{ fontSize: 25, lineHeight: 1.45, color: "rgba(255,255,255,0.85)" }}>{r}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </Section>
      ) : null}

      {/* Footer */}
      <div style={{ marginTop: 48, paddingTop: 28, borderTop: "1px solid rgba(255,255,255,0.16)", display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div>
          <p style={{ fontSize: 25, fontWeight: 600, margin: 0 }}>{t("ig.indicatorsTriggered", { triggered, total })}</p>
          <p style={{ fontSize: 21, opacity: 0.6, margin: "8px 0 0" }}>{t("ig.analystConfidence", { n: confidence })}</p>
        </div>
        <p style={{ fontSize: 23, opacity: 0.7, margin: 0 }}>{t("ig.runYourOwn")}</p>
      </div>
    </div>
  );
});

function ScoreRow({ label, value, color, track }) {
  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
        <span style={{ fontSize: 28, fontWeight: 600, color: "rgba(255,255,255,0.85)" }}>{label}</span>
        <span style={{ fontSize: 34, fontWeight: 800, color }}>{value}%</span>
      </div>
      <div style={{ height: 14, borderRadius: 999, overflow: "hidden", background: track, marginTop: 10 }}>
        <div style={{ height: "100%", width: `${value}%`, background: color, borderRadius: 999 }} />
      </div>
    </div>
  );
}

function Section({ title, accent, children }) {
  return (
    <div style={{ marginTop: 40 }}>
      <p style={{ fontSize: 24, fontWeight: 700, margin: "0 0 16px", letterSpacing: 1.5, textTransform: "uppercase", color: accent }}>{title}</p>
      {children}
    </div>
  );
}

export default AnalysisShareCard;