import React, { forwardRef } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const THEMES = {
  astro: { bg: "linear-gradient(160deg, #1e1b4b 0%, #4c1d95 55%, #831843 100%)", accent: "#c5a059", glyph: "✦" },
  // Dailies wears its own Candy Confetti colours rather than the Astro night
  // sky, and speaks in its own words: the brief never talks about stars.
  candy: {
    bg: "linear-gradient(160deg, #7b1d4a 0%, #a9295a 55%, #ff7aa2 100%)",
    accent: "#ffd0e0",
    glyph: "✦",
    tagline: { en: "Today, in plain words", it: "Oggi, in parole semplici", es: "Hoy, en palabras claras" },
  },
  fullmoon: { bg: "linear-gradient(160deg, #1a2233 0%, #2e3a52 55%, #5a6a8a 100%)", accent: "#d8d4e4", glyph: "☾" },
  twinflames: { bg: "linear-gradient(160deg, #2a1a3a 0%, #5a2a6b 55%, #831843 100%)", accent: "#c5a059", glyph: "❦" },
  soul: { bg: "linear-gradient(160deg, #2a2236 0%, #5a4a7a 55%, #9a93b0 100%)", accent: "#d8d4e4", glyph: "☯" },
};

const LOGO = "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/781f757b7_davinci__image1__i_want_actual_binary_code_to_show_through3.png";

// The card carries every word: a reading runs well past a headline, and a shared
// picture whose last paragraph is missing is worse than a taller picture. So the
// card starts square and grows downwards, and a long brief steps the body down a
// size or two so it keeps its proportions while still holding all of the text.
//
// The text block below grows from its own content and is never allowed to
// shrink (basis auto, shrink 0), which is the one thing that makes the promise
// above true in every engine: the card's box can only ever be taller than its
// words, never shorter, so no line can be pushed outside the card or outside
// the picture taken of it. The footer is held at the bottom by that growth
// rather than by space-between, which measures the same on short briefs.
function bodyType(length) {
  if (length <= 900) return { fontSize: 26, lineHeight: 1.55 };
  if (length <= 1500) return { fontSize: 23, lineHeight: 1.5 };
  if (length <= 2400) return { fontSize: 20, lineHeight: 1.46 };
  return { fontSize: 17, lineHeight: 1.42 };
}

const ReadingShareCard = forwardRef(function ReadingShareCard({ title, text, theme }, ref) {
  const { lang } = useLanguage();
  const palette = THEMES[theme] || THEMES.astro;
  const body = bodyType((text || "").length);
  return (
    <div ref={ref} style={{ width: 1080, minHeight: 1080, display: "flex", flexDirection: "column", padding: 80, boxSizing: "border-box", background: palette.bg, fontFamily: "Georgia, 'Times New Roman', serif", color: "#ffffff" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <img src={LOGO} alt="Lies Buster" crossOrigin="anonymous" style={{ width: 72, height: 72, borderRadius: 18, objectFit: "cover", background: "rgba(255,255,255,0.08)" }} />
        <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>Lies Buster</span>
      </div>
      <div style={{ flex: "1 0 auto", display: "flex", flexDirection: "column", justifyContent: "center", paddingTop: 40, paddingBottom: 40 }}>
        <p style={{ fontSize: 26, opacity: 0.7, margin: 0, letterSpacing: 2, textTransform: "uppercase", color: palette.accent }}>{palette.glyph}</p>
        <h1 style={{ fontSize: 56, fontWeight: 800, margin: "12px 0 28px", lineHeight: 1.1, color: palette.accent }}>{title}</h1>
        <p style={{ fontSize: body.fontSize, opacity: 0.85, margin: 0, lineHeight: body.lineHeight, whiteSpace: "pre-wrap" }}>{text}</p>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1px solid rgba(255,255,255,0.18)", paddingTop: 28 }}>
        <span style={{ fontSize: 24, fontWeight: 600 }}>
          {palette.tagline ? palette.tagline[lang] || palette.tagline.en : lang === "it" ? "Le tue stelle, decifrate" : "Your stars, decoded"}
        </span>
        <span style={{ fontSize: 22, opacity: 0.7 }}>Lies Buster</span>
      </div>
    </div>
  );
});
export default ReadingShareCard;