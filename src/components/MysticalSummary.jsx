import React from "react";
import localize from "@/lib/i18n/localize";
import { Sparkles } from "lucide-react";
import { generateMysticalSummary } from "@/lib/synastryInterpretations";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

function Section({ title, lines, directional, youName, themName }) {
  if (!lines.length) return null;
  return localize(
    <div className="mb-5 last:mb-0">
      <p
        className="text-[11px] font-semibold mb-3 uppercase text-center"
        style={{ fontFamily: SERIF, color: MUTE, letterSpacing: "0.12em" }}
      >
        ✦ {title} ✦
      </p>
      <div className="space-y-3">
        {lines.map((item, i) => (
          <div key={i} className="pl-3 border-l-2" style={{ borderColor: `${GOLD}50` }}>
            <p className="text-sm font-semibold mb-0.5" style={{ fontFamily: SERIF, color: INK }}>
              {item.label}
            </p>
            {directional && item.planetA && (
              <p className="text-[11px] sm:text-[10px] italic mb-0.5" style={{ fontFamily: SERIF, color: MUTE }}>
                ({youName}'s {item.planetA} → {themName}'s {item.planetB})
              </p>
            )}
            <p className="text-[14px] sm:text-[13px] italic leading-relaxed" style={{ fontFamily: SERIF, color: MUTE }}>
              {item.interpretation}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MysticalSummary({ chartData, youName = "You", themName = "Them" }) {
  const { lang } = useLanguage();
  const summary = generateMysticalSummary(chartData, lang);
  if (!summary) return null;

  const { aspectLines, nodeVertexLines, yourOverlays, theirOverlays } = summary;

  return localize(
    <div
      className="mt-4 rounded-2xl p-4 sm:p-8 relative overflow-hidden"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
      }}
    >
      <div className="absolute top-3 right-4 text-xl select-none" style={{ color: GOLD, opacity: 0.4 }}>✦</div>
      <div className="absolute top-3 left-4 text-xl select-none" style={{ color: GOLD, opacity: 0.4 }}>✦</div>

      <div className="flex items-center justify-center gap-2 mb-5">
        <Sparkles className="w-4 h-4" style={{ color: GOLD }} />
        <h3 className="text-lg font-semibold" style={{ fontFamily: SERIF, color: INK }}>
          The Celestial Dialogue
        </h3>
        <Sparkles className="w-4 h-4" style={{ color: GOLD }} />
      </div>
      <p
        className="text-[12px] italic text-center mb-6 max-w-md mx-auto leading-relaxed"
        style={{ fontFamily: SERIF, color: MUTE }}
      >
        Where thy planets fall in their houses, and theirs in thine, the stars speak of how thy two energies meet, clash, and complement.
      </p>

      <Section title="The Aspects Between You" lines={aspectLines} directional youName={youName} themName={themName} />
      {nodeVertexLines.length > 0 && (
        <Section title="Destiny's Threads — Nodes & Vertex" lines={nodeVertexLines} directional youName={youName} themName={themName} />
      )}
      <Section title="Thy Light in Their Houses" lines={yourOverlays} />
      <Section title="Their Light in Thy Houses" lines={theirOverlays} />
    </div>
  );
}