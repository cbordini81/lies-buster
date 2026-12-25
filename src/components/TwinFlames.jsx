import React, { useState, useEffect, lazy, Suspense } from "react";
import localize from "@/lib/i18n/localize";
import { Sparkles, HelpCircle, Printer } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import { readBirthDetails, readPartnerDetails } from "@/lib/birthDetails";
import useSaveBirthDetails from "@/hooks/useSaveBirthDetails";
import CityScroll from "@/components/CityScroll";
import PlaceInput from "@/components/PlaceInput";
import FireFlame from "@/components/FireFlame";
import AmbientMusic from "@/components/AmbientMusic";
import CompositeChartWheel from "@/components/CompositeChartWheel";
import TwinFlameAspectChips from "@/components/TwinFlameAspectChips";
import { isValidBirthDate, MIN_BIRTH_DATE, MAX_BIRTH_DATE } from "@/lib/birthDate";
import { bodyLabel } from "@/lib/karmicAspects";
import { signName } from "@/lib/astroLabels";
import KarmicChartWheel from "@/components/KarmicChartWheel";
import ReadingShare from "@/components/ReadingShare";
import MysticWheel from "@/components/MysticWheel";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The pair books — every karmic and composite aspect reading — are the tab's
// weight, and nothing on the form needs them. They are fetched as the tab
// opens, while the two sets of details are being written, so the readings are
// already there the moment the chart lands.
const loadKarmicAspects = () => import("@/components/KarmicAspects");
const loadCompositeAspects = () => import("@/components/CompositeAspects");
const loadKarmicGlossary = () => import("@/components/KarmicGlossary");

const KarmicAspects = lazy(loadKarmicAspects);
const CompositeAspects = lazy(loadCompositeAspects);
const KarmicGlossary = lazy(loadKarmicGlossary);

let twinFlamesLibrary = null;
function loadTwinFlamesLibrary() {
  if (!twinFlamesLibrary) {
    twinFlamesLibrary = Promise.all([
      import("@/lib/twinFlamesReading"),
      loadKarmicAspects(),
      loadCompositeAspects(),
      loadKarmicGlossary(),
    ])
      .then(([reading]) => reading)
      .catch((error) => {
        // A failed fetch must not be remembered: the next reveal tries again.
        twinFlamesLibrary = null;
        throw error;
      });
  }
  return twinFlamesLibrary;
}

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
  const [genError, setGenError] = useState("");

  useEffect(() => {
    // Fetched while the details are being written, so the readings are ready
    // when the chart is.
    loadTwinFlamesLibrary().catch(() => {});
    base44.auth.me().then((u) => {
      setName(displayName(u));
      // The member's own details are kept on their profile, so the scroll opens
      // already written with them — and their twin flame's are kept beside them.
      const saved = readBirthDetails(u);
      if (saved) {
        setBirthDate(saved.date);
        if (saved.time) setBirthTime(saved.time);
        setBirthPlace(saved.place);
        if (saved.coords) setYouCoords(saved.coords);
      }
      // The twin flame's details are kept on the member's own profile too, so
      // the second scroll opens already written with them.
      const partner = readPartnerDetails(u);
      if (partner) {
        if (partner.name) setTheirName(partner.name);
        setTheirBirthDate(partner.date);
        if (partner.time) setTheirBirthTime(partner.time);
        setTheirBirthPlace(partner.place);
        if (partner.coords) setTheirCoords(partner.coords);
      }
    }).catch(() => {});
  }, []);

  const canSubmit = isValidBirthDate(birthDate) && isValidBirthDate(theirBirthDate) && youCoords && theirCoords;

  const saveBirth = useSaveBirthDetails();
  const savePartner = useSaveBirthDetails({ partner: true });

  const generate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setReading("");
    setChartData(null);
    setGenError("");
    // The member's details belong to their profile rather than to this screen.
    // Still editable, and a save that fails never costs the reading.
    saveBirth.mutate({
      date: birthDate,
      time: birthTime,
      place: birthPlace,
      lat: youCoords?.lat,
      lon: youCoords?.lon,
      timezone: youCoords?.timezone,
    });
    // Their twin flame's details are kept too, in their own fields.
    savePartner.mutate({
      name: theirName,
      date: theirBirthDate,
      time: theirBirthTime,
      place: theirBirthPlace,
      lat: theirCoords?.lat,
      lon: theirCoords?.lon,
      timezone: theirCoords?.timezone,
    });
    try {
      let chartData = null;
      let chartError = null;
      let composeReading = null;
      try {
        // The chart and the pair books are fetched together, so neither waits
        // on the other.
        const [chartRes, library] = await Promise.all([
          base44.functions.invoke("twin-flames", {
            you: {
              name, date: birthDate, time: birthTime, place: birthPlace,
              ...(youCoords ? { lat: youCoords.lat, lon: youCoords.lon, timezone: youCoords.timezone } : {}),
            },
            them: {
              name: theirName, date: theirBirthDate, time: theirBirthTime, place: theirBirthPlace,
              ...(theirCoords ? { lat: theirCoords.lat, lon: theirCoords.lon, timezone: theirCoords.timezone } : {}),
            },
            lang,
            readingMode,
          }),
          loadTwinFlamesLibrary(),
        ]);
        chartData = chartRes.data;
        composeReading = library.composeTwinFlamesReading;
      } catch (e) {
        // A rejected call used to fail silently, leaving the page blank with no
        // explanation of why. Keep the reason and show it under the button.
        chartError = e;
      }
      setChartData(chartData);

      if (chartError) {
        const status = chartError?.response?.status || chartError?.status;
        const serverMessage = String(
          chartError?.response?.data?.error || chartError?.data?.error || ""
        ).toLowerCase();
        setGenError(
          status === 403
            ? serverMessage.includes("subscription")
              ? t("gate.subscribeToContinue")
              : t("twinflames.sealed")
            : t("twinflames.error")
        );
      } else {
        setReading(composeReading(chartData, readingMode, lang, name, theirName));
      }
    } catch (e) {
      setReading(
        lang === "it"
          ? "Il velo si fa denso e le stelle si spengono — torna quando la notte si sarà schiarita, e chiedi di nuovo."
          : lang === "es"
            ? "El velo se espesa y las estrellas se apagan — vuelve cuando la noche se haya despejado y pregunta de nuevo."
            : "The veil grows thick and the stars are dim — return when the night has cleared, and ask again."
      );
    }
    setLoading(false);
  };

  // The reveal button used to be disabled until both places were confirmed,
  // so an incomplete form did nothing at all when clicked. Say what is missing.
  const handleReveal = () => {
    if (loading) return;
    if (!isValidBirthDate(birthDate) || !isValidBirthDate(theirBirthDate)) {
      setGenError(t("twinflames.needDates"));
      return;
    }
    if (!youCoords || !theirCoords) {
      setGenError(t("twinflames.needPlaces"));
      return;
    }
    setGenError("");
    generate();
  };

  // Clear a stale "field missing" message once the form is complete.
  useEffect(() => {
    if (canSubmit) setGenError("");
  }, [canSubmit]);

  const handleDownload = async () => {
    // The print pack carries the same books, so it is fetched on the tap.
    const { printTwinFlamesReading } = await import("@/lib/twinFlamesPrint");
    printTwinFlamesReading({
      name, birthDate, birthTime, birthPlace,
      theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
      reading, chartData, mode: readingMode, lang,
    });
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
              {lang === "it" ? "Fiamme Gemelle" : lang === "es" ? "Llamas Gemelas" : "Twin Flames"}
            </h2>
            <FireFlame size={52} />
            <div className="ml-1"><AmbientMusic track="twinflames" tone="dark" /></div>
          </div>
          <p className="text-sm text-center italic mb-8 max-w-xl mx-auto leading-relaxed" style={{ fontFamily: SERIF, color: MUTE }}>
            {lang === "it"
              ? "La lettura astrologica karmica definitiva del contratto d'anima tra due fiamme — i vertici, i nodi, gli asteroidi del karma e del destino, gli angoli che uniscono e molto altro... una VERA mappa del vostro cammino divino condiviso"
              : lang === "es"
                ? "La lectura astrológica kármica definitiva del contrato de alma entre dos llamas — los vértices, los nodos, los asteroides del karma y del destino, los ángulos que unen y mucho más... un VERDADERO mapa de vuestro camino divino compartido"
                : "The ultimate karmic astrology reading of the soul contract between two flames — the vertices, the nodes, the asteroids of karma and destiny, the angles that bind and so much more...a TRUE map of your joint divine path"}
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
                {t("twinflames.yourFlame")}
              </h3>
              <FieldRow letter="N" label={t("astro.yourName")}>
                <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t("analyze.whoPlaceholder")} className={inputClass} style={inputStyle} />
              </FieldRow>
              <FieldRow letter="D" label={t("astro.yourDate")}>
                <input type="date" min={MIN_BIRTH_DATE} max={MAX_BIRTH_DATE} value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputClass} style={inputStyle} />
                <p className="text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                  {t("astro.datePlaceholder")}
                </p>
                {birthDate && !isValidBirthDate(birthDate) && (
                  <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#b06820" }}>
                    {t("astro.validDate")}
                  </p>
                )}
              </FieldRow>
              <FieldRow letter="T" label={t("astro.yourTime")}>
                <div className="flex items-center gap-2">
                  <input type="time" value={birthTime} onChange={(e) => setBirthTime(e.target.value)} className={inputClass} style={inputStyle} />
                  <button type="button" onClick={() => setBirthTime("12:00")} className="shrink-0 text-[10px] italic px-2 py-0.5 rounded transition-opacity hover:opacity-70" style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9b8d6", background: "rgba(255,255,255,0.4)" }}>
                    {lang === "it" ? "Ora ignota" : lang === "es" ? "Hora desconocida" : "Time unknown"}
                  </button>
                </div>
              </FieldRow>
              <FieldRow letter="P" label={t("astro.yourPlace")}>
                <PlaceInput
                  value={birthPlace}
                  onChange={setBirthPlace}
                  onCoords={setYouCoords}
                  placeholder={lang === "it" ? "es. Roma, Italia" : lang === "es" ? "p. ej. Roma, Italia" : "e.g. Brisbane, Australia"}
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
                  {t("astro.confirmPlace")}
                </p>
              )}
            </div>

            <div className="pl-0 sm:pl-8 sm:mt-0 mt-8 space-y-5">
              <h3 className="text-center text-base font-semibold pb-2 border-b" style={{ fontFamily: SERIF, color: INK, borderColor: GOLD }}>
                {t("twinflames.theirFlame")}
              </h3>
              <FieldRow letter="N" label={t("astro.partnerName")}>
                <input value={theirName} onChange={(e) => setTheirName(e.target.value)} placeholder={t("analyze.whoPlaceholder")} className={inputClass} style={inputStyle} />
              </FieldRow>
              <FieldRow letter="D" label={t("astro.partnerDate")}>
                <input type="date" min={MIN_BIRTH_DATE} max={MAX_BIRTH_DATE} value={theirBirthDate} onChange={(e) => setTheirBirthDate(e.target.value)} className={inputClass} style={inputStyle} />
                <p className="text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                  {t("astro.datePlaceholder")}
                </p>
                {theirBirthDate && !isValidBirthDate(theirBirthDate) && (
                  <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#b06820" }}>
                    {t("astro.validDate")}
                  </p>
                )}
              </FieldRow>
              <FieldRow letter="T" label={t("astro.partnerTime")}>
                <div className="flex items-center gap-2">
                  <input type="time" value={theirBirthTime} onChange={(e) => setTheirBirthTime(e.target.value)} className={inputClass} style={inputStyle} />
                  <button type="button" onClick={() => setTheirBirthTime("12:00")} className="shrink-0 text-[10px] italic px-2 py-0.5 rounded transition-opacity hover:opacity-70" style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9b8d6", background: "rgba(255,255,255,0.4)" }}>
                    {lang === "it" ? "Ora ignota" : lang === "es" ? "Hora desconocida" : "Time unknown"}
                  </button>
                </div>
              </FieldRow>
              <FieldRow letter="P" label={t("astro.partnerPlace")}>
                <PlaceInput
                  value={theirBirthPlace}
                  onChange={setTheirBirthPlace}
                  onCoords={setTheirCoords}
                  placeholder={lang === "it" ? "es. Milano, Italia" : lang === "es" ? "p. ej. Milán, Italia" : "e.g. Sydney, Australia"}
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
                  {t("astro.confirmPlace")}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-2 mb-5">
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
              {lang === "it" ? "Lettura Karmica" : lang === "es" ? "Lectura Kármica" : "Karmic Reading"}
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
              {lang === "it" ? "Tema Composito" : lang === "es" ? "Carta Compuesta" : "Composite Chart"}
            </button>
            <button
              onClick={() => setShowCompositeInfo((v) => !v)}
              className="ml-0.5 shrink-0 transition"
              style={{ color: MUTE, lineHeight: 0 }}
              aria-label={lang === "it" ? "Che cos'è un tema composito?" : lang === "es" ? "¿Qué es una carta compuesta?" : "What is a composite chart?"}
              title={lang === "it" ? "Che cos'è un tema composito?" : lang === "es" ? "¿Qué es una carta compuesta?" : "What is a composite chart?"}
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
              <span className="font-semibold not-italic" style={{ color: SEAL }}>
                {lang === "it" ? "Il Terzo Elemento — " : lang === "es" ? "El Tercer Elemento — " : "The Third Entity — "}
              </span>
              {lang === "it"
                ? "Invece di confrontare due persone fianco a fianco, il tema composito tratta la relazione stessa come un'entità separata e indipendente, con un carattere, uno scopo e una «personalità» propri. In fondo è la descrizione unica e vera di ciò in cui il vostro legame diventerà col tempo: è il vostro destino come coppia."
                : lang === "es"
                  ? "En lugar de comparar a dos personas lado a lado, la carta compuesta trata la relación misma como una entidad separada e independiente, con su propio carácter, propósito y «personalidad». En definitiva, es la descripción única y verdadera de en qué se convertirá vuestro vínculo con el tiempo: es vuestro destino como pareja."
                  : "Instead of comparing two people side-by-side, the composite chart treats the relationship itself as a separate, independent entity with its own distinct character, purpose, and \"personality\". Ultimately it is the one and true description of what your partnership will evolve to be in time — this is your destiny as a couple."}
            </div>
          )}
          <div className="flex justify-center mt-3">
            <button
              onClick={handleReveal}
              disabled={loading}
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
                {loading ? t("twinflames.starsAligning") : readingMode === "composite" ? t("twinflames.revealComposite") : t("twinflames.revealKarmic")}
              </span>
            </button>
          </div>
          {!canSubmit && !genError && (
            <p className="text-center text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {(!isValidBirthDate(birthDate) || !isValidBirthDate(theirBirthDate))
                ? t("twinflames.needDates")
                : t("twinflames.needPlaces")}
            </p>
          )}
          {genError && !loading && (
            <p className="text-center text-xs mt-3 font-medium" style={{ fontFamily: SERIF, color: "#a04040" }}>
              {genError}
            </p>
          )}
        </div>

        <div className="h-3 rounded-b-2xl" style={{ background: `linear-gradient(0deg, #c9b8d6, ${PARCHMENT})` }} />
      </div>

      {loading && <MysticWheel />}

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
            {lang === "it" ? "Sinastria Karmica — I Due Temi" : lang === "es" ? "Sinastría Kármica — Las Dos Cartas" : "Karmic Synastry — The Two Charts"}
          </h3>
          <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
            {lang === "it" ? "Il tuo tema dentro, il suo fuori, e i fili del fato tra loro" : lang === "es" ? "Tu carta dentro, su carta fuera, y los hilos del destino entre ambas" : "Thy chart within, their chart without, and the threads of fate between"}
          </p>
          <KarmicChartWheel you={chartData.you} them={chartData.them} aspects={chartData.karmicAspects} />
          {(!chartData.you.timeProvided || !chartData.them.timeProvided) && (
            <p className="text-[11px] italic text-center mt-2" style={{ fontFamily: SERIF, color: MUTE }}>
              {lang === "it"
                ? "Senza l'ora di nascita, ascendente e case sono stimati sul mezzogiorno."
                : lang === "es"
                  ? "Sin la hora de nacimiento, el ascendente y las casas se estiman al mediodía."
                  : "Without a birth time, the rising sign and houses are estimated from noon."}
            </p>
          )}

          {chartData.karmicAspects && chartData.karmicAspects.length > 0 && (
            <>
              <h4 className="text-xs font-semibold mt-5 mb-2 text-center" style={{ fontFamily: SERIF, color: INK }}>
                {lang === "it" ? "Aspetti karmici" : lang === "es" ? "Aspectos kármicos" : "Karmic Aspects"}
              </h4>
              <TwinFlameAspectChips aspects={chartData.karmicAspects} lang={lang} limit={30} />
            </>
          )}

          <Suspense fallback={null}>
            <KarmicAspects aspects={chartData.karmicAspects} youName={name || t("twinflames.you")} themName={theirName || t("twinflames.them")} lang={lang} />
            <KarmicGlossary />
          </Suspense>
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
            {lang === "it" ? "Carta Composita — La Relazione Stessa" : lang === "es" ? "Carta Compuesta — La Relación Misma" : "Composite Chart — The Relationship Itself"}
          </h3>
          <CompositeChartWheel composite={chartData.composite} houses={chartData.composite.houses} />
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1.5 mt-4 mb-4">
            {Object.entries({ ...chartData.composite.planets, ...chartData.composite.asteroids }).map(([n, p]) => (
              <div key={n} className="flex justify-between text-xs" style={{ fontFamily: SERIF, color: INK }}>
                <span>{bodyLabel(n, lang)}</span>
                <span style={{ color: MUTE }}>{signName(p.sign, lang)} {p.degree}° <span style={{ color: GOLD }}>· H{p.house}</span></span>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-xs mb-4 px-1" style={{ fontFamily: SERIF, color: INK }}>
            <span>{t("twinflames.ascendant")}: <span style={{ color: MUTE }}>{signName(chartData.composite.angles.Ascendant.sign, lang)} {chartData.composite.angles.Ascendant.degree}°</span></span>
            <span>{t("twinflames.midheaven")}: <span style={{ color: MUTE }}>{signName(chartData.composite.angles.Midheaven.sign, lang)} {chartData.composite.angles.Midheaven.degree}°</span></span>
          </div>
          {(!chartData.you.timeProvided || !chartData.them.timeProvided) && (
            <p className="text-[11px] italic text-center mb-3 px-1" style={{ fontFamily: SERIF, color: MUTE }}>
              {lang === "it"
                ? "Senza l'ora di nascita, l'ascendente e le case del tema composto sono stimati sul mezzogiorno."
                : lang === "es"
                  ? "Sin la hora de nacimiento, el ascendente y las casas de la carta compuesta se estiman al mediodía."
                  : "Without a birth time, the composite Ascendant and houses are estimated from noon."}
            </p>
          )}
          {chartData.composite.houses && (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-x-4 gap-y-1 mb-4 text-[11px]" style={{ fontFamily: SERIF, color: INK }}>
              {Object.entries(chartData.composite.houses).map(([h, lon]) => {
                const sign = ZODIAC[Math.floor(lon / 30) % 12];
                const deg = Math.round((lon % 30) * 100) / 100;
                return localize(
                  <div key={h} className="flex justify-between">
                    <span style={{ color: GOLD }}>H{h}</span>
                    <span style={{ color: MUTE }}>{signName(sign, lang)} {deg}°</span>
                  </div>
                );
              })}
            </div>
          )}
          <TwinFlameAspectChips aspects={chartData.composite.aspects} lang={lang} />

          <Suspense fallback={null}>
            <CompositeAspects aspects={chartData.composite.aspects} lang={lang} />
          </Suspense>
        </div>
      )}

      {!loading && reading && (
        <div className="mt-5 space-y-3">
          <div className="flex justify-center">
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
          </div>
          <ReadingShare
            title={
              lang === "it"
                ? (readingMode === "composite" ? "Fiamme Gemelle — Composito" : "Fiamme Gemelle — Karmico")
                : lang === "es"
                  ? (readingMode === "composite" ? "Llamas Gemelas — Compuesta" : "Llamas Gemelas — Kármica")
                  : (readingMode === "composite" ? "Twin Flames — Composite" : "Twin Flames — Karmic")
            }
            text={reading}
            theme="twinflames"
          />
        </div>
      )}

    </div>
  );
}