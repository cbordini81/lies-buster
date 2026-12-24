import React, { useState, useEffect, useMemo, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { Sparkles, Printer } from "lucide-react";
import AngelIcon from "@/components/AngelIcon";
import AmbientMusic from "@/components/AmbientMusic";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import NatalWheel from "@/components/NatalWheel";
import SoulComparison from "@/components/SoulComparison";
import SoulAscendant from "@/components/SoulAscendant";
import SoulAspects from "@/components/SoulAspects";
import CityScroll from "@/components/CityScroll";
import { readBirthDetails } from "@/lib/birthDetails";
import useSaveBirthDetails from "@/hooks/useSaveBirthDetails";
import { isValidBirthDate, MIN_BIRTH_DATE, MAX_BIRTH_DATE } from "@/lib/birthDate";
import PlaceInput from "@/components/PlaceInput";
import { printSoulReading } from "@/lib/soulPrint";
import MysticWheel from "@/components/MysticWheel";
import ReadingShare from "@/components/ReadingShare";
import { planetName, zodiacName } from "@/lib/soulI18n";
import { composeComparisonInterpretations, composeAscendantInterpretation } from "@/lib/soulReading";
import { loadDraconicBooks } from "@/lib/draconicAspectMeanings";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2a2236";
const MUTE = "#6a5e7a";
const GOLD = "#b8b3cc";
const SILVER = "#d8d4e4";
const SILVER_DEEP = "#9a93b0";
const PARCHMENT = "#eceaf4";
const PARCHMENT_SHADOW = "#d8d4e8";
const SEAL = "#5a4a7a";
const DRACONIC_TINT = "#f0ecf8";
const SHIMMER_BG = "linear-gradient(110deg, #e8e6f0 0%, #f4f2fa 20%, #ffffff 40%, #cfc8e0 50%, #ffffff 60%, #f4f2fa 80%, #e8e6f0 100%)";
const SHIMMER_BG_DARK = "linear-gradient(110deg, #d8d4e8 0%, #e8e4f0 20%, #f0eef8 40%, #c0b8d4 50%, #f0eef8 60%, #e8e4f0 80%, #d8d4e8 100%)";

const ZODIAC_GLYPH = {
  Aries: "♈", Taurus: "♉", Gemini: "♊", Cancer: "♋", Leo: "♌", Virgo: "♍",
  Libra: "♎", Scorpio: "♏", Sagittarius: "♐", Capricorn: "♑", Aquarius: "♒", Pisces: "♓"
};

const PLANET_GLYPH = {
  Sun: "☉", Moon: "☽", Mercury: "☿", Venus: "♀", Mars: "♂",
  Jupiter: "♃", Saturn: "♄", Uranus: "♅", Neptune: "♆", Pluto: "♇", NorthNode: "☊",
  Vertex: "Vx",
  Pallas: "⚶", Juno: "⚵", Amor: "♥", Destinn: "✦", Valentine: "❤", Karma: "♾", Aura: "✺"
};

// The four angles of the chart cross — aspects to these are interpreted,
// angle-to-angle pairs are structural (always 0/180°) and so are skipped.
const ANGLE_BODIES = ['Ascendant', 'Descendant', 'Midheaven', 'IC'];
const ASPECT_DEFS = [
  { name: 'conjunction', angle: 0, orb: 8 },
  { name: 'opposition', angle: 180, orb: 8 },
  { name: 'trine', angle: 120, orb: 7 },
  { name: 'square', angle: 90, orb: 7 },
  { name: 'sextile', angle: 60, orb: 6 },
];

function computeChartAspects(bodies) {
  const names = Object.keys(bodies).filter((n) => bodies[n] && bodies[n].longitude != null);
  const aspects = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const a = names[i], b = names[j];
      if (ANGLE_BODIES.includes(a) && ANGLE_BODIES.includes(b)) continue;
      let d = Math.abs(bodies[a].longitude - bodies[b].longitude) % 360;
      if (d > 180) d = 360 - d;
      for (const asp of ASPECT_DEFS) {
        const orb = Math.abs(d - asp.angle);
        if (orb <= asp.orb) {
          aspects.push({ planetA: a, planetB: b, aspect: asp.name, orb: Math.round(orb * 100) / 100 });
          break;
        }
      }
    }
  }
  return aspects;
}



function FieldRow({ letter, label, children }) {
  return localize(
    <div className="flex items-start gap-3">
      <div
        className="w-8 h-8 rounded shrink-0 flex items-center justify-center text-sm font-bold mt-0.5"
        style={{
          fontFamily: SERIF,
          background: `linear-gradient(135deg, ${SILVER}, ${SILVER_DEEP})`,
          color: "#fff",
          boxShadow: "inset 0 1px 2px rgba(255,255,255,0.85), 0 1px 3px rgba(60,50,90,0.35)",
          border: "1px solid #8a83a0",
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
  "w-full px-0 py-1 bg-transparent border-0 border-b focus:outline-none text-[15px] placeholder:text-[#b0a8c8] transition-colors";
const inputStyle = {
  fontFamily: SERIF,
  color: INK,
  borderColor: "#c9c0e0",
};

export default function Soul() {
  const { lang, t } = useLanguage();
  // The member's own details come from their profile, and nothing is written
  // here by default: the two charts are never cast from figures nobody entered.
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("12:00");
  const [birthPlace, setBirthPlace] = useState("");
  const [coords, setCoords] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const resultsRef = useRef(null);

  const natalAspects = useMemo(() => (data ? computeChartAspects({ ...data.natal.planets, ...data.natal.angles }) : []), [data]);
  const draconicAspects = useMemo(() => (data ? computeChartAspects({ ...data.draconic.planets, ...data.draconic.angles }) : []), [data]);
  const comparisonInterpretations = useMemo(
    () => (data ? composeComparisonInterpretations(data.comparison, lang) : []),
    [data, lang]
  );
  const ascendantInterpretation = useMemo(
    () => (data ? composeAscendantInterpretation(data.natal?.angles?.Ascendant, data.draconic?.angles?.Ascendant, lang) : ""),
    [data, lang]
  );

  useEffect(() => {
    // Fetched while the chart is being cast, so the aspect readings are there
    // when the reading appears instead of after it.
    if (lang === "en") loadDraconicBooks();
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
          if (saved.coords) setCoords(saved.coords);
        }
      })
      .catch(() => {});
  }, []);

  const canSubmit = isValidBirthDate(birthDate) && coords;

  const saveBirth = useSaveBirthDetails();

  const generate = async () => {
    if (!canSubmit) return;
    setLoading(true);
    setError("");
    setData(null);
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
      const payload = {
        you: {
          name, date: birthDate, time: birthTime, place: birthPlace,
          ...(coords ? { lat: coords.lat, lon: coords.lon, timezone: coords.timezone } : {}),
        },
      };
      const res = await base44.functions.invoke("soul", { ...payload, lang });
      setData(res.data);
    } catch (e) {
      setError(
        e?.message ||
          (lang === "it"
            ? "Le stelle sono offuscate — riprova quando la notte si sarà schiarita."
            : lang === "es"
              ? "Las estrellas están veladas — vuelve a intentarlo cuando la noche se aclare."
              : "The stars are dim — try again when the night has cleared.")
      );
    }
    setLoading(false);
  };

  return localize(
    <div className="max-w-4xl mx-auto">
      {/* Scroll */}
      <div
        className="relative rounded-2xl shadow-md animate-soul-shimmer"
        style={{
          background: SHIMMER_BG,
          backgroundSize: "200% 100%",
          boxShadow: "0 4px 24px rgba(70,60,100,0.18), inset 0 0 60px rgba(200,195,220,0.18), inset 0 1px 0 rgba(255,255,255,0.6)",
        }}
      >
        <div className="h-3 rounded-t-2xl" style={{ background: `linear-gradient(180deg, ${SILVER_DEEP}, ${PARCHMENT})` }} />

        <div className="px-6 sm:px-10 py-8">
          {/* Title */}
          <div className="flex items-center justify-center gap-2.5 mb-2">
            <span className="animate-soul-glimmer" style={{ filter: "drop-shadow(0.6px 0.6px 0.6px rgba(20,15,35,1)) drop-shadow(-0.6px -0.6px 0.6px rgba(20,15,35,1)) drop-shadow(0 0 6px rgba(220,215,240,0.9))" }}>
              <AngelIcon className="w-5 h-5" style={{ filter: "drop-shadow(0.5px 0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(0 0 4px rgba(208,208,220,0.95))" }} />
            </span>
            <h2
              className="text-2xl font-semibold tracking-tight text-center"
              style={{
                fontFamily: SERIF,
                color: "#e8e8f0",
                textShadow:
                  "0 0 1px rgba(255,255,255,0.9), 0 0 4px rgba(232,232,240,0.95), 0 0 10px rgba(200,200,220,0.85), 0 0 18px rgba(180,180,210,0.7), 0 0 28px rgba(160,160,200,0.5), 0.5px 0.5px 0.5px rgba(20,15,35,0.9), -0.5px -0.5px 0.5px rgba(20,15,35,0.9)",
              }}
            >
              {lang === "it" ? "Anima" : lang === "es" ? "Alma" : "Soul"}
            </h2>
            <span className="animate-soul-glimmer" style={{ animationDelay: "1.75s", filter: "drop-shadow(0.5px 0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(0 0 4px rgba(208,208,220,0.95))" }}>
              <AngelIcon className="w-5 h-5" style={{ filter: "drop-shadow(0.5px 0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(0 0 4px rgba(208,208,220,0.95))" }} />
            </span>
            <div className="ml-1"><AmbientMusic track="soul" tone="dark" /></div>
          </div>
          <p
            className="text-sm text-center italic mb-2 max-w-xl mx-auto leading-relaxed"
            style={{ fontFamily: SERIF, color: MUTE }}
          >
            {lang === "it"
              ? "Confronta il tuo tema natale con il tema Draconico. Lo zodiaco Draconico sposta ogni pianeta in modo che il Nodo Nord cada a 0° Ariete, rivelando lo strato più profondo dell'anima."
              : lang === "es"
                ? "Compara tu carta natal con la carta dracónica. El zodíaco dracónico desplaza cada planeta para que el Nodo Norte caiga a 0° Aries, revelando la capa más profunda del alma."
                : "Compare your natal chart with the Draconic chart. The Draconic zodiac shifts every planet so the North Node falls at 0° Aries, revealing the soul's deeper layer."}
          </p>
          <p
            className="text-xs text-center mb-6 max-w-2xl mx-auto leading-relaxed"
            style={{ fontFamily: SERIF, color: MUTE }}
          >
            {lang === "it"
              ? "Mentre il tema natale descrive la tua personalità terrena, le inclinazioni e le sfide di questa vita, il tema draconico risale allo strato karmico dell'anima: le memorie, i doni e i nodi che porti da vite precedenti. È la carta dell'essenza, al di sotto della personalità. I pianeti che non si spostano di segno tra i due temi indicano dove anima e personalità sono già allineate; quelli che cambiano segno mostrano dove la tua espressione terrena differisce dal proposito più profondo dell'anima, e dove c'è spazio per integrare."
              : lang === "es"
                ? "Mientras la carta natal describe tu personalidad terrenal, tus inclinaciones y los retos de esta vida, la carta dracónica se remonta a la capa kármica del alma: las memorias, los dones y los nudos que traes de vidas anteriores. Es la carta de la esencia, por debajo de la personalidad. Los planetas que no cambian de signo entre las dos cartas indican dónde alma y personalidad ya están alineadas; los que cambian de signo muestran dónde tu expresión terrenal difiere del propósito más hondo del alma, y dónde hay espacio para integrar."
                : "While the natal chart describes your earthly personality, inclinations, and this life's challenges, the Draconic chart reaches into the soul's karmic layer: the memories, gifts, and knots you carry from past lives. It is the chart of essence, beneath the personality. Planets that do not shift sign between the two charts show where soul and personality are already aligned; those that change sign reveal where your worldly expression differs from the soul's deeper purpose, and where there is room to integrate."}
          </p>

          {/* Birth details form */}
          <div className="max-w-md mx-auto space-y-5">
            <FieldRow letter="N" label={lang === "it" ? "Il tuo nome" : lang === "es" ? "Tu nombre" : "Thy name"}>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t("analyze.whoPlaceholder")}
                className={inputClass}
                style={inputStyle}
              />
            </FieldRow>
            <FieldRow letter="D" label={lang === "it" ? "Data di nascita" : lang === "es" ? "Fecha de nacimiento" : "Date of birth"}>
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
                {lang === "it" ? "Giorno · Mese · Anno" : lang === "es" ? "Día · Mes · Año" : "Day · Month · Year"}
              </p>
              {birthDate && !isValidBirthDate(birthDate) && (
                <p className="text-[10px] italic mt-1" style={{ fontFamily: SERIF, color: "#a04040" }}>
                  {lang === "it" ? "Inserisci una data valida." : lang === "es" ? "Introduce una fecha válida." : "Please enter a valid date of birth."}
                </p>
              )}
            </FieldRow>
            <FieldRow letter="T" label={lang === "it" ? "Ora di nascita" : lang === "es" ? "Hora de nacimiento" : "Time of birth"}>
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
                  className="shrink-0 text-[10px] italic px-2 py-0.5 rounded transition-opacity hover:opacity-70"
                  style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9c0e0", background: "rgba(255,255,255,0.4)" }}
                >
                  {lang === "it" ? "Ora ignota" : lang === "es" ? "Hora desconocida" : "Time unknown"}
                </button>
              </div>
            </FieldRow>
            <FieldRow letter="P" label={lang === "it" ? "Luogo di nascita" : lang === "es" ? "Lugar de nacimiento" : "Place of birth"}>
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
                {lang === "it"
                  ? "Scegli questo luogo dall'atlante per confermare la posizione."
                  : lang === "es"
                    ? "Elige este lugar del atlas para confirmar su ubicación."
                    : "Choose this place from the world atlas to confirm its location."}
              </p>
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
                background: "linear-gradient(135deg, #c8c2dc 0%, #8a80a8 35%, #5a4a7a 65%, #9a8fb5 100%)",
                color: "#f4f2fa",
                boxShadow: "inset 0 2px 5px rgba(255,255,255,0.55), inset 0 -2px 4px rgba(50,40,80,0.4), 0 4px 12px rgba(60,50,90,0.45)",
                border: "2px solid #4a3a6a",
                textShadow: "0 1px 2px rgba(40,30,70,0.5)",
              }}
            >
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-semibold tracking-wide">
                {loading
                  ? (lang === "it" ? "Le stelle si allineano…" : lang === "es" ? "Las estrellas se alinean…" : "The stars are aligning…")
                  : (lang === "it" ? "Rivela la mia anima" : lang === "es" ? "Revela mi alma" : "Reveal my soul")}
              </span>
            </button>
          </div>
          {!canSubmit && (
            <p className="text-center text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
              {!isValidBirthDate(birthDate)
                ? (lang === "it" ? "È necessaria una data di nascita valida." : lang === "es" ? "Se necesita una fecha de nacimiento válida." : "A valid date of birth is required.")
                : (lang === "it"
                    ? "Scegli un luogo di nascita dall'atlante."
                    : lang === "es"
                      ? "Elige un lugar de nacimiento del atlas."
                      : "Please choose a birth place from the world atlas.")}
            </p>
          )}
        </div>

        <div className="h-3 rounded-b-2xl" style={{ background: `linear-gradient(0deg, ${SILVER_DEEP}, ${PARCHMENT})` }} />
      </div>

      {/* Loading — mystical wheel */}
      {loading && <MysticWheel lang={lang} />}

      {/* Error */}
      {!loading && error && (
        <div className="mt-6 p-5 rounded-2xl text-center" style={{ background: "#ece4f5", border: "1px solid #b8a0d4" }}>
          <p className="text-sm italic" style={{ fontFamily: SERIF, color: "#5a3a7a" }}>{error}</p>
        </div>
      )}

      {/* Results */}
      {!loading && data && (
        <>
          <div className="flex justify-center mt-6">
            <button
              onClick={() => printSoulReading({
                name, birthDate, birthTime, birthPlace,
                resultsHtml: resultsRef.current?.innerHTML || "",
                lang,
              })}
              className="group flex items-center gap-2 px-6 py-2.5 rounded-full transition-all hover:scale-105 active:scale-95"
              style={{
                fontFamily: SERIF,
                background: "linear-gradient(135deg, #e8e4f0 0%, #c8c2dc 50%, #9a93b0 100%)",
                color: "#3a2e4a",
                boxShadow: "inset 0 1px 2px rgba(255,255,255,0.7), 0 2px 8px rgba(60,50,90,0.25)",
                border: "1px solid #9a93b0",
              }}
            >
              <Printer className="w-4 h-4" />
              <span className="text-sm font-medium tracking-wide">
                {lang === "it" ? "Stampa / Salva" : lang === "es" ? "Imprimir / Guardar" : "Print / Save"}
              </span>
            </button>
          </div>

          <div ref={resultsRef}>
          {/* Side-by-side wheels */}
          <div className="mt-6 grid md:grid-cols-2 gap-4">
            <div
              className="p-5 rounded-2xl animate-soul-shimmer"
              style={{
                background: SHIMMER_BG_DARK,
                backgroundSize: "200% 100%",
                boxShadow: "0 4px 24px rgba(70,60,100,0.14), inset 0 1px 0 rgba(255,255,255,0.55)",
              }}
            >
              <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK, textShadow: "0 1px 1px rgba(255,255,255,0.6)" }}>
                {lang === "it" ? "Tema Natale" : lang === "es" ? "Carta natal" : "Natal Chart"}
              </h3>
              <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
                {lang === "it" ? "Le stelle alla tua nascita" : lang === "es" ? "Las estrellas en tu nacimiento" : "The stars at your birth"}
              </p>
              <NatalWheel natal={data.natal} aspects={natalAspects} planetsLabel={lang === "it" ? "Pianeti Natali" : lang === "es" ? "Planetas natales" : "Natal planets"} />
            </div>
            <div
              className="p-5 rounded-2xl animate-soul-shimmer"
              style={{
                background: SHIMMER_BG_DARK,
                backgroundSize: "200% 100%",
                boxShadow: "0 4px 24px rgba(80,60,110,0.14), inset 0 1px 0 rgba(255,255,255,0.6)",
              }}
            >
              <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: "#3a2e4a", textShadow: "0 1px 1px rgba(255,255,255,0.6)" }}>
                {lang === "it" ? "Tema Draconico" : lang === "es" ? "Carta dracónica" : "Draconic Chart"}
              </h3>
              <p className="text-xs italic mb-3 text-center" style={{ fontFamily: SERIF, color: "#5a4e6a" }}>
                {lang === "it" ? "Il Nodo Nord a 0° Ariete" : lang === "es" ? "El Nodo Norte a 0° Aries" : "North Node at 0° Aries"}
              </p>
              <NatalWheel natal={data.draconic} aspects={draconicAspects} planetsLabel={lang === "it" ? "Pianeti Draconici" : lang === "es" ? "Planetas dracónicos" : "Draconic planets"} variant="draconic" />
            </div>
          </div>

          {/* Ascendant comparison */}
          <SoulAscendant natal={data.natal} draconic={data.draconic} interpretation={ascendantInterpretation} />

          {/* Comparison table */}
          <div
            className="mt-6 p-5 sm:p-6 rounded-2xl animate-soul-shimmer"
            style={{
              background: SHIMMER_BG,
              backgroundSize: "200% 100%",
              boxShadow: "0 4px 24px rgba(70,60,100,0.12), inset 0 1px 0 rgba(255,255,255,0.55)",
            }}
          >
            <h3 className="text-sm font-semibold mb-1 text-center" style={{ fontFamily: SERIF, color: INK, textShadow: "0 1px 1px rgba(255,255,255,0.6)" }}>
              {lang === "it" ? "Confronto dei Pianeti" : lang === "es" ? "Comparación de planetas" : "Planetary Comparison"}
            </h3>
            <p className="text-xs italic mb-4 text-center" style={{ fontFamily: SERIF, color: MUTE }}>
              {lang === "it"
                ? `Offset Draconico: ${data.nodeOffset}° — ogni pianeta ruota di questo valore`
                : lang === "es"
                  ? `Desplazamiento dracónico: ${data.nodeOffset}° — cada planeta gira este valor`
                  : `Draconic offset: ${data.nodeOffset}° — every planet rotates by this amount`}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm" style={{ fontFamily: SERIF }}>
                <thead>
                  <tr style={{ borderBottom: `1px solid ${SILVER_DEEP}` }}>
                    <th className="text-left py-2 px-2 font-medium" style={{ color: MUTE }}></th>
                    <th className="text-center py-2 px-2 font-medium" style={{ color: MUTE }}>
                      {lang === "it" ? "Tema natale" : lang === "es" ? "Carta natal" : "Natal"}
                    </th>
                    <th className="text-center py-2 px-2 font-medium" style={{ color: "#3a2e4a" }}>
                      {lang === "it" ? "Draconico" : lang === "es" ? "Dracónica" : "Draconic"}
                    </th>
                    <th className="text-center py-2 px-2 font-medium" style={{ color: MUTE }}></th>
                  </tr>
                </thead>
                <tbody>
                  {data.comparison.map((row) => (
                    <tr key={row.planet} style={{ borderBottom: `1px solid ${SILVER_DEEP}40` }}>
                      <td className="py-2 px-2" style={{ color: INK }}>
                        <span className="text-base mr-1.5">{PLANET_GLYPH[row.planet] || ""}</span>
                        {planetName(row.planet, lang)}
                      </td>
                      <td className="py-2 px-2 text-center" style={{ color: INK }}>
                        <span className="text-base mr-1">{ZODIAC_GLYPH[row.natalSign] || ""}</span>
                        {zodiacName(row.natalSign, lang)} {row.natalDegree}°
                      </td>
                      <td className="py-2 px-2 text-center" style={{ color: "#3a2e4a" }}>
                        <span className="text-base mr-1">{ZODIAC_GLYPH[row.draconicSign] || ""}</span>
                        {zodiacName(row.draconicSign, lang)} {row.draconicDegree}°
                      </td>
                      <td className="py-2 px-2 text-center">
                        {row.shifted ? (
                          <span style={{ color: SEAL, fontSize: 11 }}>✦ {lang === "it" ? "spostato" : lang === "es" ? "desplazado" : "shifted"}</span>
                        ) : (
                          <span style={{ color: MUTE, fontSize: 11 }}>—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            </div>

            {/* Per-planet soul vs personality interpretation */}
            <SoulComparison comparison={data.comparison} interpretations={comparisonInterpretations} />

            {/* Draconic aspect interpretations — soul-level geometry */}
            <SoulAspects
              aspects={draconicAspects}
              title={lang === "it" ? "Aspetti del Tema Draconico" : lang === "es" ? "Aspectos de la carta dracónica" : "Draconic Aspects"}
              subtitle={lang === "it"
                ? "La geometria interiore dell'anima — come i pianeti si parlano nello strato karmico, al di sotto della personalità."
                : lang === "es"
                  ? "La geometría interior del alma — cómo los planetas se hablan entre sí en la capa kármica, por debajo de la personalidad."
                  : "The soul's inner geometry — how the planets speak to one another in the karmic layer beneath the personality."}
            />
          </div>

          {/* Print button at end of reading */}
          <div className="flex justify-center mt-6">
            <button
              onClick={() => printSoulReading({
                name, birthDate, birthTime, birthPlace,
                resultsHtml: resultsRef.current?.innerHTML || "",
                lang,
              })}
              className="group flex items-center gap-2 px-6 py-2.5 rounded-full transition-all hover:scale-105 active:scale-95"
              style={{
                fontFamily: SERIF,
                background: "linear-gradient(135deg, #e8e4f0 0%, #c8c2dc 50%, #9a93b0 100%)",
                color: "#3a2e4a",
                boxShadow: "inset 0 1px 2px rgba(255,255,255,0.7), 0 2px 8px rgba(60,50,90,0.25)",
                border: "1px solid #9a93b0",
              }}
            >
              <Printer className="w-4 h-4" />
              <span className="text-sm font-medium tracking-wide">
                {lang === "it" ? "Stampa / Salva" : lang === "es" ? "Imprimir / Guardar" : "Print / Save"}
              </span>
            </button>
          </div>

          {/* Share buttons */}
          <div className="mt-5">
            <ReadingShare
              title={lang === "it" ? "Anima — Tema Draconico" : lang === "es" ? "Alma — Carta dracónica" : "Soul — Draconic Chart"}
              text={lang === "it"
                ? `Confronto tra tema natale e tema draconico. Offset: ${data.nodeOffset}°. ${data.comparison.map((r) => `${planetName(r.planet, lang)}: ${zodiacName(r.natalSign, lang)} → ${zodiacName(r.draconicSign, lang)}`).join(", ")}.`
                : lang === "es"
                  ? `Comparación entre carta natal y carta dracónica. Desplazamiento: ${data.nodeOffset}°. ${data.comparison.map((r) => `${planetName(r.planet, lang)}: ${zodiacName(r.natalSign, lang)} → ${zodiacName(r.draconicSign, lang)}`).join(", ")}.`
                  : `Natal vs draconic chart comparison. Offset: ${data.nodeOffset}°. ${data.comparison.map((r) => `${r.planet}: ${r.natalSign} → ${r.draconicSign}`).join(", ")}.`}
              theme="soul"
            />
          </div>
          </>
          )}
          </div>
          );
          }