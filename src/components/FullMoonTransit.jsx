import React, { useState, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Moon, Sparkles, Calendar, Home as HomeIcon } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import FullMoonWheel from "@/components/FullMoonWheel";
import FullMoonGlossary from "@/components/FullMoonGlossary";
import PlaceInput from "@/components/PlaceInput";
import CityScroll from "@/components/CityScroll";
import { describeFullMoonAspect } from "@/lib/fullMoonAspects";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import AmbientMusic from "@/components/AmbientMusic";
import ReadingShare from "@/components/ReadingShare";
import MysticWheel from "@/components/MysticWheel";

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

const HOUSE_MEANINGS = [
  { name: "Self & Identity", desc: "your sense of self, physical vitality, and the way you present to the world" },
  { name: "Values & Resources", desc: "your finances, personal possessions, and what you truly value" },
  { name: "Communication & Mind", desc: "your thinking, learning, close surroundings, and exchanges with siblings and neighbours" },
  { name: "Home & Roots", desc: "your family, ancestral foundations, and the private sanctuary of home" },
  { name: "Creativity & Joy", desc: "your self-expression, romance, play, and the children of your heart and mind" },
  { name: "Daily Rhythm & Health", desc: "your work routines, habits, body, and service to others" },
  { name: "Partnership & Bonds", desc: "your committed relationships, marriage, and one-to-one alliances" },
  { name: "Transformation & Intimacy", desc: "shared resources, deep intimacy, endings and rebirths, and what you merge with another" },
  { name: "Beliefs & Horizons", desc: "your worldview, higher learning, travel, and the search for meaning" },
  { name: "Calling & Reputation", desc: "your public role, career, and the legacy you are building in the world" },
  { name: "Community & Wishes", desc: "your friendships, hopes, and the collective circles you move within" },
  { name: "Solitude & the Unseen", desc: "your inner retreat, the unconscious, healing, and what is hidden or yet to be released" },
];

const ordinal = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
};

const HOUSE_MEANINGS_IT = [
  { name: "Sé e Identità", desc: "il tuo senso di sé, la vitalità fisica e il modo in cui ti presenti al mondo" },
  { name: "Valori e Risorse", desc: "le tue finanze, i beni personali e ciò che valorizzi davvero" },
  { name: "Comunicazione e Mente", desc: "il tuo pensiero, l'apprendimento, l'ambiente circostante e gli scambi con fratelli e vicini" },
  { name: "Casa e Radici", desc: "la tua famiglia, le fondamenta ancestrali e il santuario privato della casa" },
  { name: "Creatività e Gioia", desc: "la tua autoespressione, la romanità, il gioco e i figli del cuore e della mente" },
  { name: "Ritmo Quotidiano e Salute", desc: "le tue routine di lavoro, le abitudini, il corpo e il servizio agli altri" },
  { name: "Partnership e Legami", desc: "le tue relazioni impegnate, il matrimonio e le alleanze uno-a-uno" },
  { name: "Trasformazione e Intimità", desc: "le risorse condivise, l'intimità profonda, le fini e le rinascite, e ciò che fondi con un altro" },
  { name: "Credenze e Orizzonti", desc: "la tua visione del mondo, l'apprendimento superiore, i viaggi e la ricerca di significato" },
  { name: "Vocazione e Reputazione", desc: "il tuo ruolo pubblico, la carriera e l'eredità che stai costruendo nel mondo" },
  { name: "Comunità e Desideri", desc: "le tue amicizie, le speranze e i circoli collettivi in cui ti muovi" },
  { name: "Solitudine e l'Invisibile", desc: "il tuo ritiro interiore, l'inconscio, la guarigione e ciò che è nascosto o da rilasciare" },
];

const ordinal_it = (n) => {
  const words = ["prima", "seconda", "terza", "quarta", "quinta", "sesta", "settima", "ottava", "nona", "decima", "undicesima", "dodicesima"];
  return words[n - 1] || `${n}ª`;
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

export default function FullMoonTransit({ analysisTotalCount }) {
  const { lang, t } = useLanguage();
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("12:00");
  const [birthPlace, setBirthPlace] = useState("");
  const [coords, setCoords] = useState(null);
  const [refPlace, setRefPlace] = useState("");
  const [refCoords, setRefCoords] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedIdx, setSelectedIdx] = useState(0);

  useEffect(() => {
    base44.auth.me().then((u) => {
      setName(displayName(u));
    }).catch(() => {});
  }, []);

  // Use the count already fetched by Home so we don't make a redundant API
  // call on mount. Treat null (still loading) as locked so the heavy form
  // never flashes for users who can't use the feature yet.
  const locked = (analysisTotalCount ?? 0) < 400;

  const canSubmit = isValidBirthDate(birthDate) && coords;

  const generate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    setData(null);
    setSelectedIdx(0);
    try {
      const res = await base44.functions.invoke("full-moon-transit", {
        person: {
          name, date: birthDate, time: birthTime, place: birthPlace,
          lat: coords.lat, lon: coords.lon, timezone: coords.timezone,
        },
        referenceLocation: refCoords
          ? { lat: refCoords.lat, lon: refCoords.lon, timezone: refCoords.timezone, place: refPlace }
          : (refPlace ? { place: refPlace } : null),
        lang,
      });
      if (res.data?.error) {
        setError(res.data.error);
      } else {
        setData(res.data);
      }
    } catch (e) {
      setError(e?.message || "The lunar path could not be traced right now.");
    }
    setLoading(false);
  };

  const fullMoons = data?.fullMoons || [];
  const selected = fullMoons[selectedIdx];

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
              The Lunar Path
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
            </div>
            <div className="space-y-5 mt-5 sm:mt-0">
              <FieldRow letter="T" label="Time of birth">
                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className={inputClass}
                    style={inputStyle}
                  />
                  <button type="button" onClick={() => setBirthTime("12:00")} className="shrink-0 text-[10px] italic px-2 py-0.5 rounded transition-opacity hover:opacity-70" style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9b896", background: "rgba(255,255,255,0.4)" }}>
                    {lang === "it" ? "Ora ignota" : "Time unknown"}
                  </button>
                </div>
              </FieldRow>
              <FieldRow letter="P" label="Place of birth">
                <PlaceInput
                  value={birthPlace}
                  onChange={setBirthPlace}
                  onCoords={setCoords}
                  placeholder="e.g. Brisbane, Australia"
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
                  Choose this place from the world atlas above to confirm its location.
                </p>
              )}
            </div>
          </div>

          {/* Location of reference — optional */}
          <div className="mt-6 pt-5 border-t" style={{ borderColor: "#c9b89660" }}>
            <p className="text-xs italic mb-3 text-center max-w-lg mx-auto" style={{ fontFamily: SERIF, color: MUTE }}>
              {lang === "it"
                ? "Dove ti trovi ora? Il luogo di riferimento determina l'ascendente e le case per ogni plenilunio. Se lo lasci vuoto, si usa il luogo di nascita."
                : lang === "es"
                  ? "¿Dónde estás ahora? El lugar de referencia determina el ascendente y las casas para cada plenilunio. Déjalo vacío para usar tu lugar de nacimiento."
                  : "Where are you now? The location of reference sets the ascendant and houses for each full moon. Leave blank to use your birth place."}
            </p>
            <div className="max-w-md mx-auto space-y-3">
              <FieldRow letter="R" label={lang === "it" ? "Luogo di riferimento (facoltativo)" : lang === "es" ? "Lugar de referencia (opcional)" : "Location of reference (optional)"}>
                <PlaceInput
                  value={refPlace}
                  onChange={setRefPlace}
                  onCoords={setRefCoords}
                  placeholder={lang === "it" ? "es. Roma, Italia" : lang === "es" ? "ej. Madrid, España" : "e.g. Rome, Italy"}
                  inputClass={inputClass}
                  inputStyle={inputStyle}
                />
              </FieldRow>
              <CityScroll
                selectedPlace={refPlace}
                onSelect={(label, lat, lon, timezone) => {
                  setRefPlace(label);
                  setRefCoords({ lat, lon, timezone });
                }}
              />
              {refPlace && !refCoords && (
                <p className="text-[10px] italic" style={{ fontFamily: SERIF, color: "#a04040" }}>
                  {lang === "it"
                    ? "Scegli questo luogo dall'atlante per confermare la posizione."
                    : lang === "es"
                      ? "Elige este lugar del atlas mundial para confirmar su ubicación."
                      : "Choose this place from the world atlas to confirm its location."}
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
                {loading ? "The moon is rising…" : "Reveal the lunar path"}
              </span>
            </button>
          </div>
          {!canSubmit && (
            <p className="text-center text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {(!isValidBirthDate(birthDate))
                ? "A valid date of birth is required to trace the lunar path."
                : "Please choose a birth place from the world atlas to confirm its location."}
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
              {lang === "it" ? "I Prossimi Dodici Pleniluni" : "The Next Twelve Full Moons"}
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
                    {ZODIAC_GLYPH[fm.moonSign]} {fm.moonSign}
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
                  {lang === "it" ? "Plenilunio in" : "Full Moon in"} {selected.moonSign} {selected.moonDegree}°
                </h3>
                <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
                  {selected.dateLabel} — {lang === "it" ? `che illumina la tua ${ordinal_it(selected.house)} casa` : `illuminating your ${ordinal(selected.house)} house`}
                  {refPlace && selected.risingSign && (
                    <> · {lang === "it" ? "ascendente" : lang === "es" ? "ascendente" : "rising"} {selected.risingSign}</>
                  )}
                </p>
                <FullMoonWheel natal={data.natal} fullMoon={selected} />
              </div>

              {/* House placement */}
              <div
                className="p-5 rounded-2xl"
                style={{
                  background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
                  boxShadow: "0 4px 24px rgba(120,130,145,0.1)",
                }}
              >
                <h4 className="text-xs font-semibold uppercase tracking-wide mb-2 flex items-center gap-1.5" style={{ fontFamily: SERIF, color: MUTE }}>
                  <HomeIcon className="w-3.5 h-3.5" /> {lang === "it" ? "Posizione nella Casa" : "House Placement"}
                </h4>
                <p className="text-[17px] leading-relaxed mb-2" style={{ fontFamily: SERIF, color: INK }}>
                  {lang === "it" ? (
                    <>Questo plenilunio cade nella tua <strong style={{ color: '#6b3a8a' }}>{ordinal_it(selected.house)} casa</strong>
                      {cuspSignOf(selected.houses, selected.house) && (
                        <> — la casa con <strong>{cuspSignOf(selected.houses, selected.house)}</strong> sul cuspide</>
                      )}, la casa di <strong>{HOUSE_MEANINGS_IT[selected.house - 1].name}</strong>.</>
                  ) : (
                    <>This full moon falls in your <strong style={{ color: '#6b3a8a' }}>{ordinal(selected.house)} house</strong>
                      {cuspSignOf(selected.houses, selected.house) && (
                        <> — the house with <strong>{cuspSignOf(selected.houses, selected.house)}</strong> on its cusp</>
                      )}, the house of <strong>{HOUSE_MEANINGS[selected.house - 1].name}</strong>.</>
                  )}
                </p>
                <p className="text-[14px] leading-relaxed italic" style={{ fontFamily: SERIF, color: MUTE }}>
                  {lang === "it" ? (
                    <>Questa casa governa {HOUSE_MEANINGS_IT[selected.house - 1].desc}. Un plenilunio qui è un transito di Luna alla massima forza in questo regno — ciò che si stava silenziosamente costruendo durante le settimane di crescita ora diventa visibile e raggiunge un punto di svolta. Questo è l'inizio di un capitolo in questa casa; il prossimo plenilunio in questo stesso segno, all'incirca sei mesi da ora, lo chiuderà.</>
                  ) : (
                    <>This house governs {HOUSE_MEANINGS[selected.house - 1].desc}. A full moon here is a Moon transit turned to full strength in this realm — what was quietly building under the waxing weeks now becomes visible and reaches a turning point. This is the opening of a chapter in this house; the next full moon in this same sign, roughly six months from now, will close it.</>
                  )}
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
                    <Sparkles className="w-3.5 h-3.5" /> {lang === "it" ? "Aspetti che il plenilunio forma ai tuoi pianeti e angoli natali" : "Aspects the full moon forms to your natal planets & angles"}
                  </h4>
                  <div className="space-y-3">
                    {selected.aspects.map((a, i) => (
                      <div key={i} className="rounded-lg p-3" style={{ background: "rgba(255,255,255,0.35)", border: "1px solid rgba(197,160,89,0.25)" }}>
                        <div className="flex items-baseline gap-2 text-[14px] mb-1" style={{ fontFamily: SERIF, color: INK }}>
                          <span className="text-[#6b3a8a] font-semibold">{lang === "it" ? "Plenilunio" : "Full Moon"}</span>
                          <span style={{ color: MUTE }}>{a.aspect}</span>
                          <span className="font-semibold">{a.planet}</span>
                          <span className="text-[11px] italic" style={{ color: MUTE }}>(orb {a.orb}°)</span>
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
              {selected.interpretation && (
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
                    className="text-[15px] leading-relaxed italic px-2"
                    style={{ fontFamily: SERIF, color: INK }}
                  >
                    {selected.interpretation}
                  </p>
                </div>
              )}
            </>
          )}

          <FullMoonGlossary />
        </div>
      )}

      {/* Share buttons */}
      {!loading && data && selected?.interpretation && (
        <div className="mt-4">
          <ReadingShare
            title={`Full Moon in ${selected.moonSign} — ${selected.dateLabel}`}
            text={selected.interpretation}
            theme="fullmoon"
          />
        </div>
      )}
    </div>
  );
}