import React, { forwardRef } from "react";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";

// A portrait shareable card for analysis results. Rendered offscreen and
// captured to a PNG by html2canvas, then shared via navigator.share (mobile)
// or downloaded (desktop fallback). Carries the full verdict — deceit dial,
// scores, expert opinion, and why-this-verdict — as an image so the content
// travels with the share instead of relying on URL scraping.
const LOGO = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/781f757b7_davinci__image1__i_want_actual_binary_code_to_show_through3.png";

// Compact, static deceit dial — no filters, external images, or motion, so
// html2canvas captures it reliably. Mirrors the DeceitGauge aesthetic.
function DeceitDial({ deceitScore, goldBright }) {
  const MAX = 90;
  const value = Math.min(MAX, Math.round((deceitScore / 100) * MAX));
  const VB = 300, cx = 150, cy = 150;
  const rRim = 150, rFace = 120, rZone = 108, rTick = 100, rNum = 86, rTip = 78;
  const angleFor = (v) => 240 + (v / MAX) * 240;
  const pt = (r, deg) => { const rad = (deg * Math.PI) / 180; return { x: cx + r * Math.sin(rad), y: cy - r * Math.cos(rad) }; };
  const arcPath = (r, v1, v2) => {
    const p1 = pt(r, angleFor(v1)), p2 = pt(r, angleFor(v2));
    return `M ${p1.x} ${p1.y} A ${r} ${r} 0 0 1 ${p2.x} ${p2.y}`;
  };
  const ticks = [];
  for (let v = 0; v <= MAX; v += 5) {
    const a = angleFor(v);
    const major = v % 15 === 0;
    const pOut = pt(rTick, a);
    const pIn = pt(major ? 88 : 94, a);
    ticks.push({ v, major, pOut, pIn });
  }
  const needleAngle = angleFor(value);
  const GOLD = "#C59D5B";
  return (
    <svg viewBox={`0 0 ${VB} ${VB}`} width={250} height={250} style={{ flexShrink: 0 }}>
      <defs>
        <radialGradient id="dialRim" cx="38%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#F5C088" />
          <stop offset="40%" stopColor="#C8843E" />
          <stop offset="80%" stopColor="#6B3A28" />
          <stop offset="100%" stopColor="#3A1E0E" />
        </radialGradient>
        <radialGradient id="dialFace" cx="42%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#8B2024" />
          <stop offset="60%" stopColor="#691A1E" />
          <stop offset="100%" stopColor="#2E0A0C" />
        </radialGradient>
        <linearGradient id="dialNeedle" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#F0D89A" />
          <stop offset="100%" stopColor="#8A6D33" />
        </linearGradient>
      </defs>
      <circle cx={cx} cy={cy} r={rRim} fill="url(#dialRim)" />
      <circle cx={cx} cy={cy} r={rFace} fill="url(#dialFace)" />
      <path d={arcPath(rZone, 0, 30)} fill="none" stroke="#2ECC71" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
      <path d={arcPath(rZone, 30, 60)} fill="none" stroke="#F1C40F" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
      <path d={arcPath(rZone, 60, 90)} fill="none" stroke="#C0392B" strokeWidth="8" strokeLinecap="round" opacity="0.85" />
      {ticks.map((tk, i) => (
        <line key={i} x1={tk.pOut.x} y1={tk.pOut.y} x2={tk.pIn.x} y2={tk.pIn.y} stroke={GOLD} strokeWidth={tk.major ? 2 : 1} opacity={tk.major ? 0.95 : 0.6} />
      ))}
      {[0, 30, 60, 90].map((v) => {
        const p = pt(rNum, angleFor(v));
        return <text key={v} x={p.x} y={p.y + 5} textAnchor="middle" fontSize="15" fontFamily="Georgia, serif" fill={goldBright} fontWeight="700">{v}</text>;
      })}
      <g transform={`rotate(${needleAngle} ${cx} ${cy})`}>
        <path d={`M ${cx} ${cy - rTip} L ${cx + 3} ${cy + 6} L ${cx} ${cy + 12} L ${cx - 3} ${cy + 6} Z`} fill="url(#dialNeedle)" stroke="#5C3522" strokeWidth="0.5" />
      </g>
      <circle cx={cx} cy={cy} r="5" fill="#3E2410" stroke={goldBright} strokeWidth="1" />
      <text x={cx} y={cy + 96} textAnchor="middle" fontSize="16" fontFamily="Georgia, serif" fill={goldBright} fontWeight="700">{value} / 90</text>
    </svg>
  );
}

const AnalysisShareCard = forwardRef(function AnalysisShareCard({ result, expertOpinion, whyVerdict }, ref) {
  const { t } = useTranslation();
  const { lang } = useLanguage();

  const truthful = result.truth_score >= 50;
  const verdict = truthful ? t("results.likelyTruthful") : t("results.likelyDeceitful");
  const accent = truthful ? "#10b981" : "#f43f5e";
  const goldBright = "#E8C87A";
  const summary = (result.summary || "").slice(0, 160);
  const why = whyVerdict && typeof whyVerdict === "object" ? whyVerdict : null;
  const keyReasons = Array.isArray(why?.keyReasons) ? why.keyReasons.slice(0, 4) : [];

  return (
    <div ref={ref} style={{ width: 1080, minHeight: 1080, display: "flex", flexDirection: "column", gap: 36, padding: 72, boxSizing: "border-box", background: "linear-gradient(160deg, #1e1b4b 0%, #4c1d95 55%, #831843 100%)", fontFamily: "ui-sans-serif, system-ui, -apple-system, sans-serif", color: "#ffffff" }}>
      {/* Brand */}
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <img src={LOGO} alt="Lies Buster" crossOrigin="anonymous" style={{ width: 72, height: 72, borderRadius: 18, objectFit: "cover", background: "rgba(255,255,255,0.08)" }} />
        <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>Lies Buster</span>
      </div>

      {/* Verdict */}
      <div>
        <p style={{ fontSize: 24, opacity: 0.7, margin: 0, letterSpacing: 2, textTransform: "uppercase" }}>{t("ig.assessment")}</p>
        <h1 style={{ fontSize: 84, fontWeight: 800, margin: "10px 0 0", lineHeight: 1.05, color: accent }}>{verdict}</h1>
      </div>

      {/* Deceit dial + score split */}
      <div style={{ display: "flex", alignItems: "center", gap: 40 }}>
        <DeceitDial deceitScore={result.deceit_score} goldBright={goldBright} />
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, fontWeight: 600, marginBottom: 12 }}>
            <span>{t("ig.truthful")} {result.truth_score}%</span>
            <span style={{ color: "#fda4af" }}>{t("ig.deceitful")} {result.deceit_score}%</span>
          </div>
          <div style={{ height: 24, borderRadius: 999, overflow: "hidden", display: "flex", background: "rgba(255,255,255,0.15)" }}>
            <div style={{ width: `${result.truth_score}%`, background: "#10b981" }} />
            <div style={{ width: `${result.deceit_score}%`, background: "#f43f5e" }} />
          </div>
          <p style={{ fontSize: 24, opacity: 0.8, margin: "24px 0 0", lineHeight: 1.5 }}>{summary}</p>
        </div>
      </div>

      {/* Expert opinion */}
      {expertOpinion && (
        <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 20, padding: 32, border: "1px solid rgba(255,255,255,0.12)" }}>
          <p style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: 1.5, textTransform: "uppercase", color: goldBright }}>{t("expert.label")}</p>
          <p style={{ fontSize: 27, lineHeight: 1.5, margin: "14px 0 0", opacity: 0.95 }}>{String(expertOpinion).slice(0, 900)}</p>
        </div>
      )}

      {/* Why this verdict */}
      {why && why.explanation && (
        <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 20, padding: 32, border: "1px solid rgba(255,255,255,0.12)" }}>
          <p style={{ fontSize: 24, fontWeight: 700, margin: 0, letterSpacing: 1.5, textTransform: "uppercase", color: goldBright }}>{t("why.title")}</p>
          <p style={{ fontSize: 27, lineHeight: 1.5, margin: "14px 0 0", opacity: 0.95, whiteSpace: "pre-wrap" }}>{String(why.explanation).slice(0, 900)}</p>
          {keyReasons.length > 0 && (
            <>
              <p style={{ fontSize: 22, fontWeight: 700, margin: "22px 0 10px", letterSpacing: 1.5, textTransform: "uppercase", color: goldBright }}>{t("why.keyReasons")}</p>
              <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 12 }}>
                {keyReasons.map((r, i) => (
                  <li key={i} style={{ display: "flex", gap: 14, fontSize: 25, lineHeight: 1.45, opacity: 0.92 }}>
                    <span style={{ marginTop: 12, width: 12, height: 12, borderRadius: 999, background: goldBright, flexShrink: 0 }} />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}

      {/* Footer */}
      <div style={{ marginTop: "auto", display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1px solid rgba(255,255,255,0.18)", paddingTop: 28 }}>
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