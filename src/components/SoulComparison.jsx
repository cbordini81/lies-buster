import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import localize from "@/lib/i18n/localize";
import { Loader2 } from "lucide-react";
import { planetName, zodiacName } from "@/lib/soulI18n";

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

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇", NorthNode: "☊",
  Pallas: "⚶", Juno: "⚵", Amor: "♥", Destinn: "✦", Valentine: "❤", Karma: "♾"
};

export default function SoulComparison({ comparison }) {
  const { lang } = useLanguage();
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!comparison || comparison.length === 0) return;
    let cancelled = false;
    setLoading(true);
    setError("");

    const rows = comparison
      .map((r) => `- ${r.planet}: natal ${r.natalSign} (${r.natalDegree}°), draconic ${r.draconicSign} (${r.draconicDegree}°)`)
      .join("\n");

    const prompt = `You are a soulful astrologer interpreting the Draconic chart (the soul blueprint, North Node anchored at 0° Aries) against the Natal chart (the conscious personality expression at birth).
For each celestial body below, the natal sign (personality) and draconic sign (soul-level evolutionary intent) are given.
Write a 2-3 sentence interpretation for EACH body explaining what the shift from the natal sign to the draconic sign means at a soul level — the karmic lesson and the soul's deeper expression of that planetary energy. Use the example phrasing pattern: "Your natal [body] in [natal sign] ... but your draconic [body] in [draconic sign] means ...".
Tone: warm, insightful, poetic yet grounded. Address the reader directly as "you".
Write entirely in ${lang === "it" ? "Italian" : lang === "es" ? "Spanish" : "English"}.
Bodies:
${rows}`;

    base44.integrations.Core
      .InvokeLLM({
        prompt,
        response_json_schema: {
          type: "object",
          properties: {
            interpretations: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  planet: { type: "string" },
                  explanation: { type: "string" }
                }
              }
            }
          }
        }
      })
      .then((res) => {
        if (cancelled) return;
        setItems(res.interpretations || []);
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(e.message || "error");
        setLoading(false);
      });

    return () => { cancelled = true; };
  }, [comparison, lang]);

  if (loading) {
    return localize(
      <div className="flex items-center justify-center py-10 gap-2">
        <Loader2 className="w-4 h-4 animate-spin" style={{ color: SILVER_DEEP }} />
        <span className="text-xs italic" style={{ fontFamily: SERIF, color: MUTE }}>
          {lang === "it" ? "Lettura dell'anima in corso…" : lang === "es" ? "Leyendo las capas del alma…" : "Reading the soul layers…"}
        </span>
      </div>
    );
  }

  if (error || !items) return null;

  const byPlanet = {};
  items.forEach((it) => { byPlanet[it.planet] = it.explanation; });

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
        {lang === "it" ? "Dall'Anima alla Personalità" : "From Soul to Personality"}
      </h3>
      <p className="text-xs italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
        {lang === "it"
          ? "Cosa rivela ogni pianeta quando lo specchio dell'anima si posa sulla tua nascita"
          : "What each planet reveals when the soul's mirror falls upon your birth"}
      </p>

      <div className="space-y-3">
        {comparison.map((row) => {
          const text = byPlanet[row.planet];
          if (!text) return null;
          return (
            <div
              key={row.planet}
              className="p-4 rounded-xl"
              style={{ background: "rgba(255,255,255,0.55)", border: `1px solid ${SILVER_DEEP}40` }}
            >
              <div className="flex items-center gap-2 mb-2 flex-wrap">
                <span className="text-lg" style={{ color: SEAL }}>{PLANET_GLYPH[row.planet] || ""}</span>
                <span className="text-sm font-semibold" style={{ fontFamily: SERIF, color: INK }}>{planetName(row.planet, lang)}</span>
                <span className="text-xs" style={{ fontFamily: SERIF, color: MUTE }}>·</span>
                <span className="text-xs" style={{ fontFamily: SERIF, color: INK }}>
                  <span className="mr-0.5">{ZODIAC_GLYPH[row.natalSign] || ""}</span>{zodiacName(row.natalSign, lang)}
                </span>
                <span className="text-xs" style={{ color: SILVER_DEEP }}>→</span>
                <span className="text-xs" style={{ fontFamily: SERIF, color: SEAL }}>
                  <span className="mr-0.5">{ZODIAC_GLYPH[row.draconicSign] || ""}</span>{zodiacName(row.draconicSign, lang)}
                </span>
              </div>
              <p className="text-[13px] leading-relaxed" style={{ fontFamily: SERIF, color: INK }}>
                {text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}