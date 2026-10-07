import React, { useState, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Instagram, Facebook, Loader2 } from "lucide-react";
import html2canvas from "html2canvas";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const THEMES = {
  astro: { bg: "linear-gradient(160deg, #1e1b4b 0%, #4c1d95 55%, #831843 100%)", accent: "#c5a059", glyph: "✦" },
  fullmoon: { bg: "linear-gradient(160deg, #1a2233 0%, #2e3a52 55%, #5a6a8a 100%)", accent: "#d8d4e4", glyph: "☾" },
  twinflames: { bg: "linear-gradient(160deg, #2a1a3a 0%, #5a2a6b 55%, #831843 100%)", accent: "#c5a059", glyph: "❦" },
  soul: { bg: "linear-gradient(160deg, #2a2236 0%, #5a4a7a 55%, #9a93b0 100%)", accent: "#d8d4e4", glyph: "☯" },
};

export default function ReadingShare({ title, text, theme = "astro" }) {
  const { lang } = useLanguage();
  const cardRef = useRef(null);
  const [igBusy, setIgBusy] = useState(false);
  const [fbBusy, setFbBusy] = useState(false);
  const [hint, setHint] = useState("");

  const palette = THEMES[theme] || THEMES.astro;
  const shareText = `${title}\n\n${(text || "").slice(0, 600)}\n\n— via Lies Buster`;
  const shareUrl = typeof window !== "undefined" ? window.location.href : "";

  const buildImage = async () => {
    const node = cardRef.current;
    const canvas = await html2canvas(node, { scale: 1, backgroundColor: null, useCORS: true });
    const blob = await new Promise((res) => canvas.toBlob(res, "image/png"));
    return new File([blob], "lies-buster-reading.png", { type: "image/png" });
  };

  const shareIg = async () => {
    setIgBusy(true);
    setHint("");
    try {
      const file = await buildImage();
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({ files: [file], text: shareText, title });
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement("a");
        a.href = url;
        a.download = "lies-buster-reading.png";
        a.click();
        URL.revokeObjectURL(url);
        window.open("https://www.instagram.com/", "_blank", "noopener");
        setHint(lang === "it" ? "Immagine salvata — condividila su Instagram." : "Image saved — share it on Instagram.");
      }
    } catch (e) {
      // user cancelled or error
    }
    setIgBusy(false);
  };

  const shareFb = async () => {
    setFbBusy(true);
    try {
      const url = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}&quote=${encodeURIComponent(shareText)}`;
      window.open(url, "_blank", "noopener,noreferrer,width=600,height=600");
    } catch (e) {
      // ignore
    }
    setFbBusy(false);
  };

  const preview = (text || "").slice(0, 900);

  return localize(
    <>
      <div className="flex justify-center items-center gap-2">
        <Button variant="outline" size="sm" onClick={shareIg} disabled={igBusy} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
          {igBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Instagram className="w-3.5 h-3.5" />}
          {igBusy ? (lang === "it" ? "Preparo…" : "Preparing…") : (lang === "it" ? "Condividi" : "Share")}
        </Button>
        <Button variant="outline" size="sm" onClick={shareFb} disabled={fbBusy} className="rounded-full border-slate-200 text-slate-600 hover:text-slate-900 h-8 px-3 text-xs gap-1.5">
          {fbBusy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Facebook className="w-3.5 h-3.5" />}
          {lang === "it" ? "Condividi" : "Share"}
        </Button>
      </div>
      {hint && <p className="text-center text-xs text-slate-500 mt-1.5">{hint}</p>}

      {/* Offscreen shareable card — 1080x1080 for Instagram */}
      <div style={{ position: "fixed", left: "-99999px", top: 0 }} aria-hidden="true">
        <div ref={cardRef} style={{ width: 1080, height: 1080, display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 80, boxSizing: "border-box", background: palette.bg, fontFamily: "Georgia, 'Times New Roman', serif", color: "#ffffff" }}>
          {/* Brand */}
          <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
            <div style={{ width: 64, height: 64, borderRadius: 18, background: "rgba(255,255,255,0.12)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, color: palette.accent }}>{palette.glyph}</div>
            <span style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.5 }}>Lies Buster</span>
          </div>

          {/* Title + reading */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center" }}>
            <p style={{ fontSize: 26, opacity: 0.7, margin: 0, letterSpacing: 2, textTransform: "uppercase" }}>{palette.glyph}</p>
            <h1 style={{ fontSize: 56, fontWeight: 800, margin: "12px 0 28px", lineHeight: 1.1, color: palette.accent }}>{title}</h1>
            <p style={{ fontSize: 26, opacity: 0.85, margin: 0, lineHeight: 1.55, whiteSpace: "pre-wrap" }}>{preview}</p>
          </div>

          {/* Footer */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", borderTop: "1px solid rgba(255,255,255,0.18)", paddingTop: 28 }}>
            <span style={{ fontSize: 24, fontWeight: 600 }}>{lang === "it" ? "Le tue stelle, decifrate" : "Your stars, decoded"}</span>
            <span style={{ fontSize: 22, opacity: 0.7 }}>liesbuster.com</span>
          </div>
        </div>
      </div>
    </>
  );
}