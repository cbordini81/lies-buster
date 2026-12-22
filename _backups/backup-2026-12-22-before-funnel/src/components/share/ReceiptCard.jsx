import React, { forwardRef } from "react";
import { LOGO_URL } from "@/components/BrandMark";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { moveQuestion, moveTitle, pickMove } from "@/lib/moveQuestions";

// The receipt: the card that goes back into the chat.
//
// Every other app keeps its answer on your own screen. This one is made to be
// sent back — a single picture that carries the score, the two strongest markers
// and the app's own mark, so the person who sent the message can see what it
// read as. Rendered offscreen at a fixed 1080 wide and photographed by
// buildShareImage when the person taps Send.
const ReceiptCard = forwardRef(function ReceiptCard({ text, result }, ref) {
  const score = typeof result?.deceit_score === "number" ? Math.round(result.deceit_score) : 0;
  const markers = (result?.parameters || [])
    .filter((p) => p.triggered && p.name)
    .sort((a, b) => (b.count || 0) - (a.count || 0))
    .slice(0, 3);
  const quote = String(text || "").replace(/\s+/g, " ").trim().slice(0, 220);
  // The move and its question travel with the picture. This is the part that
  // has never been handed to anyone: the person who wrote the message receives
  // their own words with the move named on them, and the one question the
  // message cannot answer.
  const { lang } = useLanguage();
  const move = pickMove(result?.parameters);
  const moveName = moveTitle(move, lang);
  const moveAsk = moveQuestion(move, lang);

  return (
    <div
      ref={ref}
      style={{ width: 1080, height: 1350, background: "#0a0a0a", color: "#f5f5f5", position: "relative", overflow: "hidden" }}
    >
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 22%, rgba(220,178,100,0.16), transparent 62%)" }} />
      <div style={{ position: "absolute", inset: 28, border: "1px solid rgba(249,231,174,0.35)", borderRadius: 40 }} />

      <div style={{ position: "relative", padding: "76px 84px", height: "100%", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
          <img src={LOGO_URL} alt="" width={64} height={64} style={{ borderRadius: 16 }} />
          <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: "-0.01em", color: "#f5f5f5" }}>Lies Buster</span>
          <span style={{ marginLeft: "auto", fontSize: 22, letterSpacing: "0.34em", color: "rgba(249,231,174,0.75)" }}>RECEIPT</span>
        </div>

        <p style={{ marginTop: 74, fontSize: 40, lineHeight: 1.42, color: "#e8e8e8", fontStyle: "italic" }}>
          “{quote}{String(text || "").trim().length > 220 ? "…" : ""}”
        </p>

        {moveName && (
          <div style={{ marginTop: 40, borderLeft: "5px solid #dcb264", paddingLeft: 28 }}>
            <p style={{ fontSize: 20, letterSpacing: "0.26em", color: "rgba(249,231,174,0.85)" }}>
              {lang === "it" ? "LA MOSSA" : lang === "es" ? "LA JUGADA" : "THE MOVE"}
            </p>
            <p style={{ marginTop: 10, fontSize: 44, fontWeight: 700, lineHeight: 1.16, color: "#f9e7ae" }}>
              {moveName}
            </p>
            {moveAsk && (
              <p style={{ marginTop: 16, fontSize: 26, lineHeight: 1.38, color: "#ededed" }}>
                “{moveAsk}”
              </p>
            )}
          </div>
        )}

        <div style={{ marginTop: "auto", display: "flex", alignItems: "center", gap: 44 }}>
          <div style={{ position: "relative", width: 250, height: 250, flexShrink: 0 }}>
            <svg viewBox="0 0 250 250" width="250" height="250" style={{ position: "absolute", inset: 0, transform: "rotate(-90deg)" }}>
              <circle cx="125" cy="125" r="108" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="12" />
              <circle
                cx="125" cy="125" r="108" fill="none" stroke="#dcb264" strokeWidth="12" strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 108}
                strokeDashoffset={2 * Math.PI * 108 * (1 - Math.min(1, Math.max(0, score / 100)))}
              />
            </svg>
            <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 104, fontWeight: 800, lineHeight: 1, color: "#f9e7ae" }}>{score}</span>
              <span style={{ fontSize: 20, letterSpacing: "0.22em", color: "rgba(245,245,245,0.6)" }}>OF 100</span>
            </div>
          </div>

          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 24, letterSpacing: "0.18em", color: "rgba(249,231,174,0.8)" }}>
              {result?.triggeredCount ?? 0}{" "}
              {result?.total ?? result?.parameters?.length ? `OF ${result?.total ?? result?.parameters?.length} ` : ""}MARKERS
            </p>
            <div style={{ marginTop: 22, display: "flex", flexDirection: "column", gap: 16 }}>
              {markers.map((m) => (
                <div key={m.number} style={{ fontSize: 24, lineHeight: 1.35, color: "#d8d8d8" }}>
                  <span style={{ color: "#dcb264" }}>#{m.number}</span> {m.name}
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ marginTop: 56, display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: "1px solid rgba(255,255,255,0.12)", paddingTop: 26 }}>
          <span style={{ fontSize: 22, color: "rgba(245,245,245,0.55)" }}>Read by Lies Buster</span>
          <span style={{ fontSize: 22, color: "rgba(249,231,174,0.85)" }}>liesbuster.com</span>
        </div>
      </div>
    </div>
  );
});

export default ReceiptCard;