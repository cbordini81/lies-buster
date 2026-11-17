import React from "react";
import localize from "@/lib/i18n/localize";
import { Sparkles } from "lucide-react";
import { generateMysticalSummary } from "@/lib/synastryInterpretations";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { bodyName, aspectName } from "@/lib/astroLabels";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

// The panel's own words. The interpretations themselves come from the
// synastry library, already written in the reader's language.
const TEXT = {
  en: {
    title: "The Celestial Dialogue",
    intro: "Where thy planets fall in their houses, and theirs in thine, the stars speak of how thy two energies meet, clash, and complement.",
    aspects: "The Aspects Between You",
    threads: "Destiny's Threads — Nodes & Vertex",
    yourLight: "Thy Light in Their Houses",
    theirLight: "Their Light in Thy Houses",
    directional: (youName, themName, a, b) => `(${youName}'s ${a} → ${themName}'s ${b})`,
    overlay: (body, house, whose) => `${body} in ${whose}'s house ${house}`,
  },
  it: {
    title: "Il Dialogo Celeste",
    intro: "Dove i tuoi pianeti cadono nelle loro case, e i loro nelle tue, le stelle parlano di come le vostre due energie si incontrano, si scontrano e si completano.",
    aspects: "Gli Aspetti tra Voi",
    threads: "I Fili del Destino — Nodi e Vertice",
    yourLight: "La Tua Luce nelle Loro Case",
    theirLight: "La Loro Luce nelle Tue Case",
    directional: (youName, themName, a, b) => `(${a} di ${youName} → ${b} di ${themName})`,
    overlay: (body, house, whose) => `${body} nella ${house}ª casa di ${whose}`,
  },
  es: {
    title: "El Diálogo Celeste",
    intro: "Donde tus planetas caen en sus casas, y los suyos en las tuyas, las estrellas hablan de cómo vuestras dos energías se encuentran, chocan y se complementan.",
    aspects: "Los Aspectos entre Ustedes",
    threads: "Los Hilos del Destino — Nodos y Vértice",
    yourLight: "Tu Luz en Sus Casas",
    theirLight: "Su Luz en Tus Casas",
    directional: (youName, themName, a, b) => `(${a} de ${youName} → ${b} de ${themName})`,
    overlay: (body, house, whose) => `${body} en la casa ${house} de ${whose}`,
  },
};

function Section({ title, lines, directional, youName, themName, labelOf, dirLine }) {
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
              {labelOf(item)}
            </p>
            {directional && item.bodyA && (
              <p className="text-[11px] sm:text-[10px] italic mb-0.5" style={{ fontFamily: SERIF, color: MUTE }}>
                {dirLine(item)}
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
  const T = TEXT[lang] || TEXT.en;
  const summary = generateMysticalSummary(chartData, lang);
  if (!summary) return null;

  const { aspectLines, nodeVertexLines, yourOverlays, theirOverlays } = summary;

  // English keeps the labels the library composed; the other languages name
  // the bodies and the aspect in their own words.
  const aspectLabel = (item) =>
    lang === "en"
      ? item.label
      : `${bodyName(item.bodyA, lang)} ${aspectName(item.aspect, lang)} ${bodyName(item.bodyB, lang)}`;
  const dirLine = (item) =>
    T.directional(
      youName,
      themName,
      lang === "en" ? item.planetA : bodyName(item.bodyA, lang),
      lang === "en" ? item.planetB : bodyName(item.bodyB, lang),
    );
  const overlayLabel = (whose) => (item) =>
    lang === "en" ? item.label : T.overlay(bodyName(item.planet, lang), item.house, whose);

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
          {T.title}
        </h3>
        <Sparkles className="w-4 h-4" style={{ color: GOLD }} />
      </div>
      <p
        className="text-[12px] italic text-center mb-6 max-w-md mx-auto leading-relaxed"
        style={{ fontFamily: SERIF, color: MUTE }}
      >
        {T.intro}
      </p>

      <Section title={T.aspects} lines={aspectLines} directional youName={youName} themName={themName} labelOf={aspectLabel} dirLine={dirLine} />
      {nodeVertexLines.length > 0 && (
        <Section title={T.threads} lines={nodeVertexLines} directional youName={youName} themName={themName} labelOf={aspectLabel} dirLine={dirLine} />
      )}
      <Section title={T.yourLight} lines={yourOverlays} labelOf={overlayLabel(themName)} dirLine={dirLine} />
      <Section title={T.theirLight} lines={theirOverlays} labelOf={overlayLabel(youName)} dirLine={dirLine} />
    </div>
  );
}