import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Sparkles, HelpCircle, Printer, Share2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import CityScroll from "@/components/CityScroll";
import PlaceInput from "@/components/PlaceInput";
import FireFlame from "@/components/FireFlame";
import AmbientMusic from "@/components/AmbientMusic";
import CompositeAspects from "@/components/CompositeAspects";
import CompositeChartWheel from "@/components/CompositeChartWheel";
import KarmicAspects from "@/components/KarmicAspects";
import KarmicChartWheel from "@/components/KarmicChartWheel";
import KarmicGlossary from "@/components/KarmicGlossary";
import { useToast } from "@/components/ui/use-toast";
import { printTwinFlamesReading } from "@/lib/twinFlamesPrint";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b1a3a";
const MUTE = "#7a6b8b";
const GOLD = "#c5a059";
const PARCHMENT = "#f0eaf5";
const PARCHMENT_SHADOW = "#d3c8e0";
const SEAL = "#5a2a6b";
const ZODIAC = ["Aries","Taurus","Gemini","Cancer","Leo","Virgo","Libra","Scorpio","Sagittarius","Capricorn","Aquarius","Pisces"];

function FieldRow({ letter, label, children }) {
  return localize(
    <div className="flex items-start gap-3">
      <div
        className="w-8 h-8 rounded shrink-0 flex items-center justify-center text-sm font-bold mt-0.5"
        style={{
          fontFamily: SERIF,
          background: `linear-gradient(135deg, ${GOLD}, #a8843e)`,
          color: "#fff",
          boxShadow: "inset 0 1px 2px rgba(255,255,255,0.4), 0 1px 2px rgba(0,0,0,0.2)",
          border: "1px solid #8b6f2e",
        }}
      >
        {letter}
      </div>
      <div className="flex-1 min-w-0">
        <label className="block text-[11px] font-medium mb-1 tracking-wide" style={{ fontFamily: SERIF, color: MUTE }}>
          {label}
        </label>
        {children}
      </div>
    </div>
  );
}

const inputClass = "w-full px-0 py-1 bg-transparent border-0 border-b focus:outline-none text-[15px] placeholder:text-[#b8a7c8] transition-colors";
const inputStyle = { fontFamily: SERIF, color: INK, borderColor: "#c9b8d6" };

function isValidBirthDate(d) {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const dt = new Date(`${d}T00:00:00`);
  if (isNaN(dt.getTime())) return false;
  const year = parseInt(d.slice(0, 4), 10);
  const now = new Date().getFullYear();
  return year >= 1900 && year <= now;
}

export default function TwinFlames() {
  const { lang, t } = useLanguage();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("");
  const [birthPlace, setBirthPlace] = useState("");
  const [youCoords, setYouCoords] = useState(null);
  const [theirName, setTheirName] = useState("");
  const [theirBirthDate, setTheirBirthDate] = useState("");
  const [theirBirthTime, setTheirBirthTime] = useState("");
  const [theirBirthPlace, setTheirBirthPlace] = useState("");
  const [theirCoords, setTheirCoords] = useState(null);
  const [reading, setReading] = useState("");
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [readingMode, setReadingMode] = useState("karmic");
  const [showCompositeInfo, setShowCompositeInfo] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    base44.auth.me().then((u) => setName(displayName(u))).catch(() => {});
  }, []);

  const canSubmit = isValidBirthDate(birthDate) && isValidBirthDate(theirBirthDate) && youCoords && theirCoords;

  const generate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setReading("");
    setChartData(null);
    try {
      let chartData = null;
      try {
        const chartRes = await base44.functions.invoke("twin-flames", {
          you: {
            name, date: birthDate, time: birthTime, place: birthPlace,
            ...(youCoords ? { lat: youCoords.lat, lon: youCoords.lon, timezone: youCoords.timezone } : {}),
          },
          them: {
            name: theirName, date: theirBirthDate, time: theirBirthTime, place: theirBirthPlace,
            ...(theirCoords ? { lat: theirCoords.lat, lon: theirCoords.lon, timezone: theirCoords.timezone } : {}),
          },
        });
        chartData = chartRes.data;
      } catch (e) {
        // proceed without computed data
      }
      setChartData(chartData);

      const youLine = `${name || "The seeker"} was born on ${birthDate} at ${birthTime || "an unrecorded hour"} in ${birthPlace || "an unrecorded place"}.`;
      const themLine = `${theirName || "The other"} was born on ${theirBirthDate} at ${theirBirthTime || "an unrecorded hour"} in ${theirBirthPlace || "an unrecorded place"}.`;

      const fmtPoints = (points) =>
        Object.entries(points).map(([n, p]) => `${n} in ${p.sign} (${p.degree}°)`).join(", ");
      const fmtAspects = (aspects) =>
        aspects.map((a) => `${a.planetA} ${a.aspect} ${a.planetB} (orb ${a.orb}°)`).join(", ");

      let chartLine = "";
      let promptFocus = "";

      if (readingMode === "composite" && chartData?.composite) {
        chartLine = `\n\nCOMPOSITE CHART (midpoints of both natal charts — the relationship as a third entity):\nPlanets: ${fmtPoints(chartData.composite.planets)}\nAsteroids: ${fmtPoints(chartData.composite.asteroids)}\nAngles: ${fmtPoints(chartData.composite.angles)}\n\nINTERNAL COMPOSITE ASPECTS:\n${fmtAspects(chartData.composite.aspects)}\n\nUse these computed composite positions as the factual foundation. Name the specific signs, degrees, and aspects. Do not guess — use the computed ones.`;
        promptFocus = `Write a composite chart reading — the astrology of the relationship itself as a living third entity. The composite chart is built from the midpoints between two natal charts and reveals the nature, purpose, and destiny of the relationship as a whole. Focus on: the composite Sun (the core identity of the relationship), composite Moon (its emotional atmosphere), composite Venus and Mars (love and passion), composite Saturn (commitment and endurance), composite Ascendant (how the relationship appears to the world), composite MC (the relationship's calling), and the internal aspects between composite planets. Also speak of the karmic asteroids in composite — Karma, Valentino, Destiny, Juno, Vesta, Ceres, Pallas — and what they say about the relationship's soul contract. Use the computed composite positions to name each placement and aspect. `;
      } else if (chartData) {
        chartLine = `\n\nKARMIC CHART DATA:\n\nSEEKER'S KARMIC POINTS:\nPlanets: ${fmtPoints(chartData.you.planets)}\nAsteroids: ${fmtPoints(chartData.you.asteroids)}\nAngles: ${fmtPoints(chartData.you.angles)}\n\nTHE OTHER'S KARMIC POINTS:\nPlanets: ${fmtPoints(chartData.them.planets)}\nAsteroids: ${fmtPoints(chartData.them.asteroids)}\nAngles: ${fmtPoints(chartData.them.angles)}\n\nCROSS-CHART KARMIC ASPECTS:\n${fmtAspects(chartData.karmicAspects)}\n\nUse these computed positions as the factual foundation. Name the specific signs, degrees, and aspects. Do not guess — use the computed ones.`;
        promptFocus = `Write a karmic twin flame reading that explores the spiritual and karmic dimensions of this connection. Focus on: the Vertex points (fateful encounters), Moon aspects (emotional bond), Saturn's reciprocal aspects to personal planets (karmic lessons), the Nodes (past-life and future destiny), Asteroid Karma (karmic debts), Asteroid Valentino (romantic destiny), Asteroid Amour (the heart's true longing), Asteroid Psyche (the soul's wound and becoming), Asteroid Nessus (the dark tutor of obsession and the wound to be healed), Part of Fortune (mutual fortune), the Angles — Ascendant, IC, Descendant, MC (identity, roots, partnership, calling), Juno (commitment), Vesta (devotion), Ceres (nurturing), Pallas (wisdom), and Asteroid Destiny (shared purpose). Use the computed karmic chart positions to name each person's specific placements and the cross-chart aspects. Speak of how the Vertex, Nodes, Karma asteroid, and other karmic points interact between the two charts. `;
      }

      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a wise, compassionate karmic astrologer with a deep understanding of twin flame connections and soul contracts. ${youLine} ${themLine}${chartLine}\n\n${promptFocus}Address the seeker in the second person by name. Be compassionate, insightful, and grounded — never bleak. About 300 words. No disclaimers, no headings, one flowing passage. Use precise grammar: "your" is possessive (your chart, your Moon); when you mean "you are", always write "you are" or "you're" — never substitute "your" for "you are". ${lang === "it" ? "Write the ENTIRE reading in Italian." : ""}`,
      });
      setReading(typeof res === "string" ? res : String(res));
    } catch (e) {
      setReading("The veil grows thick and the stars are dim — return when the night has cleared, and ask again.");
    }
    setLoading(false);
  };

  const handleDownload = () => {
    printTwinFlamesReading({
      name, birthDate, birthTime, birthPlace,
      theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
      reading, chartData, mode: readingMode,
    });
  };

  const handleShare = async () => {
    const shareText = `Twin Flames — ${readingMode === "composite" ? "Composite Chart" : "Karmic"} Reading\n\n${reading}\n\n— via Lies Buster`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Twin Flames Reading", text: shareText });
      } else {
        await navigator.clipboard.writeText(shareText);
        toast({ title: "Copied", description: "Reading copied to clipboard — paste it anywhere." });
      }
    } catch (e) {
      // user cancelled or unsupported
    }
  };

  return localize(
    <div className="max-w-3xl mx-auto">
      <div
        className="relative rounded-2xl shadow-md"
        style={{
          background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
          boxShadow: "0 4px 24px rgba(60,40,80,0.15), inset 0 0 60px rgba(160,130,180,0.12)",
        }}
      >
        <div className="h-3 rounded-t-2xl" style={{ background: `linear-gradient(180deg, #c9b8d6, ${PARCHMENT})` }} />

        <div className="px-6 sm:px-10 py-8">
          <div className="flex items-center justify-center gap-3 mb-2">
            <FireFlame size={52} />
            <h2 className="text-2xl font-semibold tracking-tight text-center" style={{ fontFamily: SERIF, color: INK }}>
              Twin Flames
            </h2>
            <FireFlame size={52} />
            <div className="ml-1"><AmbientMusic track="twinflames" tone="dark" /></div>
          </div>
          <p className="text-sm text-center italic mb-8 max-w-xl mx-auto leading-relaxed" style={{ fontFamily: SERIF, color: MUTE }}>
            The ultimate karmic astrology reading of the soul contract between two flames — the vertices, the nodes, the asteroids of karma and destiny, the angles that bind and so much more...a TRUE map of your joint divine path
          </p>

          <div className="relative grid sm:grid-cols-2 gap-0">
            <div
              className="hidden sm:block absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2"
              style={{ background: `linear-gradient(180deg, transparent, ${GOLD} 15%, ${GOLD} 85%, transparent)` }}
            />
            <div className="hidden sm:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 text-2xl leading-none" style={{ color: GOLD, opacity: 0.4 }}>
              <div className="h-full flex flex-col items-center justify-between py-2">
                <span>❦</span><span>✦</span><span>❦</span>
              </div>
            </div>

            <div className="pr-4 sm:pr-8 space-y-5">
              <h3 className="text-center text-base font-semibold pb-2 border-b" style={{ fontFamily: SERIF, color: INK, borderColor: GOLD }}>
                Thy Flame
              </h3>
              <FieldRow letter="N" label="Thy name">
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Alex" className={inputClass} style={inputStyle} />
              </FieldRow>
              <FieldRow letter="D" label="Date of birth">
                <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputClass} style={inputStyle} />
                <p className="text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                  Day · Month · Year
                </p>
                {birthDate && !isValidBirthDate(birthDate) && (
                  <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#b06820" }}>
                    Please enter a valid date of birth.
                  </p>
                )}
              </FieldRow>
              <FieldRow letter="T" label="Time of birth">
                <input type="time" value={birthTime} onChange={(e) => setBirthTime(e.target.value)} className={inputClass} style={inputStyle} />
              </FieldRow>
              <FieldRow letter="P" label="Place of birth">
                <PlaceInput
                  value={birthPlace}
                  onChange={setBirthPlace}
                  onCoords={setYouCoords}
                  placeholder="e.g. Brisbane, Australia"
                  inputClass={inputClass}
                  inputStyle={inputStyle}
                  parchment={PARCHMENT}
                  parchmentShadow={PARCHMENT_SHADOW}
                  ink={INK}
                  mute={MUTE}
                  gold={GOLD}
                />
              </FieldRow>
              <CityScroll
                selectedPlace={birthPlace}
                onSelect={(label, lat, lon, timezone) => { setBirthPlace(label); setYouCoords({ lat, lon, timezone }); }}
              />
              {birthPlace && !youCoords && (
                <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#b06820" }}>
                  Choose this place from the world atlas above to confirm its location.
                </p>
              )}
            </div>

            <div className="pl-0 sm:pl-8 sm:mt-0 mt-8 space-y-5">
              <h3 className="text-center text-base font-semibold pb-2 border-b" style={{ fontFamily: SERIF, color: INK, borderColor: GOLD }}>
                Their Flame
              </h3>
              <FieldRow letter="N" label="Their name">
                <input value={theirName} onChange={(e) => setTheirName(e.target.value)} placeholder="e.g. Jordan" className={inputClass} style={inputStyle} />
              </FieldRow>
              <FieldRow letter="D" label="Date of birth">
                <input type="date" value={theirBirthDate} onChange={(e) => setTheirBirthDate(e.target.value)} className={inputClass} style={inputStyle} />
                <p className="text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                  Day · Month · Year
                </p>
                {theirBirthDate && !isValidBirthDate(theirBirthDate) && (
                  <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#b06820" }}>
                    Please enter a valid date of birth.
                  </p>
                )}
              </FieldRow>
              <FieldRow letter="T" label="Time of birth">
                <input type="time" value={theirBirthTime} onChange={(e) => setTheirBirthTime(e.target.value)} className={inputClass} style={inputStyle} />
              </FieldRow>
              <FieldRow letter="P" label="Place of birth">
                <PlaceInput
                  value={theirBirthPlace}
                  onChange={setTheirBirthPlace}
                  onCoords={setTheirCoords}
                  placeholder="e.g. Sydney, Australia"
                  inputClass={inputClass}
                  inputStyle={inputStyle}
                  parchment={PARCHMENT}
                  parchmentShadow={PARCHMENT_SHADOW}
                  ink={INK}
                  mute={MUTE}
                  gold={GOLD}
                />
              </FieldRow>
              <CityScroll
                selectedPlace={theirBirthPlace}
                onSelect={(label, lat, lon, timezone) => { setTheirBirthPlace(label); setTheirCoords({ lat, lon, timezone }); }}
              />
              {theirBirthPlace && !theirCoords && (
                <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#b06820" }}>
                  Choose this place from the world atlas above to confirm its location.
                </p>
              )}
            </div>
          </div>

          <div className="flex justify-center gap-2 mb-5">
            <button
              onClick={() => setReadingMode("karmic")}
              className="px-4 py-1.5 rounded-full text-xs font-medium transition"
              style={{
                fontFamily: SERIF,
                background: readingMode === "karmic" ? SEAL : "transparent",
                color: readingMode === "karmic" ? "#f0eaf5" : MUTE,
                border: `1px solid ${readingMode === "karmic" ? SEAL : "#c9b8d6"}`,
              }}
            >
              Karmic Reading
            </button>
            <button
              onClick={() => setReadingMode("composite")}
              className="px-4 py-1.5 rounded-full text-xs font-medium transition"
              style={{
                fontFamily: SERIF,
                background: readingMode === "composite" ? SEAL : "transparent",
                color: readingMode === "composite" ? "#f0eaf5" : MUTE,
                border: `1px solid ${readingMode === "composite" ? SEAL : "#c9b8d6"}`,
              }}
            >
              Composite Chart
            </button>
            <button
              onClick={() => setShowCompositeInfo((v) => !v)}
              className="ml-0.5 shrink-0 transition"
              style={{ color: MUTE, lineHeight: 0 }}
              aria-label="What is a composite chart?"
              title="What is a composite chart?"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
          {showCompositeInfo && (
            <div
              className="mx-auto mb-4 max-w-xl rounded-xl px-4 py-3 text-xs leading-relaxed italic"
              style={{
                fontFamily: SERIF,
                color: INK,
                background: "rgba(90,42,107,0.06)",
                border: `1px solid ${PARCHMENT_SHADOW}`,
              }}
            >
              <span className="font-semibold not-italic" style={{ color: SEAL }}>The Third Entity — </span>
              Instead of comparing two people side-by-side, the composite chart treats the relationship itself as a separate, independent entity with its own distinct character, purpose, and "personality". Ultimately it is the one and true description of what your partnership will evolve to be in time — this is your destiny as a couple.
            </div>
          )}
          <div className="flex justify-center mt-3">
            <button
              onClick={generate}
              disabled={!canSubmit || loading}
              className="group flex items-center gap-2 px-8 py-3 rounded-full transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              style={{
                fontFamily: SERIF,
                background: `radial-gradient(circle at 35% 30%, #7a3a8b, ${SEAL})`,
                color: "#f0eaf5",
                boxShadow: "inset 0 2px 4px rgba(255,255,255,0.15), 0 3px 8px rgba(50,20,70,0.4)",
                border: "2px solid #4a1a5b",
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-semibold tracking-wide">
                {loading ? "The stars are aligning…" : readingMode === "composite" ? "Reveal our composite chart" : "Reveal our karmic bond"}
              </span>
            </button>
          </div>
          {!canSubmit && (
            <p className="text-center text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {(!isValidBirthDate(birthDate) || !isValidBirthDate(theirBirthDate))
                ? "Both dates of birth must be valid to cast the reading."
                : "Please choose both birth places from the world atlas to confirm their locations."}
            </p>
          )}
        </div>

        <div className="h-3 rounded-b-2xl" style={{ background: `linear-gradient(0deg, #c9b8d6, ${PARCHMENT})` }} />
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-7 h-7 border-4 rounded-full animate-spin" style={{ borderColor: PARCHMENT_SHADOW, borderTopColor: GOLD }} />
        </div>
      )}

      {!loading && reading && (
        <div
          className="mt-6 p-6 sm:p-8 rounded-2xl relative overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(60,40,80,0.15), inset 0 0 60px rgba(160,130,180,0.12)",
          }}
        >
          <div className="absolute top-3 right-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>✦</div>
          <div className="absolute top-3 left-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>✦</div>
          <p className="text-[15px] leading-relaxed whitespace-pre-line italic px-2" style={{ fontFamily: SERIF, color: INK }}>
            {reading}
          </p>
        </div>
      )}

      {!loading && chartData && readingMode === "karmic" && (
        <div
          className="mt-4 p-5 rounded-2xl"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(60,40,80,0.1)",
          }}
        >
          <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
            Karmic Synastry — The Two Charts
          </h3>
          <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
            Thy chart within, their chart without, and the threads of fate between
          </p>
          <KarmicChartWheel you={chartData.you} them={chartData.them} aspects={chartData.karmicAspects} />

          {chartData.karmicAspects && chartData.karmicAspects.length > 0 && (
            <>
              <h4 className="text-xs font-semibold mt-5 mb-2 text-center" style={{ fontFamily: SERIF, color: INK }}>
                Karmic Aspects
              </h4>
              <div className="flex flex-wrap gap-2 justify-center">
                {chartData.karmicAspects
                  .filter((a) => ["conjunction", "opposition", "trine", "square", "sextile"].includes(a.aspect))
                  .slice(0, 30)
                  .map((a, i) => {
                    const colors = {
                      trine: { bg: "rgba(90,180,120,0.15)", bd: "rgba(90,180,120,0.3)" },
                      square: { bg: "rgba(200,80,80,0.15)", bd: "rgba(200,80,80,0.3)" },
                      opposition: { bg: "rgba(200,140,80,0.15)", bd: "rgba(200,140,80,0.3)" },
                      conjunction: { bg: "rgba(150,100,200,0.15)", bd: "rgba(150,100,200,0.3)" },
                      sextile: { bg: "rgba(74,106,139,0.15)", bd: "rgba(74,106,139,0.3)" },
                    };
                    const c = colors[a.aspect];
                    return localize(
                      <span
                        key={i}
                        className="text-xs px-2.5 py-1 rounded-full"
                        style={{ fontFamily: SERIF, background: c.bg, color: INK, border: `1px solid ${c.bd}` }}
                      >
                        {a.planetA} {a.aspect} {a.planetB}
                      </span>
                    );
                  })}
              </div>
            </>
          )}

          <KarmicAspects aspects={chartData.karmicAspects} youName={name || "You"} themName={theirName || "Them"} />
          <KarmicGlossary />
        </div>
      )}

      {!loading && chartData && readingMode === "composite" && chartData.composite && (
        <div
          className="mt-4 p-5 rounded-2xl"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(60,40,80,0.1)",
          }}
        >
          <h3 className="text-sm font-semibold mb-3 text-center" style={{ fontFamily: SERIF, color: INK }}>
            Composite Chart — The Relationship Itself
          </h3>
          <CompositeChartWheel composite={chartData.composite} houses={chartData.composite.houses} />
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 mt-4 mb-4">
            {Object.entries({ ...chartData.composite.planets, ...chartData.composite.asteroids }).map(([n, p]) => (
              <div key={n} className="flex justify-between text-xs" style={{ fontFamily: SERIF, color: INK }}>
                <span>{n}</span>
                <span style={{ color: MUTE }}>{p.sign} {p.degree}° <span style={{ color: GOLD }}>· H{p.house}</span></span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs mb-4 px-1" style={{ fontFamily: SERIF, color: INK }}>
            <span>{t("twinflames.ascendant")}: <span style={{ color: MUTE }}>{chartData.composite.angles.Ascendant.sign} {chartData.composite.angles.Ascendant.degree}°</span></span>
            <span>{t("twinflames.midheaven")}: <span style={{ color: MUTE }}>{chartData.composite.angles.Midheaven.sign} {chartData.composite.angles.Midheaven.degree}°</span></span>
          </div>
          {chartData.composite.houses && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-4 gap-y-1 mb-4 text-[11px]" style={{ fontFamily: SERIF, color: INK }}>
              {Object.entries(chartData.composite.houses).map(([h, lon]) => {
                const sign = ZODIAC[Math.floor(lon / 30) % 12];
                const deg = Math.round((lon % 30) * 100) / 100;
                return localize(
                  <div key={h} className="flex justify-between">
                    <span style={{ color: GOLD }}>H{h}</span>
                    <span style={{ color: MUTE }}>{sign} {deg}°</span>
                  </div>
                );
              })}
            </div>
          )}
          {chartData.composite.aspects && chartData.composite.aspects.length > 0 && (
            <div className="flex flex-wrap gap-2 justify-center">
              {chartData.composite.aspects
                .filter((a) => ["conjunction", "opposition", "trine", "square", "sextile"].includes(a.aspect))
                .slice(0, 20)
                .map((a, i) => {
                  const colors = {
                    trine: { bg: "rgba(90,180,120,0.15)", bd: "rgba(90,180,120,0.3)" },
                    square: { bg: "rgba(200,80,80,0.15)", bd: "rgba(200,80,80,0.3)" },
                    opposition: { bg: "rgba(200,140,80,0.15)", bd: "rgba(200,140,80,0.3)" },
                    conjunction: { bg: "rgba(150,100,200,0.15)", bd: "rgba(150,100,200,0.3)" },
                    sextile: { bg: "rgba(74,106,139,0.15)", bd: "rgba(74,106,139,0.3)" },
                  };
                  const c = colors[a.aspect];
                  return localize(
                    <span key={i} className="text-xs px-2.5 py-1 rounded-full"
                      style={{ fontFamily: SERIF, background: c.bg, color: INK, border: `1px solid ${c.bd}` }}>
                      {a.planetA} {a.aspect} {a.planetB}
                    </span>
                  );
                })}
            </div>
          )}

          <CompositeAspects aspects={chartData.composite.aspects} />
        </div>
      )}

      {!loading && reading && (
        <div className="flex justify-center gap-3 mt-5">
          <button
            onClick={handleDownload}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              fontFamily: SERIF,
              background: "linear-gradient(135deg, #c5a059, #a8843e)",
              color: "#fff",
              boxShadow: "0 2px 6px rgba(60,40,80,0.2)",
              border: "1px solid #8b6f2e",
            }}
          >
            <Printer className="w-4 h-4" />
            <span>{t("twinflames.download")}</span>
          </button>
          <button
            onClick={handleShare}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              fontFamily: SERIF,
              background: "transparent",
              color: SEAL,
              border: `1px solid ${SEAL}`,
            }}
          >
            <Share2 className="w-4 h-4" />
            <span>{t("twinflames.share")}</span>
          </button>
        </div>
      )}

    </div>
  );
}