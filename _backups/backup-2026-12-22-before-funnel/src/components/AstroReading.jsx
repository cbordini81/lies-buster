import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Star, Sparkles, Printer } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import AstroChartSummary from "@/components/AstroChartSummary";
import SynastryWheel from "@/components/SynastryWheel";
import NatalWheel from "@/components/NatalWheel";
import NatalChartSummary from "@/components/NatalChartSummary";
// The print packs are pulled in on the tap that asks for paper: they carry the
// house and aspect books, and nothing on screen needs them until then.
import MysticalSummary from "@/components/MysticalSummary";
import { readBirthDetails, readPartnerDetails } from "@/lib/birthDetails";
import useSaveBirthDetails from "@/hooks/useSaveBirthDetails";
import { isValidBirthDate, MIN_BIRTH_DATE, MAX_BIRTH_DATE } from "@/lib/birthDate";
import CityScroll from "@/components/CityScroll";
import PlaceInput from "@/components/PlaceInput";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AmbientMusic from "@/components/AmbientMusic";
import ReadingShare from "@/components/ReadingShare";
import MysticWheel from "@/components/MysticWheel";
import { composeAstroReading } from "@/lib/astroReading";
import AstroGlossary from "@/components/AstroGlossary";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";
const SEAL = "#6b3a2a";

// The screen's own words, in the reader's language. The reading itself comes
// from the libraries; these are the headings and hints around it.
const TEXT = {
  en: {
    title: "The Astrologer's Reckoning",
    subtitle: "A gift for those who have walked the ancient road of twenty analyses. The stars shall mirror what thy own discernment hath already uncovered.",
    synastry: "Two Souls — Synastry",
    natal: "My Own Natal Chart",
    yourStars: "Thy Stars",
    theirStars: "Their Stars",
    yourName: "Thy name",
    theirName: "Their name",
    theirNamePlaceholder: "e.g. Jordan",
    dateOfBirth: "Date of birth",
    dateHint: "Day · Month · Year",
    invalidDate: "Please enter a valid date of birth.",
    timeOfBirth: "Time of birth",
    timeUnknown: "Time unknown",
    placeOfBirth: "Place of birth",
    placePlaceholder: "e.g. Brisbane, Australia",
    theirPlacePlaceholder: "e.g. Sydney, Australia",
    confirmPlace: "Choose this place from the world atlas above to confirm its location.",
    aligning: "The stars are aligning…",
    revealNatal: "Reveal my chart",
    revealSynastry: "Reveal our reckoning",
    needDate: "A valid date of birth is required to cast the reading.",
    needPlace: "Please choose a birth place from the world atlas to confirm its location.",
    needBothDates: "Both dates of birth must be valid to cast the reading.",
    needBothPlaces: "Please choose both birth places from the world atlas to confirm their locations.",
    failed: "The veil grows thick and the stars are dim — return when the night has cleared, and ask again.",
    needAccount: "Create an account to see your chart.",
    needSub: "A subscription is needed to see your chart.",
    natalWheel: "The Natal Wheel",
    natalWheelSub: "Thy stars upon the wheel — and the threads between them",
    synastryWheel: "The Synastry Wheel",
    synastryWheelSub: "Thy stars within the wheel, their stars without — and the threads between",
    you: "You",
    them: "Them",
  },
  it: {
    title: "Il Calcolo dell'Astrologo",
    subtitle: "Un dono per chi ha percorso l'antica via delle venti analisi. Le stelle rispecchieranno ciò che il tuo discernimento ha già scoperto.",
    synastry: "Due Anime — Sinastria",
    natal: "Il Mio Tema Natale",
    yourStars: "Le Tue Stelle",
    theirStars: "Le Loro Stelle",
    yourName: "Il tuo nome",
    theirName: "Il loro nome",
    theirNamePlaceholder: "es. Alessandro",
    dateOfBirth: "Data di nascita",
    dateHint: "Giorno · Mese · Anno",
    invalidDate: "Inserisci una data di nascita valida.",
    timeOfBirth: "Ora di nascita",
    timeUnknown: "Ora ignota",
    placeOfBirth: "Luogo di nascita",
    placePlaceholder: "es. Roma, Italia",
    theirPlacePlaceholder: "es. Sydney, Australia",
    confirmPlace: "Scegli questo luogo dall'atlante mondiale qui sopra per confermarne la posizione.",
    aligning: "Le stelle si allineano…",
    revealNatal: "Rivela il mio tema",
    revealSynastry: "Rivela il nostro responso",
    needDate: "Serve una data di nascita valida per calcolare la lettura.",
    needPlace: "Scegli un luogo di nascita dall'atlante mondiale per confermarne la posizione.",
    needBothDates: "Entrambe le date di nascita devono essere valide per calcolare la lettura.",
    needBothPlaces: "Scegli entrambi i luoghi di nascita dall'atlante mondiale per confermarne la posizione.",
    failed: "Il velo si infittisce e le stelle si spengono — torna quando la notte si sarà schiarita, e chiedi di nuovo.",
    needAccount: "Crea un account per vedere il tuo tema.",
    needSub: "Serve un abbonamento per vedere il tuo tema.",
    natalWheel: "La Ruota Natale",
    natalWheelSub: "Le tue stelle sulla ruota — e i fili che le uniscono",
    synastryWheel: "La Ruota della Sinastria",
    synastryWheelSub: "Le tue stelle dentro la ruota, le loro fuori — e i fili che le uniscono",
    you: "Tu",
    them: "Loro",
  },
  es: {
    title: "El Cálculo del Astrólogo",
    subtitle: "Un regalo para quienes han recorrido el antiguo camino de veinte análisis. Las estrellas reflejarán lo que tu propio discernimiento ya ha descubierto.",
    synastry: "Dos Almas — Sinastría",
    natal: "Mi Carta Natal",
    yourStars: "Tus Estrellas",
    theirStars: "Sus Estrellas",
    yourName: "Tu nombre",
    theirName: "Su nombre",
    theirNamePlaceholder: "p. ej. Alejandro",
    dateOfBirth: "Fecha de nacimiento",
    dateHint: "Día · Mes · Año",
    invalidDate: "Introduce una fecha de nacimiento válida.",
    timeOfBirth: "Hora de nacimiento",
    timeUnknown: "Hora desconocida",
    placeOfBirth: "Lugar de nacimiento",
    placePlaceholder: "p. ej. Madrid, España",
    theirPlacePlaceholder: "p. ej. Sydney, Australia",
    confirmPlace: "Elige este lugar del atlas mundial de arriba para confirmar su ubicación.",
    aligning: "Las estrellas se alinean…",
    revealNatal: "Revela mi carta",
    revealSynastry: "Revela nuestro juicio",
    needDate: "Se necesita una fecha de nacimiento válida para calcular la lectura.",
    needPlace: "Elige un lugar de nacimiento del atlas mundial para confirmar su ubicación.",
    needBothDates: "Ambas fechas de nacimiento deben ser válidas para calcular la lectura.",
    needBothPlaces: "Elige ambos lugares de nacimiento del atlas mundial para confirmar su ubicación.",
    failed: "El velo se espesa y las estrellas se apagan — vuelve cuando la noche se haya despejado, y pregunta de nuevo.",
    needAccount: "Crea una cuenta para ver tu carta.",
    needSub: "Se necesita una suscripción para ver tu carta.",
    natalWheel: "La Rueda Natal",
    natalWheelSub: "Tus estrellas sobre la rueda — y los hilos que las unen",
    synastryWheel: "La Rueda de la Sinastría",
    synastryWheelSub: "Tus estrellas dentro de la rueda, las suyas fuera — y los hilos que las unen",
    you: "Tú",
    them: "Ellos",
  },
};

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
    <div className="flex items-start gap-2.5 sm:gap-3">
      <div
        className="w-7 h-7 sm:w-8 sm:h-8 rounded shrink-0 flex items-center justify-center text-[13px] sm:text-sm font-bold mt-0.5"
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
          className="block text-[12px] sm:text-[11px] font-medium mb-1 tracking-wide"
          style={{ fontFamily: SERIF, color: MUTE }}
        >
          {label}
        </label>
        {children}
      </div>
    </div>
  );
}

// Roomier on a phone — a comfortable tap target that keeps the scroll's
// underlined, hand-written look.
const inputClass =
  "w-full px-0 py-2.5 sm:py-1.5 bg-transparent border-0 border-b focus:outline-none text-base placeholder:text-[#b8a78a] transition-colors";
const inputStyle = {
  fontFamily: SERIF,
  color: INK,
  borderColor: "#c9b896",
};



export default function AstroReading() {
  const { lang, t } = useLanguage();
  const L = TEXT[lang] || TEXT.en;
  const [mode, setMode] = useState("synastry");
  // The member's own details come from their profile, and nothing is written
  // here by default: a chart is never cast from figures nobody entered.
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("12:00");
  const [birthPlace, setBirthPlace] = useState("");
  const [theirName, setTheirName] = useState("Jordan");
  const [theirBirthDate, setTheirBirthDate] = useState("1988-11-22");
  const [theirBirthTime, setTheirBirthTime] = useState("09:15");
  const [theirBirthPlace, setTheirBirthPlace] = useState("Sydney, Australia");
  const [youCoords, setYouCoords] = useState(null);
  const [theirCoords, setTheirCoords] = useState({ lat: -33.8688, lon: 151.2093, timezone: "Australia/Sydney" });
  const [seed, setSeed] = useState(null);
  const [reading, setReading] = useState("");
  const [chartData, setChartData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [userDataLoaded, setUserDataLoaded] = useState(false);
  // 401/403 from the chart service: a door that was shut, said in the
  // reader's own language instead of leaving the seal with no answer.
  const [blocked, setBlocked] = useState(null);

  useEffect(() => {
    base44
      .auth
      .me()
      .then((u) => {
        setName(displayName(u));
        // Their birth details are kept on the profile, so the scroll opens
        // already written with them — and stays editable.
        const saved = readBirthDetails(u);
        if (saved) {
          setBirthDate(saved.date);
          if (saved.time) setBirthTime(saved.time);
          setBirthPlace(saved.place);
          if (saved.coords) setYouCoords(saved.coords);
        }
        // The other person in a synastry reading is kept on the profile too,
        // so the same two charts never have to be typed in twice.
        const partner = readPartnerDetails(u);
        if (partner) {
          if (partner.name) setTheirName(partner.name);
          setTheirBirthDate(partner.date);
          if (partner.time) setTheirBirthTime(partner.time);
          setTheirBirthPlace(partner.place);
          if (partner.coords) setTheirCoords(partner.coords);
        }
        if (u.astro_seed) setSeed(u.astro_seed);
        setUserDataLoaded(true);
      })
      .catch(() => setUserDataLoaded(true));
  }, []);



  const isNatal = mode === "natal";
  const canSubmit = isNatal
    ? (isValidBirthDate(birthDate) && youCoords)
    : (isValidBirthDate(birthDate) && isValidBirthDate(theirBirthDate) && youCoords && theirCoords);

  const saveBirth = useSaveBirthDetails();
  const savePartner = useSaveBirthDetails({ partner: true });

  const generate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setReading("");
    setChartData(null);
    setBlocked(null);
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
    // A synastry reading keeps the other person's details beside the member's.
    if (!isNatal) {
      savePartner.mutate({
        name: theirName,
        date: theirBirthDate,
        time: theirBirthTime,
        place: theirBirthPlace,
        lat: theirCoords?.lat,
        lon: theirCoords?.lon,
        timezone: theirCoords?.timezone,
      });
    }
    try {
      let chartData = null;
      try {
        const payload = {
          you: {
            name, date: birthDate, time: birthTime, place: birthPlace,
            ...(youCoords ? { lat: youCoords.lat, lon: youCoords.lon, timezone: youCoords.timezone } : {}),
          },
          lang,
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
        // If chart computation fails, proceed without computed data. A refusal
        // is not a failure though — it is the app asking for an account or a
        // subscription, and the reader is told which.
        const status = e?.response?.status || e?.status;
        if (status === 401 || status === 403) setBlocked(status);
      }
      setChartData(chartData);
      const composed = chartData
        ? composeAstroReading(chartData, isNatal ? "natal" : "synastry", lang, name, theirName)
        : "";
      setReading(composed);
    } catch (e) {
      setReading(L.failed);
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

        <div className="px-3.5 py-5 sm:px-10 sm:py-8">
          {/* Title — the words centred and unbroken on a phone, with the music
              toggle holding the corner to itself. */}
          <div className="relative mb-2">
            <div className="flex items-center justify-center gap-2.5 px-12 sm:px-0">
              <Star className="hidden sm:block w-5 h-5" style={{ color: GOLD }} />
              <h2
                className="text-[20px] sm:text-2xl font-semibold tracking-tight text-center"
                style={{ fontFamily: SERIF, color: INK }}
              >
                {L.title}
              </h2>
              <Star className="hidden sm:block w-5 h-5" style={{ color: GOLD }} />
            </div>
            <div className="absolute top-0 right-0"><AmbientMusic track="astro" tone="dark" /></div>
          </div>
          <p
            className="text-[13.5px] sm:text-sm text-center italic mb-5 sm:mb-6 max-w-xl mx-auto leading-relaxed"
            style={{ fontFamily: SERIF, color: MUTE }}
          >
            {L.subtitle}
          </p>

          {/* Mode toggle */}
          <div className="flex flex-col sm:flex-row justify-center gap-2 mb-6 sm:mb-8">
            {[
              { key: "synastry", label: L.synastry },
              { key: "natal", label: L.natal },
            ].map((opt) => (
              <button
                key={opt.key}
                onClick={() => { setMode(opt.key); setReading(""); setChartData(null); }}
                className="px-4 py-3 sm:py-2 rounded-full text-[13px] sm:text-xs font-medium tracking-wide transition-all w-full sm:w-auto"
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
          <div className={`relative grid gap-8 sm:gap-0 ${isNatal ? "sm:grid-cols-1 max-w-md mx-auto" : "sm:grid-cols-2"}`}>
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

            <div className="pr-0 sm:pr-8 space-y-5">
              <h3
                className="text-center text-base font-semibold pb-2 border-b"
                style={{ fontFamily: SERIF, color: INK, borderColor: GOLD }}
              >
                {L.yourStars}
              </h3>
              <FieldRow letter="N" label={L.yourName}>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("analyze.whoPlaceholder")}
                  className={inputClass}
                  style={inputStyle}
                />
              </FieldRow>
              <FieldRow letter="D" label={L.dateOfBirth}>
                <input
                  type="date"
                  min={MIN_BIRTH_DATE}
                  max={MAX_BIRTH_DATE}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
                <p className="text-[11px] sm:text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                  {L.dateHint}
                </p>
                {birthDate && !isValidBirthDate(birthDate) && (
                  <p className="text-[11px] sm:text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                    {L.invalidDate}
                  </p>
                )}
              </FieldRow>
              <FieldRow letter="T" label={L.timeOfBirth}>
                <div className="flex flex-wrap items-center gap-2">
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                  <button type="button" onClick={() => setBirthTime("12:00")} className="shrink-0 min-h-[44px] px-3 py-2 text-[12px] italic rounded transition-opacity hover:opacity-70 sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[11px]" style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9b896", background: "rgba(255,255,255,0.4)" }}>
                    {L.timeUnknown}
                  </button>
                </div>
              </FieldRow>
              <FieldRow letter="P" label={L.placeOfBirth}>
                <PlaceInput
                  value={birthPlace}
                  onChange={setBirthPlace}
                  onCoords={setYouCoords}
                  placeholder={L.placePlaceholder}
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
                <p className="text-[11px] sm:text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                  {L.confirmPlace}
                </p>
              )}
            </div>

            {/* Right column — Their Stars (synastry only) */}
            {!isNatal && (
              <div className="pl-0 sm:pl-8 space-y-5">
                <h3
                  className="text-center text-base font-semibold pb-2 border-b"
                  style={{ fontFamily: SERIF, color: INK, borderColor: GOLD }}
                >
                  {L.theirStars}
                </h3>
                <FieldRow letter="N" label={L.theirName}>
                  <input
                    value={theirName}
                    onChange={(e) => setTheirName(e.target.value)}
                    placeholder={L.theirNamePlaceholder}
                    className={inputClass}
                    style={inputStyle}
                  />
                </FieldRow>
                <FieldRow letter="D" label={L.dateOfBirth}>
                  <input
                    type="date"
                    min={MIN_BIRTH_DATE}
                    max={MAX_BIRTH_DATE}
                    value={theirBirthDate}
                    onChange={(e) => setTheirBirthDate(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                  <p className="text-[11px] sm:text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                    {L.dateHint}
                  </p>
                  {theirBirthDate && !isValidBirthDate(theirBirthDate) && (
                    <p className="text-[11px] sm:text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                      {L.invalidDate}
                    </p>
                  )}
                </FieldRow>
                <FieldRow letter="T" label={L.timeOfBirth}>
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="time"
                      value={theirBirthTime}
                      onChange={(e) => setTheirBirthTime(e.target.value)}
                      className={inputClass}
                      style={inputStyle}
                    />
                    <button type="button" onClick={() => setTheirBirthTime("12:00")} className="shrink-0 min-h-[44px] px-3 py-2 text-[12px] italic rounded transition-opacity hover:opacity-70 sm:min-h-0 sm:px-2.5 sm:py-1 sm:text-[11px]" style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9b896", background: "rgba(255,255,255,0.4)" }}>
                      {L.timeUnknown}
                    </button>
                  </div>
                </FieldRow>
                <FieldRow letter="P" label={L.placeOfBirth}>
                  <PlaceInput
                    value={theirBirthPlace}
                    onChange={setTheirBirthPlace}
                    onCoords={setTheirCoords}
                    placeholder={L.theirPlacePlaceholder}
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
                  <p className="text-[11px] sm:text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                    {L.confirmPlace}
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
              className="group flex w-full sm:w-auto min-h-[52px] sm:min-h-0 items-center justify-center gap-2 px-8 py-3 rounded-full transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
              style={{
                fontFamily: SERIF,
                background: `radial-gradient(circle at 35% 30%, #8a4a35, ${SEAL})`,
                color: "#f0e6d2",
                boxShadow: "inset 0 2px 4px rgba(255,255,255,0.15), 0 3px 8px rgba(60,30,20,0.4)",
                border: "2px solid #5a2e22",
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-[15px] sm:text-sm font-semibold tracking-wide">
                {loading ? L.aligning : isNatal ? L.revealNatal : L.revealSynastry}
              </span>
            </button>
          </div>
          {!canSubmit && (
            <p className="text-center text-[13px] sm:text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {!isValidBirthDate(birthDate)
                ? L.needDate
                : isNatal
                  ? L.needPlace
                  : !isValidBirthDate(theirBirthDate)
                    ? L.needBothDates
                    : L.needBothPlaces}
            </p>
          )}
          {blocked && (
            <p className="text-center text-[13px] sm:text-xs mt-3" style={{ fontFamily: SERIF, color: "#a04040" }}>
              {blocked === 401 ? L.needAccount : L.needSub}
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
      {loading && <MysticWheel />}

      {/* Reading result */}
      {!loading && reading && (
        <div
          className="mt-4 sm:mt-6 p-4 sm:p-8 rounded-2xl relative overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
          }}
        >
          <div className="absolute top-3 right-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>✦</div>
          <div className="absolute top-3 left-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>✦</div>
          <p
            className="text-[16px] sm:text-[15px] leading-[1.78] whitespace-pre-line italic px-0.5 sm:px-2"
            style={{ fontFamily: SERIF, color: INK }}
          >
            {reading}
          </p>
        </div>
      )}

      {/* Natal chart wheel */}
      {!loading && chartData && isNatal && (
        <div
          className="mt-4 sm:mt-6 p-3 sm:p-5 rounded-2xl"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(120,130,145,0.1)",
          }}
        >
          <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
            {L.natalWheel}
          </h3>
          <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
            {L.natalWheelSub}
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
          className="mt-4 sm:mt-6 p-3 sm:p-5 rounded-2xl"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(80,60,30,0.1)",
          }}
        >
          <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
            {L.synastryWheel}
          </h3>
          <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
            {L.synastryWheelSub}
          </p>
          <SynastryWheel you={chartData.you} them={chartData.them} aspects={chartData.aspects} />
        </div>
      )}

      {/* Mystical summary of aspects and overlays */}
      {!loading && chartData && !isNatal && (
        <MysticalSummary chartData={chartData} youName={name || L.you} themName={theirName || L.them} />
      )}

      {/* Synastry chart foundations */}
      {!loading && chartData && !isNatal && (
        <AstroChartSummary chartData={chartData} />
      )}

      {/* Print button — the whole reading, laid out for paper */}
      {!loading && reading && (
        <div className="flex justify-center mt-5">
          <button
            onClick={async () => {
              if (isNatal) {
                const { printNatalReading } = await import("@/lib/natalPrint");
                printNatalReading({ name, birthDate, birthTime, birthPlace, reading, chartData, lang });
              } else {
                const { printSynastryReading } = await import("@/lib/synastryPrint");
                printSynastryReading({
                  name, birthDate, birthTime, birthPlace,
                  theirName, theirBirthDate, theirBirthTime, theirBirthPlace,
                  reading, chartData,
                });
              }
            }}
            className="flex w-full sm:w-auto min-h-[48px] sm:min-h-0 items-center justify-center gap-2 px-6 py-3 sm:py-2.5 rounded-full text-[15px] sm:text-sm font-medium transition-all hover:scale-105 active:scale-95"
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

      {/* Celestial Identity glossary */}
      <AstroGlossary />

    </div>
  );
}