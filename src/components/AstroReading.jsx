import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Star, Sparkles, Printer } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import AstroChartSummary from "@/components/AstroChartSummary";
import SynastryWheel from "@/components/SynastryWheel";
import NatalWheel from "@/components/NatalWheel";
import NatalChartSummary from "@/components/NatalChartSummary";
import { printSynastryReading } from "@/lib/synastryPrint";
import MysticalSummary from "@/components/MysticalSummary";
import CityScroll from "@/components/CityScroll";
import PlaceInput from "@/components/PlaceInput";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AmbientMusic from "@/components/AmbientMusic";
import ReadingShare from "@/components/ReadingShare";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";
const SEAL = "#6b3a2a";

const ZODIAC = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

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
        <label
          className="block text-[11px] font-medium mb-1 tracking-wide"
          style={{ fontFamily: SERIF, color: MUTE }}
        >
          {label}
        </label>
        {children}
      </div>
    </div>
  );
}

const inputClass =
  "w-full px-0 py-1 bg-transparent border-0 border-b focus:outline-none text-[15px] placeholder:text-[#b8a78a] transition-colors";
const inputStyle = {
  fontFamily: SERIF,
  color: INK,
  borderColor: "#c9b896",
};

function isValidBirthDate(d) {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const dt = new Date(`${d}T00:00:00`);
  if (isNaN(dt.getTime())) return false;
  const year = parseInt(d.slice(0, 4), 10);
  const now = new Date().getFullYear();
  return year >= 1900 && year <= now;
}

export default function AstroReading() {
  const { lang, t } = useLanguage();
  const [mode, setMode] = useState("synastry");
  const [name, setName] = useState("Alex");
  const [birthDate, setBirthDate] = useState("1990-05-15");
  const [birthTime, setBirthTime] = useState("14:30");
  const [birthPlace, setBirthPlace] = useState("Brisbane, Australia");
  const [theirName, setTheirName] = useState("Jordan");
  const [theirBirthDate, setTheirBirthDate] = useState("1988-11-22");
  const [theirBirthTime, setTheirBirthTime] = useState("09:15");
  const [theirBirthPlace, setTheirBirthPlace] = useState("Sydney, Australia");
  const [youCoords, setYouCoords] = useState({ lat: -27.4698, lon: 153.0251, timezone: "Australia/Brisbane" });
  const [theirCoords, setTheirCoords] = useState({ lat: -33.8688, lon: 151.2093, timezone: "Australia/Sydney" });
  const [seed, setSeed] = useState(null);
  const [reading, setReading] = useState("");
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userDataLoaded, setUserDataLoaded] = useState(false);

  useEffect(() => {
    base44
      .auth
      .me()
      .then((u) => {
        setName(displayName(u));
        if (u.astro_seed) setSeed(u.astro_seed);
        setUserDataLoaded(true);
      })
      .catch(() => setUserDataLoaded(true));
  }, []);



  const isNatal = mode === "natal";
  const canSubmit = isNatal
    ? (isValidBirthDate(birthDate) && youCoords)
    : (isValidBirthDate(birthDate) && isValidBirthDate(theirBirthDate) && youCoords && theirCoords);

  const generate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setReading("");
    setChartData(null);
    try {
      let chartData = null;
      try {
        const payload = {
          you: {
            name, date: birthDate, time: birthTime, place: birthPlace,
            ...(youCoords ? { lat: youCoords.lat, lon: youCoords.lon, timezone: youCoords.timezone } : {}),
          },
        };
        if (!isNatal) {
          payload.them = {
            name: theirName, date: theirBirthDate, time: theirBirthTime, place: theirBirthPlace,
            ...(theirCoords ? { lat: theirCoords.lat, lon: theirCoords.lon, timezone: theirCoords.timezone } : {}),
          };
        }
        const chartRes = await base44.functions.invoke("astro-chart", payload);
        chartData = chartRes.data;
      } catch (e) {
        // If chart computation fails, proceed without computed data
      }
      setChartData(chartData);

      const seedLine = `The seeker has completed a long journey of discernment that has sharpened their ability to see clearly. They come to this reading with that quiet wisdom.`;
      const youLine = `The seeker, ${name || "the wanderer"}, was born on ${birthDate} at ${birthTime || "an unrecorded hour"} in ${birthPlace || "an unrecorded place"}.`;

      if (isNatal) {
        let chartLine = "";
        let useComputed = "";
        if (chartData?.you) {
          const fmtPlanets = (planets) =>
            Object.entries(planets).map(([n, p]) => `${n} in ${p.sign} (${p.degree}°)`).join(", ");
          const fmtHouses = (houses) =>
            Array.from({ length: 12 }, (_, i) => {
              const h = i + 1;
              const lon = houses[h];
              const sign = ZODIAC[Math.floor(lon / 30) % 12];
              const deg = Math.round((lon % 30) * 10) / 10;
              return `${h}${ordinal(h)} house cusp: ${sign} ${deg}°`;
            }).join("; ");
          const fmtAspects = (aspects) =>
            aspects.map((a) => `${a.planetA} ${a.aspect} ${a.planetB} (orb ${a.orb}°)`).join(", ");
          chartLine = `\n\nThe precise natal chart, computed from the actual planetary positions:\n\n${fmtPlanets(chartData.you.planets)}\nRising sign (Ascendant): ${chartData.you.risingSign}\nHouses: ${fmtHouses(chartData.you.houses)}\nInner aspects: ${fmtAspects(chartData.natalAspects || [])}\n\nUse these computed chart positions as the factual foundation of the reading. Name the specific signs, houses, and aspects. Do not guess the sun sign — use the computed one. Let the inner aspects and house placements drive the narrative of who this person is.`;
          useComputed = "Use the computed chart positions to name the seeker's sun sign, rising sign, and the key inner aspects and house placements. Speak of how specific planets converse within the one chart — conjunctions as fused energies, trines as flowing gifts, squares as inner friction that tempers, oppositions as internal mirrors. ";
        }

        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `You are a wise, compassionate astrologer with a mystical gift for reading the stars. ${youLine} ${seedLine}${chartLine}\n\nWrite a personalised natal chart reading — the astrology of a single soul — in a warm, poetic, mystical voice. Use modern, accessible language with a gentle sense of wonder — like a trusted friend who happens to read the stars. Do NOT use archaic words like thee, thou, hath, verily, behold, or doth. Keep it grounded, heartfelt, and uplifting, never bleak or grandiose. ${useComputed}${chartData?.you ? "" : "First identify the seeker's likely sun sign from their birth date and name it as a guiding constellation. "}Then read the celestial portrait: name the planets, houses, or fixed stars that shape who they are, their gifts, their edges, and the path the stars reveal. Speak to how their own hard-won discernment illuminates their nature. Address the seeker in the second person by name throughout. Close with a single gentle blessing or hopeful note for the road ahead. About 260 words. No disclaimers, no headings, one flowing passage. ${lang === "it" ? "Write the ENTIRE reading in Italian." : lang === "es" ? "Write the ENTIRE reading in Spanish." : ""}`,
        });
        setReading(typeof res === "string" ? res : String(res));
      } else {
        const themLine = `The one the seeker asks about, ${theirName || "the other"}, was born on ${theirBirthDate} at ${theirBirthTime || "an unrecorded hour"} in ${theirBirthPlace || "an unrecorded place"}.`;

        let chartLine = "";
        let useComputed = "";
        if (chartData) {
          const fmtPlanets = (planets) =>
            Object.entries(planets).map(([n, p]) => `${n} in ${p.sign} (${p.degree}°)`).join(", ");
          const fmtHouses = (houses) =>
            Array.from({ length: 12 }, (_, i) => {
              const h = i + 1;
              const lon = houses[h];
              const sign = ZODIAC[Math.floor(lon / 30) % 12];
              const deg = Math.round((lon % 30) * 10) / 10;
              return `${h}${ordinal(h)} house cusp: ${sign} ${deg}°`;
            }).join("; ");
          const fmtAspects = (aspects) =>
            aspects.map((a) => `${a.planetA} ${a.aspect} ${a.planetB} (orb ${a.orb}°)`).join(", ");
          const fmtOverlays = (overlays) =>
            overlays.map((o) => `${o.planet} in their ${o.house}${ordinal(o.house)} house (${o.sign})`).join(", ");

          chartLine = `\n\nThe precise birth charts, computed from the actual planetary positions:\n\nSEEKER'S CHART:\n${fmtPlanets(chartData.you.planets)}\nRising sign (Ascendant): ${chartData.you.risingSign}\nHouses: ${fmtHouses(chartData.you.houses)}\n\nTHE OTHER'S CHART:\n${fmtPlanets(chartData.them.planets)}\nRising sign (Ascendant): ${chartData.them.risingSign}\nHouses: ${fmtHouses(chartData.them.houses)}\n\nSYNASTRY — aspects between the two charts:\n${fmtAspects(chartData.aspects)}\n\nThe seeker's planets in the other's houses:\n${fmtOverlays(chartData.overlaysYouToThem)}\n\nThe other's planets in the seeker's houses:\n${fmtOverlays(chartData.overlaysThemToYou)}\n\nUse these computed chart positions as the factual foundation of the reading. Name the specific signs, houses, and aspects. Do not guess sun signs — use the computed ones. Let the aspects and house overlays drive the narrative of how these two energies meet.`;
          useComputed = "Use the computed chart positions to name each person's sun sign, rising sign, and the key aspects and house overlays between them. Speak of how specific planets meet across the two charts — conjunctions as fused energies, trines as flowing gifts, squares as friction that tempers, oppositions as mirrors. ";
        }

        const res = await base44.integrations.Core.InvokeLLM({
          prompt: `You are a wise, compassionate astrologer with a mystical gift for reading the stars. ${youLine} ${themLine} ${seedLine}${chartLine}\n\nWrite a personalised synastry reading — the astrology of two souls meeting — in a warm, poetic, mystical voice. Use modern, accessible language with a gentle sense of wonder — like a trusted friend who happens to read the stars. Do NOT use archaic words like thee, thou, hath, verily, behold, or doth. Keep it grounded, heartfelt, and uplifting, never bleak or grandiose. ${useComputed}${chartData ? "" : "First identify each person's likely sun sign from their birth date and name them as guiding constellations. "}Then read the celestial dialogue between the two charts: name the planets, houses, or fixed stars that govern how these two energies meet, clash, and complement one another. Speak to how their own hard-won discernment illuminates the dynamic between them, and what the stars reveal about the path forward. Address the seeker in the second person by name throughout. Close with a single gentle blessing or hopeful note for the road ahead. About 260 words. No disclaimers, no headings, one flowing passage. ${lang === "it" ? "Write the ENTIRE reading in Italian." : lang === "es" ? "Write the ENTIRE reading in Spanish." : ""}`,
        });
        setReading(typeof res === "string" ? res : String(res));
      }
    } catch (e) {
      setReading("The veil grows thick and the stars are dim — return when the night has cleared, and ask again.");
    }
    setLoading(false);
  };

  return localize(
    <div className="max-w-3xl mx-auto">
      {/* Scroll */}
      <div
        className="relative rounded-2xl shadow-md"
        style={{
          background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
          boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
        }}
      >
        {/* Scroll top curl */}
        <div
          className="h-3 rounded-t-2xl"
          style={{ background: `linear-gradient(180deg, #c9b896, ${PARCHMENT})` }}
        />

        <div className="px-6 sm:px-10 py-8">
          {/* Title */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <Star className="w-5 h-5" style={{ color: GOLD }} />
            <h2
              className="text-2xl font-semibold tracking-tight text-center"
              style={{ fontFamily: SERIF, color: INK }}
            >
              The Astrologer&apos;s Reckoning
            </h2>
            <Star className="w-5 h-5" style={{ color: GOLD }} />
            <div className="ml-1"><AmbientMusic track="astro" tone="dark" /></div>
          </div>
          <p
            className="text-sm text-center italic mb-6 max-w-xl mx-auto leading-relaxed"
            style={{ fontFamily: SERIF, color: MUTE }}
          >
            A gift for those who have walked the full ancient road of one hundred and eleven reckonings. The stars shall mirror what thy own discernment hath already uncovered.
          </p>

          {/* Mode toggle */}
          <div className="flex justify-center gap-2 mb-8">
            {[
              { key: "synastry", label: "Two Souls — Synastry" },
              { key: "natal", label: "My Own Natal Chart" },
            ].map((opt) => (
              <button
                key={opt.key}
                onClick={() => { setMode(opt.key); setReading(""); setChartData(null); }}
                className="px-4 py-2 rounded-full text-xs font-medium tracking-wide transition-all"
                style={{
                  fontFamily: SERIF,
                  background: mode === opt.key ? `linear-gradient(135deg, ${GOLD}, #a8843e)` : "transparent",
                  color: mode === opt.key ? "#fff" : MUTE,
                  border: `1px solid ${mode === opt.key ? "#8b6f2e" : "#c9b896"}`,
                  boxShadow: mode === opt.key ? "0 2px 6px rgba(80,60,30,0.2)" : "none",
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Two columns (synastry) or single column (natal) */}
          <div className={`relative grid gap-0 ${isNatal ? "sm:grid-cols-1 max-w-md mx-auto" : "sm:grid-cols-2"}`}>
            {/* Gold divider */}
            {!isNatal && (
              <>
                <div
                  className="hidden sm:block absolute top-0 bottom-0 left-1/2 w-px -translate-x-1/2"
                  style={{
                    background: `linear-gradient(180deg, transparent, ${GOLD} 15%, ${GOLD} 85%, transparent)`,
                  }}
                />
                <div className="hidden sm:block absolute top-0 bottom-0 left-1/2 -translate-x-1/2 text-2xl leading-none"
                  style={{ color: GOLD, opacity: 0.4 }}>
                  <div className="h-full flex flex-col items-center justify-between py-2">
                    <span>❦</span>
                    <span>✦</span>
                    <span>❦</span>
                  </div>
                </div>
              </>
            )}

            {/* Left column — Thy Stars */}
            <div className="pr-4 sm:pr-8 space-y-5">
              <h3
                className="text-center text-base font-semibold pb-2 border-b"
                style={{ fontFamily: SERIF, color: INK, borderColor: GOLD }}
              >
                Thy Stars
              </h3>
              <FieldRow letter="N" label="Thy name">
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alex"
                  className={inputClass}
                  style={inputStyle}
                />
              </FieldRow>
              <FieldRow letter="D" label="Date of birth">
                <input
                  type="date"
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
                <p className="text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                  Day · Month · Year
                </p>
                {birthDate && !isValidBirthDate(birthDate) && (
                  <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                    Please enter a valid date of birth.
                  </p>
                )}
              </FieldRow>
              <FieldRow letter="T" label="Time of birth">
                <input
                  type="time"
                  value={birthTime}
                  onChange={(e) => setBirthTime(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
              </FieldRow>
              <FieldRow letter="P" label="Place of birth">
                <PlaceInput
                  value={birthPlace}
                  onChange={setBirthPlace}
                  onCoords={setYouCoords}
                  placeholder="e.g. Brisbane, Australia"
                  inputClass={inputClass}
                  inputStyle={inputStyle}
                />
              </FieldRow>
              <CityScroll
                selectedPlace={birthPlace}
                onSelect={(label, lat, lon, timezone) => {
                  setBirthPlace(label);
                  setYouCoords({ lat, lon, timezone });
                }}
              />
              {birthPlace && !youCoords && (
                <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                  Choose this place from the world atlas above to confirm its location.
                </p>
              )}
            </div>

            {/* Right column — Their Stars (synastry only) */}
            {!isNatal && (
              <div className="pl-0 sm:pl-8 sm:mt-0 mt-8 space-y-5">
                <h3
                  className="text-center text-base font-semibold pb-2 border-b"
                  style={{ fontFamily: SERIF, color: INK, borderColor: GOLD }}
                >
                  Their Stars
                </h3>
                <FieldRow letter="N" label="Their name">
                  <input
                    value={theirName}
                    onChange={(e) => setTheirName(e.target.value)}
                    placeholder="e.g. Jordan"
                    className={inputClass}
                    style={inputStyle}
                  />
                </FieldRow>
                <FieldRow letter="D" label="Date of birth">
                  <input
                    type="date"
                    value={theirBirthDate}
                    onChange={(e) => setTheirBirthDate(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                  <p className="text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                    Day · Month · Year
                  </p>
                  {theirBirthDate && !isValidBirthDate(theirBirthDate) && (
                    <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                      Please enter a valid date of birth.
                    </p>
                  )}
                </FieldRow>
                <FieldRow letter="T" label="Time of birth">
                  <input
                    type="time"
                    value={theirBirthTime}
                    onChange={(e) => setTheirBirthTime(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                </FieldRow>
                <FieldRow letter="P" label="Place of birth">
                  <PlaceInput
                    value={theirBirthPlace}
                    onChange={setTheirBirthPlace}
                    onCoords={setTheirCoords}
                    placeholder="e.g. Sydney, Australia"
                    inputClass={inputClass}
                    inputStyle={inputStyle}
                  />
                </FieldRow>
                <CityScroll
                  selectedPlace={theirBirthPlace}
                  onSelect={(label, lat, lon, timezone) => {
                    setTheirBirthPlace(label);
                    setTheirCoords({ lat, lon, timezone });
                  }}
                />
                {theirBirthPlace && !theirCoords && (
                  <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                    Choose this place from the world atlas above to confirm its location.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Wax seal button */}
          <div className="flex justify-center mt-8">
            <button
              onClick={generate}
              disabled={!canSubmit || loading}
              className="group flex items-center gap-2 px-8 py-3 rounded-full transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              style={{
                fontFamily: SERIF,
                background: `radial-gradient(circle at 35% 30%, #8a4a35, ${SEAL})`,
                color: "#f0e6d2",
                boxShadow: "inset 0 2px 4px rgba(255,255,255,0.15), 0 3px 8px rgba(60,30,20,0.4)",
                border: "2px solid #5a2e22",
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-semibold tracking-wide">
                {loading ? "The stars are aligning…" : isNatal ? "Reveal my chart" : "Reveal our reckoning"}
              </span>
            </button>
          </div>
          {!canSubmit && (
            <p className="text-center text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {!isValidBirthDate(birthDate)
                ? "A valid date of birth is required to cast the reading."
                : isNatal
                  ? "Please choose a birth place from the world atlas to confirm its location."
                  : !isValidBirthDate(theirBirthDate)
                    ? "Both dates of birth must be valid to cast the reading."
                    : "Please choose both birth places from the world atlas to confirm their locations."}
            </p>
          )}
        </div>

        {/* Scroll bottom curl */}
        <div
          className="h-3 rounded-b-2xl"
          style={{ background: `linear-gradient(0deg, #c9b896, ${PARCHMENT})` }}
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div
            className="w-7 h-7 border-4 rounded-full animate-spin"
            style={{ borderColor: PARCHMENT_SHADOW, borderTopColor: GOLD }}
          />
        </div>
      )}

      {/* Reading result */}
      {!loading && reading && (
        <div
          className="mt-6 p-6 sm:p-8 rounded-2xl relative overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
          }}
        >
          <div className="absolute top-3 right-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>✦</div>
          <div className="absolute top-3 left-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>✦</div>
          <p
            className="text-[15px] leading-relaxed whitespace-pre-line italic px-2"
            style={{ fontFamily: SERIF, color: INK }}
          >
            {reading}
          </p>
        </div>
      )}

      {/* Natal chart wheel */}
      {!loading && chartData && isNatal && (
        <div
          className="mt-6 p-5 rounded-2xl"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(120,130,145,0.1)",
          }}
        >
          <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
            The Natal Wheel
          </h3>
          <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
            Thy stars upon the wheel — and the threads between them
          </p>
          <NatalWheel natal={chartData.you} aspects={chartData.natalAspects} />
        </div>
      )}

      {/* Natal chart foundations */}
      {!loading && chartData && isNatal && (
        <NatalChartSummary chartData={chartData} />
      )}

      {/* Synastry chart wheel — seeker inside, the other outside */}
      {!loading && chartData && !isNatal && (
        <div
          className="mt-6 p-5 rounded-2xl"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(80,60,30,0.1)",
          }}
        >
          <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
            The Synastry Wheel
          </h3>
          <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
            Thy stars within the wheel, their stars without — and the threads between
          </p>
          <SynastryWheel you={chartData.you} them={chartData.them} aspects={chartData.aspects} />
        </div>
      )}

      {/* Mystical summary of aspects and overlays */}
      {!loading && chartData && !isNatal && (
        <MysticalSummary chartData={chartData} youName={name || "You"} themName={theirName || "Them"} />
      )}

      {/* Synastry chart foundations */}
      {!loading && chartData && !isNatal && (
        <AstroChartSummary chartData={chartData} />
      )}

      {/* Print button (synastry only) */}
      {!loading && reading && !isNatal && (
        <div className="flex justify-center mt-5">
          <button
            onClick={() => printSynastryReading({
              name, birthDate, birthTime, birthPlace,
              theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
              reading, chartData,
            })}
            className="flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all hover:scale-105 active:scale-95"
            style={{
              fontFamily: SERIF,
              background: "linear-gradient(135deg, #c5a059, #a8843e)",
              color: "#fff",
              boxShadow: "0 2px 6px rgba(80,60,30,0.2)",
              border: "1px solid #8b6f2e",
            }}
          >
            <Printer className="w-4 h-4" />
            <span>{t("astro.printReading")}</span>
          </button>
        </div>
      )}

      {/* Share buttons */}
      {!loading && reading && (
        <div className="mt-4">
          <ReadingShare
            title={isNatal ? (lang === "it" ? "Il Tema Natale" : lang === "es" ? "Mi Carta Natal" : "My Natal Chart") : (lang === "it" ? "Sinastria — Due Anime" : lang === "es" ? "Sinastria — Dos Almas" : "Synastry — Two Souls")}
            text={reading}
            theme="astro"
          />
        </div>
      )}

    </div>
  );
}