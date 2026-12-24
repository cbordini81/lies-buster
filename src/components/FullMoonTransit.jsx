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
import PreviewSubscribeButton from "@/components/PreviewSubscribeButton";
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
import { FullMoonCard, SectionLabel, Ornament, SERIF, INK, MUTE, GOLD, EDGE, PLUM } from "@/components/fullmoon/paper";

// A visitor has no account yet, which is a door rather than a fault — said in
// their own words instead of the raw "Unauthorized" the server answers with.
const refusalText = (error, lang) =>
  error === "Unauthorized"
    ? (lang === "it" ? "Crea un account per vedere il tuo percorso lunare." : lang === "es" ? "Crea una cuenta para ver tu camino lunar." : "Create an account to see your lunar path.")
    : error === "Subscription required"
      ? (lang === "it" ? "Serve un abbonamento per vedere il tuo percorso lunare." : lang === "es" ? "Se necesita una suscripción para ver tu camino lunar." : "A subscription is needed to see your lunar path.")
      : error;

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
    selector: "The Last Twelve Moons and the Next Twelve",
    passed: "already passed",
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
    selector: "Gli Ultimi Dodici Pleniluni e i Prossimi Dodici",
    passed: "già passato",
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
    selector: "Las Doce Últimas Lunas Llenas y las Próximas Doce",
    passed: "ya pasada",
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

// One field of the scroll: a small gold letter, its quiet label, and the value.
function FieldRow({ letter, label, children }) {
  return localize(
    <div className="flex items-start gap-3">
      <div
        className="w-6 h-6 rounded-full shrink-0 flex items-center justify-center text-[10px] font-semibold mt-1"
        style={{
          fontFamily: SERIF,
          color: GOLD,
          border: `1px solid ${EDGE}`,
          background: "#f9fbfd",
        }}
      >
        {letter}
      </div>
      <div className="flex-1 min-w-0">
        <label
          className="block text-[10px] font-semibold uppercase tracking-[0.16em] mb-1.5"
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
  "w-full px-0 py-1.5 bg-transparent border-0 border-b focus:outline-none text-[14px] transition-colors";
const inputStyle = {
  fontFamily: SERIF,
  color: INK,
  borderColor: EDGE,
};

export default function FullMoonTransit({ analysisTotalCount, allFeaturesUnlocked, onSubscribe }) {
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
        // The two moons that have already closed open the strip; the reading
        // starts on the first one still to come.
        const start = res.data?.upcomingStart ?? 0;
        setSelectedIdx(start < (res.data?.fullMoons?.length || 0) ? start : 0);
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
      <div className="max-w-2xl mx-auto">
        <FullMoonCard className="px-7 sm:px-10 py-12 text-center">
          <div className="flex justify-center mb-4">
            <span className="text-[18px]" style={{ color: GOLD }}>☾</span>
          </div>
          <h2 className="text-[19px] font-semibold tracking-tight mb-4" style={{ fontFamily: SERIF, color: INK }}>
            {t("fullmoon.lockedTitle")}
          </h2>
          <Ornament />
          <p className="text-[13.5px] leading-[1.85] italic max-w-md mx-auto mt-5" style={{ fontFamily: SERIF, color: MUTE }}>
            {t("fullmoon.lockedBody1")}<strong style={{ color: INK, fontStyle: "normal" }}>{t("fullmoon.lockedBodyStrong1")}</strong>{t("fullmoon.lockedBody2")}<strong style={{ color: INK, fontStyle: "normal" }}>{t("fullmoon.lockedBodyStrong2")}</strong>{t("fullmoon.lockedBody3")}
          </p>
          <p className="text-[11.5px] mt-6" style={{ fontFamily: SERIF, color: MUTE }}>
            {t("fullmoon.lockedProgress1")}<strong style={{ color: GOLD }}>{analysisTotalCount ?? 0}</strong>{t("fullmoon.lockedProgress2")}
          </p>
          {/* The way out of the preview: the plans screen, one tap. */}
          <div className="mt-6 flex justify-center">
            <PreviewSubscribeButton onClick={onSubscribe} />
          </div>
        </FullMoonCard>
      </div>
    );
  }

  return localize(
    <div className="max-w-2xl mx-auto">
      {/* The scroll that asks for the birth details */}
      <FullMoonCard className="px-6 sm:px-9 py-8">
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <h2 className="text-[19px] font-semibold tracking-tight" style={{ fontFamily: SERIF, color: INK }}>
              {L.title}
            </h2>
            <AmbientMusic track="fullmoon" tone="dark" />
          </div>
          <p className="text-[12.5px] leading-[1.8] italic max-w-md mx-auto" style={{ fontFamily: SERIF, color: MUTE }}>
            {t("fullmoon.intro.description")}
          </p>
          <div className="mt-5"><Ornament /></div>
        </div>

        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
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
            <p className="text-[10px] mt-1.5" style={{ fontFamily: SERIF, color: MUTE }}>
              {t("astro.datePlaceholder")}
            </p>
            {birthDate && !isValidBirthDate(birthDate) && (
              <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                {t("astro.validDate")}
              </p>
            )}
          </FieldRow>
          <FieldRow letter="T" label={t("astro.yourTime")}>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={birthTime}
                onChange={(e) => setBirthTime(e.target.value)}
                className={inputClass}
                style={inputStyle}
              />
              <button
                type="button"
                onClick={() => setBirthTime("12:00")}
                className="shrink-0 text-[9.5px] uppercase tracking-[0.12em] px-2 py-1 rounded-full transition-opacity hover:opacity-70"
                style={{ fontFamily: SERIF, color: MUTE, border: `1px solid ${EDGE}`, background: "#f9fbfd" }}
              >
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
          </FieldRow>
        </div>

        <div className="flex flex-col items-center mt-9">
          <button
            onClick={generate}
            disabled={!canSubmit || loading}
            className="inline-flex items-center gap-2 px-7 py-2.5 rounded-full text-[13px] font-semibold tracking-wide transition-all disabled:opacity-35 disabled:cursor-not-allowed enabled:hover:-translate-y-px enabled:active:translate-y-0"
            style={{
              fontFamily: SERIF,
              background: "linear-gradient(180deg, #5f3a55, #4a2c45)",
              color: "#f6efe3",
              border: "1px solid #3f2539",
              boxShadow: "0 1px 2px rgba(63,37,57,0.35), 0 12px 22px -16px rgba(63,37,57,0.9)",
            }}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loading ? t("fullmoon.moonRising") : t("fullmoon.generate")}
          </button>
          {!canSubmit && (
            <p className="text-center text-[10.5px] italic mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {(!isValidBirthDate(birthDate))
                ? t("fullmoon.needValidDate")
                : t("astro.confirmPlace")}
            </p>
          )}
        </div>
      </FullMoonCard>

      {error && (
        <p className="mt-5 text-center text-[12px]" style={{ fontFamily: SERIF, color: "#a04040" }}>
          {error}
        </p>
      )}

      {loading && <MysticWheel />}

      {!loading && data && (
        <div className="mt-6 space-y-5">
          {/* Which moon is being read: the year already passed, then those to come */}
          <FullMoonCard tint className="px-4 sm:px-5 py-5">
            <SectionLabel icon={Calendar}>{L.selector}</SectionLabel>
            <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1">
              {fullMoons.map((fm, i) => {
                const active = selectedIdx === i;
                // The moons that have already closed stand first, and a
                // hairline marks where "now" falls between them and the ones
                // still to come.
                const marksNow = !fm.past && i > 0 && fullMoons[i - 1]?.past;
                return (
                  <React.Fragment key={i}>
                    {marksNow && (
                      <span
                        aria-hidden="true"
                        className="shrink-0 self-stretch my-1 w-px"
                        style={{ background: EDGE }}
                      />
                    )}
                    <button
                      onClick={() => setSelectedIdx(i)}
                      className="shrink-0 rounded-xl px-3 py-2 text-center transition border"
                      style={
                        active
                          ? { borderColor: GOLD, background: "#f9fbfd", boxShadow: "0 1px 2px rgba(42,35,28,0.05)" }
                          : { borderColor: "transparent", background: "transparent" }
                      }
                    >
                      <p
                        className="text-[11px] font-semibold whitespace-nowrap"
                        style={{ fontFamily: SERIF, color: active ? INK : MUTE, opacity: fm.past && !active ? 0.6 : 1 }}
                      >
                        {fm.dateLabel}
                      </p>
                      <p
                        className="text-[10px] mt-0.5 whitespace-nowrap"
                        style={{ fontFamily: SERIF, color: active ? PLUM : MUTE, opacity: fm.past && !active ? 0.6 : 1 }}
                      >
                        {ZODIAC_GLYPH[fm.moonSign]} {signName(fm.moonSign, lang)}
                      </p>
                    </button>
                  </React.Fragment>
                );
              })}
            </div>
          </FullMoonCard>

          {selected && (
            <>
              {/* The chart wheel */}
              <FullMoonCard className="px-4 sm:px-6 py-6">
                <div className="text-center mb-1">
                  <p className="text-[15px] font-semibold" style={{ fontFamily: SERIF, color: INK }}>
                    {L.moonIn} {signName(selected.moonSign, lang)} {selected.moonDegree}°
                  </p>
                  <p className="text-[11px] italic mt-1" style={{ fontFamily: SERIF, color: MUTE }}>
                    {selected.dateLabel} — {L.illuminating(selected.house)}
                    {selected.past && ` (${L.passed})`}
                  </p>
                </div>
                <FullMoonWheel natal={data.natal} fullMoon={selected} />
              </FullMoonCard>

              {/* Where it lands, and what that house asks of you */}
              <FullMoonCard className="px-6 sm:px-8 py-7">
                <SectionLabel icon={HomeIcon}>{L.housePlacement}</SectionLabel>
                <p className="text-[15px] sm:text-[16px] leading-[1.7]" style={{ fontFamily: SERIF, color: INK }}>
                  {lang === "it" ? (
                    <>Questo plenilunio cade nella tua <strong style={{ color: PLUM }}>{ordinal_it(selected.house)} casa</strong>
                      {cuspSign && (
                        <> — la casa con <strong>{signName(cuspSign, "it")}</strong> {L.onCusp}</>
                      )}, la casa di <strong>{fullMoonHouseMeaning(selected.house, "it").name}</strong>.</>
                  ) : lang === "es" ? (
                    <>Este plenilunio cae en tu <strong style={{ color: PLUM }}>{ordinal_es(selected.house)} casa</strong>
                      {cuspSign && (
                        <> — la casa con <strong>{signName(cuspSign, "es")}</strong> {L.onCusp}</>
                      )}, la casa de <strong>{fullMoonHouseMeaning(selected.house, "es").name}</strong>.</>
                  ) : (
                    <>This full moon falls in your <strong style={{ color: PLUM }}>{ordinal(selected.house)} house</strong>
                      {cuspSign && (
                        <> — the house with <strong>{signName(cuspSign, "en")}</strong> {L.onCusp}</>
                      )}, the house of <strong>{fullMoonHouseMeaning(selected.house, "en").name}</strong>.</>
                  )}
                </p>
                {/* What the sign on this house's cusp adds to the reading: its
                    ruler, and the temperament the house is approached with. */}
                {cuspSign && (
                  <p className="text-[13.5px] leading-[1.85] italic mt-4" style={{ fontFamily: SERIF, color: MUTE }}>
                    {cuspReading(cuspSign, lang)}
                  </p>
                )}
                <p className="text-[13.5px] leading-[1.8] italic mt-2.5" style={{ fontFamily: SERIF, color: MUTE }}>
                  {L.governs(fullMoonHouseMeaning(selected.house, lang).desc)}
                </p>
                <div className="my-5 h-px" style={{ background: EDGE }} />
                {/* The full reading for this house: what the full moon harvests
                    here, what it brings to a head, and what it asks to release.
                    It lives in this card, so the interpretation below carries the
                    sign, the aspects and the chapter close without repeating it. */}
                <p className="text-[13.5px] leading-[1.9] whitespace-pre-line" style={{ fontFamily: SERIF, color: INK }}>
                  {fullMoonHouseMeaning(selected.house, lang).fullMoon}
                </p>
              </FullMoonCard>

              {/* The aspects the moon forms to the natal chart */}
              {selected.aspects.length > 0 && (
                <FullMoonCard tint className="px-6 sm:px-7 py-6">
                  <SectionLabel icon={Sparkles}>{L.aspects}</SectionLabel>
                  <div>
                    {selected.aspects.map((a, i) => (
                      <div
                        key={i}
                        className={i === 0 ? "pt-0 pb-3" : "pt-3 pb-3"}
                        style={i === 0 ? undefined : { borderTop: `1px solid ${EDGE}` }}
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 text-[12.5px] mb-1" style={{ fontFamily: SERIF, color: INK }}>
                          <span style={{ color: PLUM, fontWeight: 600 }}>{L.fullMoon}</span>
                          <span style={{ color: MUTE }}>{aspectName(a.aspect, lang)}</span>
                          <span style={{ fontWeight: 600 }}>{bodyName(a.planet, lang)}</span>
                          <span className="text-[10px] italic" style={{ color: MUTE }}>({L.orb} {a.orb}°)</span>
                        </div>
                        <p className="text-[12.5px] leading-[1.8] italic" style={{ fontFamily: SERIF, color: MUTE }}>
                          {describeFullMoonAspect(a.aspect, a.planet, lang)}
                        </p>
                      </div>
                    ))}
                  </div>
                </FullMoonCard>
              )}

              {/* The reading, whole */}
              {interpretation && (
                <FullMoonCard className="px-6 sm:px-8 py-7">
                  <p
                    className="text-[13.5px] leading-[1.95] italic whitespace-pre-line"
                    style={{ fontFamily: SERIF, color: INK }}
                  >
                    {interpretation}
                  </p>
                </FullMoonCard>
              )}
            </>
          )}

          <FullMoonGlossary />
        </div>
      )}

      {/* Keeping it, and passing it on */}
      {!loading && data && interpretation && (
        <div className="mt-5 space-y-4">
          <div className="flex justify-center">
            <button
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-6 py-2 rounded-full text-[12px] font-semibold tracking-wide transition-all hover:-translate-y-px active:translate-y-0"
              style={{
                fontFamily: SERIF,
                background: "#f9fbfd",
                color: "#8a6d2c",
                border: `1px solid ${GOLD}`,
                boxShadow: "0 1px 2px rgba(42,35,28,0.05)",
              }}
            >
              <Printer className="w-3.5 h-3.5" />
              {lang === "it" ? "Stampa / Salva" : lang === "es" ? "Imprimir / Guardar" : "Print / Save"}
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