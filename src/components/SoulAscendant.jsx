import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import localize from "@/lib/i18n/localize";
import { Loader2 } from "lucide-react";
import { zodiacName } from "@/lib/soulI18n";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2a2236";
const MUTE = "#6a5e7a";
const SILVER_DEEP = "#9a93b0";
const SEAL = "#5a4a7a";
const SHIMMER_BG = "linear-gradient(110deg, #e8e6f0 0%, #f4f2fa 20%, #ffffff 40%, #cfc8e0 50%, #ffffff 60%, #f4f2fa 80%, #e8e6f0 100%)";

const ZODIAC_GLYPH = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋", Leo: "♌", Virgo: "♍",
  Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓"
};

export default function SoulAscendant({ natal, draconic }) {
  const { lang } = useLanguage();
  const [text, setText] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const natalAsc = natal?.angles?.Ascendant;
  const dracAsc = draconic?.angles?.Ascendant;

  useEffect(() => {
    if (!natalAsc || !dracAsc) return;
    let cancelled = false;
    setLoading(true);
    setError("");

    const prompt = `You are a soulful astrologer interpreting the Ascendant (the rising sign — the mask, first impression, and way the soul meets the world).
A person has:
- Natal Ascendant in ${natalAsc.sign} (${natalAsc.degree}°) — the personality's rising mask in this lifetime.
- Draconic Ascendant in ${dracAsc.sign} (${dracAsc.degree}°) — the soul's original rising identity, with the North Node anchored at 0° Aries.
Write 3-4 sentences explaining the shift from the natal Ascendant to the draconic Ascendant: what the personality projects consciously versus the soul's deeper rising essence, and the karmic invitation in that difference. Use the phrasing pattern: "Your natal Ascendant in ${natalAsc.sign} ... but your draconic Ascendant in ${dracAsc.sign} means ...".
Tone: warm, insightful, poetic yet grounded. Address the reader directly as "you".
Write entirely in ${lang === "it" ? "Italian" : "English"}.`;

    base44.integrations.Core
      .InvokeLLM({ prompt })
      .then((res) => {
        if (cancelled) return;
        setText(typeof res === "string" ? res : res.text || "");
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message || "error");
        setLoading(false);
      });

    return () => { cancelled = true; };
  }, [natalAsc, dracAsc, lang]);

  if (!natalAsc || !dracAsc) return null;

  return localize(
    <div
      className="mt-6 p-5 sm:p-6 rounded-2xl animate-soul-shimmer"
      style={{
        background: SHIMMER_BG,
        backgroundSize: "200% 100%",
        boxShadow: "0 4px 24px rgba(70,60,100,0.12), inset 0 1px 0 rgba(255,255,255,0.55)"
      }}
    >
      <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK, textShadow: "0 1px 1px rgba(255,255,255,0.6)" }}>
        {lang === "it" ? "I Due Ascendenti" : "The Two Ascendants"}
      </h3>
      <p className="text-xs italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
        {lang === "it"
          ? "La maschera che indossi e l'identità che la tua anima portava originariamente"
          : "The mask you wear and the identity your soul originally carried"}
      </p>

      <div className="flex items-center justify-center gap-3 sm:gap-6 mb-4 flex-wrap">
        <div className="text-center px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.55)", border: `1px solid ${SILVER_DEEP}40` }}>
          <p className="text-[10px] uppercase tracking-wider mb-1" style={{ color: MUTE }}>
            {lang === "it" ? "Natale" : "Natal"}
          </p>
          <p className="text-2xl mb-1" style={{ color: INK }}>{ZODIAC_GLYPH[natalAsc.sign] || ""}</p>
          <p className="text-sm font-semibold" style={{ fontFamily: SERIF, color: INK }}>{zodiacName(natalAsc.sign, lang)}</p>
          <p className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>{natalAsc.degree}°</p>
        </div>

        <span className="text-xl" style={{ color: SILVER_DEEP }}>→</span>

        <div className="text-center px-4 py-3 rounded-xl" style={{ background: "rgba(255,255,255,0.55)", border: `1px solid ${SILVER_DEEP}40` }}>
          <p className="text-[10px] uppercase tracking-wider mb-1" style={{ color: MUTE }}>
            {lang === "it" ? "Draconico" : "Draconic"}
          </p>
          <p className="text-2xl mb-1" style={{ color: SEAL }}>{ZODIAC_GLYPH[dracAsc.sign] || ""}</p>
          <p className="text-sm font-semibold" style={{ fontFamily: SERIF, color: SEAL }}>{zodiacName(dracAsc.sign, lang)}</p>
          <p className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>{dracAsc.degree}°</p>
        </div>
      </div>

      {loading && (
        <div className="flex items-center justify-center py-3 gap-2">
          <Loader2 className="w-4 h-4 animate-spin" style={{ color: SILVER_DEEP }} />
          <span className="text-xs italic" style={{ fontFamily: SERIF, color: MUTE }}>
            {lang === "it" ? "Rivelazione dell'ascendente…" : "Revealing the ascendant…"}
          </span>
        </div>
      )}

      {!loading && text && (
        <p className="text-[13px] leading-relaxed text-center max-w-2xl mx-auto" style={{ fontFamily: SERIF, color: INK }}>
          {text}
        </p>
      )}

      {!loading && error && (
        <p className="text-xs italic text-center" style={{ fontFamily: SERIF, color: MUTE }}>{error}</p>
      )}
    </div>
  );
}