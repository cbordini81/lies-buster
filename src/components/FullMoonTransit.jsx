import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Moon, Sparkles, Calendar, Home as HomeIcon, Printer } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import { readBirthDetails } from "@/lib/birthDetails";
import useSaveBirthDetails from "@/hooks/useSaveBirthDetails";
import FullMoonWheel from "@/components/FullMoonWheel";
import FullMoonGlossary from "@/components/FullMoonGlossary";
import PlaceInput from "@/components/PlaceInput";
import CityScroll from "@/components/CityScroll";
import { describeFullMoonAspect } from "@/lib/fullMoonAspects";
import { fullMoonHouseMeaning } from "@/lib/fullMoonHouses";
import { cuspReading } from "@/lib/fullMoonCusp";
import { composeFullMoonInterpretation } from "@/lib/fullMoonReading";
import { signName, bodyName, aspectName } from "@/lib/astroLabels";
import { printFullMoonReading } from "@/lib/fullMoonPrint";
import { isValidBirthDate, MIN_BIRTH_DATE, MAX_BIRTH_DATE } from "@/lib/birthDate";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AmbientMusic from "@/components/AmbientMusic";
import ReadingShare from "@/components/ReadingShare";
import MysticWheel from "@/components/MysticWheel";

// A visitor has no account yet, which is a door rather than a fault — said in
// their own words instead of the raw "Unauthorized" the server answers with.
const refusalText = (error, lang) =>
  error === "Unauthorized"
    ? (lang === "it" ? "Crea un account per vedere il tuo percorso lunare." : lang === "es" ? "Crea una cuenta para ver tu camino lunar." : "Create an account to see your lunar path.")
    : error === "Subscription required"
      ? (lang === "it" ? "Serve un abbonamento per vedere il tuo percorso lunare." : lang === "es" ? "Se necesita una suscripción para ver tu camino lunar." : "A subscription is needed to see your lunar path.")
      : error;

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#eef0f3";
const PARCHMENT_SHADOW = "#c4c9d1";
const SEAL = "#6b3a2a";

const ZODIAC_GLYPH = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋", Leo: "♌", Virgo: "♍",
  Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓",
};

const ZODIAC_SIGNS = [
  "Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo",
  "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces",
];

const cuspSignOf = (houses, houseNum) => {
  const lon = houses?.[houseNum];
  if (lon == null) return null;
  return ZODIAC_SIGNS[Math.floor(lon / 30) % 12];
};

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const ordinal_it = (n) => {
  const words = ["prima", "seconda", "terza", "quarta", "quinta", "sesta", "settima", "ottava", "nona", "decima", "undicesima", "dodicesima"];
  return words[n - 1] || `${n}ª`;
};

const ordinal_es = (n) => {
  const words = ["primera", "segunda", "tercera", "cuarta", "quinta", "sexta", "séptima", "octava", "novena", "décima", "undécima", "duodécima"];
  return words[n - 1] || `${n}ª`;
};

// The screen's own words — the readings themselves come from the libraries,
// but the headings around them are written here in the reader's language.
const TEXT = {
  en: {
    title: "The Lunar Path",
    selector: "The Next Twelve Full Moons",
    moonIn: "Full Moon in",
    housePlacement: "House Placement",
    aspects: "Aspects the full moon forms to your natal planets & angles",
    fullMoon: "Full Moon",
    orb: "orb",
    error: "The lunar path could not be traced right now.",
    onCusp: "on its cusp",
    illuminating: (n) => `illuminating your ${ordinal(n)} house`,
    governs: (desc) => `It governs ${desc}.`,
  },
  it: {
    title: "Il Sentiero Lunare",
    selector: "I Prossimi Dodici Pleniluni",
    moonIn: "Plenilunio in",
    housePlacement: "Posizione nella Casa",
    aspects: "Aspetti che il plenilunio forma ai tuoi pianeti e angoli natali",
    fullMoon: "Plenilunio",
    orb: "orbe",
    error: "Il sentiero lunare non può essere tracciato in questo momento.",
    onCusp: "sulla cuspide",
    illuminating: (n) => `che illumina la tua ${ordinal_it(n)} casa`,
    governs: (desc) => `Governa ${desc}.`,
  },
  es: {
    title: "El Sendero Lunar",
    selector: "Las Próximas Doce Lunas Llenas",
    moonIn: "Plenilunio en",
    housePlacement: "Posición en la Casa",
    aspects: "Aspectos que el plenilunio forma a tus planetas y ángulos natales",
    fullMoon: "Plenilunio",
    orb: "orbe",
    error: "El sendero lunar no se puede trazar en este momento.",
    onCusp: "en la cúspide",
    illuminating: (n) => `que ilumina tu ${ordinal_es(n)} casa`,
    governs: (desc) => `Rige ${desc}.`,
  },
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



export default function FullMoonTransit({ analysisTotalCount, allFeaturesUnlocked }) {
  const { lang, t } = useLanguage();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("12:00");
  const [birthPlace, setBirthPlace] = useState("");
  const [coords, setCoords] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    base44.auth.me().then((u) => {
      setName(displayName(u));
      // Their birth details are kept on the profile, so the scroll opens
      // already written with them — and stays editable.
      const saved = readBirthDetails(u);
      if (saved) {
        setBirthDate(saved.date);
        if (saved.time) setBirthTime(saved.time);
        setBirthPlace(saved.place);
        if (saved.coords) setCoords(saved.coords);
      }
    }).catch(() => {});
  }, []);

  // Use the count already fetched by Home so we don't make a redundant API
  // call on mount. Treat null (still loading) as locked so the heavy form
  // never flashes for users who can't use the feature yet.
  const locked = !allFeaturesUnlocked && (analysisTotalCount ?? 0) < 111;

  const canSubmit = isValidBirthDate(birthDate) && coords;

  const saveBirth = useSaveBirthDetails();

  const generate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    setData(null);
    setSelectedIdx(0);
    // The member's details belong to their profile rather than to this screen.
    // Still editable, and a save that fails never costs the reading.
    saveBirth.mutate({
      date: birthDate,
      time: birthTime,
      place: birthPlace,
      lat: coords?.lat,
      lon: coords?.lon,
      timezone: coords?.timezone,
    });
    try {
      const res = await base44.functions.invoke("full-moon-transit", {
        person: {
          name, date: birthDate, time: birthTime, place: birthPlace,
          lat: coords.lat, lon: coords.lon, timezone: coords.timezone,
        },
        lang,
      });
      if (res.data?.error) {
        setError(refusalText(res.data.error, lang));
      } else {
        setData(res.data);
      }
    } catch (e) {
      const status = e?.response?.status || e?.status;
      setError(status === 401
        ? refusalText("Unauthorized", lang)
        : e?.message || TEXT[lang]?.error || TEXT.en.error);
    }
    setLoading(false);
  };

  const L = TEXT[lang] || TEXT.en;
  const fullMoons = data?.fullMoons || [];
  const selected = fullMoons[selectedIdx];
  const cuspSign = selected ? cuspSignOf(selected.houses, selected.house) : null;
  const interpretation = selected ? composeFullMoonInterpretation(selected, lang) : "";

  // The reading on screen, laid out for paper — the browser's print dialog is
  // also where it is saved as a PDF.
  const handlePrint = () => {
    printFullMoonReading({ name, birthDate, birthTime, birthPlace, fullMoon: selected, interpretation, lang });
  };

  if (locked) {
    return localize(
      <div className="max-w-3xl mx-auto">
        <div
          className="relative rounded-2xl shadow-md px-6 sm:px-10 py-10 text-center"
          style={{
            background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
            boxShadow: "0 4px 24px rgba(120,130,145,0.15), inset 0 0 60px rgba(160,170,185,0.12)",
          }}
        >
          <div className="flex items-center justify-center gap-2.5 mb-3">
            <Moon className="w-5 h-5" style={{ color: GOLD }} />
            <h2 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: SERIF, color: INK }}>
              {t("fullmoon.lockedTitle")}
              </h2>
              <Moon className="w-5 h-5" style={{ color: GOLD }} />
              </div>
              <p className="text-[15px] leading-relaxed italic max-w-xl mx-auto" style={{ fontFamily: SERIF, color: MUTE }}>
              {t("fullmoon.lockedBody1")}<strong style={{ color: INK }}>{t("fullmoon.lockedBodyStrong1")}</strong>{t("fullmoon.lockedBody2")}<strong style={{ color: INK }}>{t("fullmoon.lockedBodyStrong2")}</strong>{t("fullmoon.lockedBody3")}
              </p>
              <p className="text-[13px] leading-relaxed mt-4 max-w-lg mx-auto" style={{ fontFamily: SERIF, color: MUTE }}>
                {t("fullmoon.lockedProgress1")}<strong style={{ color: GOLD }}>{analysisTotalCount ?? 0}</strong>{t("fullmoon.lockedProgress2")}
              </p>
        </div>
      </div>
    );
  }

  return localize(
    <div className="max-w-3xl mx-auto">
      {/* Scroll form */}
      <div
        className="relative rounded-2xl shadow-md"
        style={{
          background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
          boxShadow: "0 4px 24px rgba(120,130,145,0.15), inset 0 0 60px rgba(160,170,185,0.12)",
        }}
      >
        <div className="h-3 rounded-t-2xl" style={{ background: `linear-gradient(180deg, #b8bcc4, ${PARCHMENT})` }} />

        <div className="px-6 sm:px-10 py-8">
          {/* Title */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <Moon className="w-5 h-5" style={{ color: GOLD }} />
            <h2
              className="text-2xl font-semibold tracking-tight text-center"
              style={{ fontFamily: SERIF, color: INK }}
            >
              {L.title}
            </h2>
            <Moon className="w-5 h-5" style={{ color: GOLD }} />
            <div className="ml-1"><AmbientMusic track="fullmoon" tone="dark" /></div>
          </div>
          <p
            className="text-sm text-center italic mb-8 max-w-xl mx-auto leading-relaxed"
            style={{ fontFamily: SERIF, color: MUTE }}
          >
            {t("fullmoon.intro.description")}
          </p>

          {/* Form fields */}
          <div className="grid sm:grid-cols-2 gap-0 sm:gap-6">
            <div className="space-y-5">
              <FieldRow letter="N" label={t("astro.yourName")}>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t("analyze.whoPlaceholder")}
                  className={inputClass}
                  style={inputStyle}
                />
              </FieldRow>
              <FieldRow letter="D" label={t("astro.yourDate")}>
                <input
                  type="date"
                  min={MIN_BIRTH_DATE}
                  max={MAX_BIRTH_DATE}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className={inputClass}
                  style={inputStyle}
                />
                <p className="text-[10px] mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                  {t("astro.datePlaceholder")}
                </p>
                {birthDate && !isValidBirthDate(birthDate) && (
                  <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                    {t("astro.validDate")}
                  </p>
                )}
              </FieldRow>
            </div>
            <div className="space-y-5 mt-5 sm:mt-0">
              <FieldRow letter="T" label={t("astro.yourTime")}>
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                  <button type="button" onClick={() => setBirthTime("12:00")} className="shrink-0 text-[10px] italic px-2 py-0.5 rounded transition-opacity hover:opacity-70" style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9b896", background: "rgba(255,255,255,0.4)" }}>
                    {lang === "it" ? "Ora ignota" : lang === "es" ? "Hora desconocida" : "Time unknown"}
                  </button>
                </div>
              </FieldRow>
              <FieldRow letter="P" label={t("astro.yourPlace")}>
                <PlaceInput
                  value={birthPlace}
                  onChange={setBirthPlace}
                  onCoords={setCoords}
                  placeholder={lang === "it" ? "es. Roma, Italia" : lang === "es" ? "p. ej. Madrid, España" : "e.g. Brisbane, Australia"}
                  inputClass={inputClass}
                  inputStyle={inputStyle}
                />
              </FieldRow>
              <CityScroll
                selectedPlace={birthPlace}
                onSelect={(label, lat, lon, timezone) => {
                  setBirthPlace(label);
                  setCoords({ lat, lon, timezone });
                }}
              />
              {birthPlace && !coords && (
                <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                  {t("astro.confirmPlace")}
                </p>
              )}
            </div>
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
                {loading ? t("fullmoon.moonRising") : t("fullmoon.generate")}
              </span>
            </button>
          </div>
          {!canSubmit && (
            <p className="text-center text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {(!isValidBirthDate(birthDate))
                ? t("fullmoon.needValidDate")
                : t("astro.confirmPlace")}
            </p>
          )}
        </div>

        <div className="h-3 rounded-b-2xl" style={{ background: `linear-gradient(0deg, #b8bcc4, ${PARCHMENT})` }} />
      </div>

      {/* Error */}
      {error && (
        <p className="mt-4 text-center text-sm" style={{ fontFamily: SERIF, color: "#a04040" }}>
          {error}
        </p>
      )}

      {/* Loading */}
      {loading && <MysticWheel />}

      {/* Results */}
      {!loading && data && (
        <div className="mt-6 space-y-5">
          {/* Full moon selector */}
          <div
            className="p-4 rounded-2xl"
            style={{
              background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
              boxShadow: "0 4px 24px rgba(120,130,145,0.1)",
            }}
          >
            <h3 className="text-sm font-semibold mb-3 text-center flex items-center justify-center gap-2" style={{ fontFamily: SERIF, color: INK }}>
              <Calendar className="w-4 h-4" style={{ color: GOLD }} />
              {L.selector}
            </h3>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {fullMoons.map((fm, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedIdx(i)}
                  className={`shrink-0 px-3 py-2 rounded-lg text-center transition border ${selectedIdx === i ? "border-amber-400 bg-amber-50/50" : "border-transparent hover:bg-amber-50/30"}`}
                  style={{ fontFamily: SERIF }}
                >
                  <p className="text-[11px] font-semibold" style={{ color: selectedIdx === i ? INK : MUTE }}>
                    {fm.dateLabel}
                  </p>
                  <p className="text-[10px] mt-0.5" style={{ color: "#6b3a8a" }}>
                    {ZODIAC_GLYPH[fm.moonSign]} {signName(fm.moonSign, lang)}
                  </p>
                </button>
              ))}
            </div>
          </div>

          {/* Selected full moon detail */}
          {selected && (
            <>
              {/* Chart wheel */}
              <div
                className="p-5 rounded-2xl"
                style={{
                  background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
                  boxShadow: "0 4px 24px rgba(120,130,145,0.1)",
                }}
              >
                <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK }}>
                  {L.moonIn} {signName(selected.moonSign, lang)} {selected.moonDegree}°
                </h3>
                <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
                  {selected.dateLabel} — {L.illuminating(selected.house)}
                </p>
                <FullMoonWheel natal={data.natal} fullMoon={selected} />
              </div>

              {/* House placement */}
              <div
                className="p-7 sm:p-9 rounded-2xl"
                style={{
                  background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
                  boxShadow: "0 4px 24px rgba(120,130,145,0.1)",
                }}
              >
                <h4 className="text-[15px] font-semibold uppercase tracking-[0.12em] mb-4 flex items-center gap-2" style={{ fontFamily: SERIF, color: MUTE }}>
                  <HomeIcon className="w-[18px] h-[18px]" /> {L.housePlacement}
                </h4>
                <p className="text-[23px] sm:text-[25px] leading-[1.55] mb-4" style={{ fontFamily: SERIF, color: INK }}>
                  {lang === "it" ? (
                    <>Questo plenilunio cade nella tua <strong style={{ color: '#6b3a8a' }}>{ordinal_it(selected.house)} casa</strong>
                      {cuspSign && (
                        <> — la casa con <strong>{signName(cuspSign, "it")}</strong> {L.onCusp}</>
                      )}, la casa di <strong>{fullMoonHouseMeaning(selected.house, "it").name}</strong>.</>
                  ) : lang === "es" ? (
                    <>Este plenilunio cae en tu <strong style={{ color: '#6b3a8a' }}>{ordinal_es(selected.house)} casa</strong>
                      {cuspSign && (
                        <> — la casa con <strong>{signName(cuspSign, "es")}</strong> {L.onCusp}</>
                      )}, la casa de <strong>{fullMoonHouseMeaning(selected.house, "es").name}</strong>.</>
                  ) : (
                    <>This full moon falls in your <strong style={{ color: '#6b3a8a' }}>{ordinal(selected.house)} house</strong>
                      {cuspSign && (
                        <> — the house with <strong>{signName(cuspSign, "en")}</strong> {L.onCusp}</>
                      )}, the house of <strong>{fullMoonHouseMeaning(selected.house, "en").name}</strong>.</>
                  )}
                </p>
                {/* What the sign on this house's cusp adds to the reading: its
                    ruler, and the temperament the house is approached with. */}
                {cuspSign && (
                  <p className="text-[17px] sm:text-[18px] leading-[1.8] italic mb-4" style={{ fontFamily: SERIF, color: MUTE }}>
                    {cuspReading(cuspSign, lang)}
                  </p>
                )}
                <p className="text-[18px] sm:text-[19px] leading-[1.7] italic mb-5" style={{ fontFamily: SERIF, color: MUTE }}>
                  {L.governs(fullMoonHouseMeaning(selected.house, lang).desc)}
                </p>
                {/* The full reading for this house: what the full moon harvests
                    here, what it brings to a head, and what it asks to release.
                    It lives in this card, so the interpretation below carries the
                    sign, the aspects and the chapter close without repeating it. */}
                <p className="text-[17px] sm:text-[18px] leading-[1.85] whitespace-pre-line" style={{ fontFamily: SERIF, color: INK }}>
                  {fullMoonHouseMeaning(selected.house, lang).fullMoon}
                </p>
              </div>

              {/* Major aspects */}
              {selected.aspects.length > 0 && (
                <div
                  className="p-5 rounded-2xl"
                  style={{
                    background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
                    boxShadow: "0 4px 24px rgba(120,130,145,0.1)",
                  }}
                >
                  <h4 className="text-xs font-semibold uppercase tracking-wide mb-3 flex items-center gap-1.5" style={{ fontFamily: SERIF, color: MUTE }}>
                    <Sparkles className="w-3.5 h-3.5" /> {L.aspects}
                  </h4>
                  <div className="space-y-3">
                    {selected.aspects.map((a, i) => (
                      <div key={i} className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.35)", border: "1px solid rgba(197,160,89,0.25)" }}>
                        <div className="flex items-baseline gap-2 text-[14px] mb-1" style={{ fontFamily: SERIF, color: INK }}>
                          <span className="text-[#6b3a8a] font-semibold">{L.fullMoon}</span>
                          <span style={{ color: MUTE }}>{aspectName(a.aspect, lang)}</span>
                          <span className="font-semibold">{bodyName(a.planet, lang)}</span>
                          <span className="text-[11px] italic" style={{ color: MUTE }}>({L.orb} {a.orb}°)</span>
                        </div>
                        <p className="text-[13px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
                          {describeFullMoonAspect(a.aspect, a.planet, lang)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Interpretation */}
              {interpretation && (
                <div
                  className="p-5 sm:p-6 rounded-2xl relative overflow-hidden"
                  style={{
                    background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
                    boxShadow: "0 4px 24px rgba(120,130,145,0.15), inset 0 0 60px rgba(160,170,185,0.12)",
                  }}
                >
                  <div className="absolute top-3 right-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>☾</div>
                  <div className="absolute top-3 left-4 text-2xl select-none" style={{ color: GOLD, opacity: 0.5 }}>☾</div>
                  <p
                    className="text-[15px] leading-relaxed italic px-2 whitespace-pre-line"
                    style={{ fontFamily: SERIF, color: INK }}
                  >
                    {interpretation}
                  </p>
                </div>
              )}
            </>
          )}

          <FullMoonGlossary />
        </div>
      )}

      {/* Share buttons */}
      {!loading && data && interpretation && (
        <div className="mt-4 space-y-4">
          <div className="flex justify-center">
            <button
              onClick={handlePrint}
              className="group flex items-center gap-2 px-6 py-2.5 rounded-full text-sm font-medium transition-all hover:scale-105 active:scale-95"
              style={{
                fontFamily: SERIF,
                background: "linear-gradient(135deg, #c5a059, #a8843e)",
                color: "#fff",
                boxShadow: "0 2px 6px rgba(60,40,80,0.2)",
                border: "1px solid #8b6f2e",
              }}
            >
              <Printer className="w-4 h-4" />
              <span>{lang === "it" ? "Stampa / Salva" : lang === "es" ? "Imprimir / Guardar" : "Print / Save"}</span>
            </button>
          </div>
          <ReadingShare
            title={`${L.fullMoon} — ${signName(selected.moonSign, lang)} — ${selected.dateLabel}`}
            text={interpretation}
            theme="fullmoon"
          />
        </div>
      )}
    </div>
  );
}