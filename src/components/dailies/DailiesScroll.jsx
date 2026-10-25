import React, { useEffect, useRef, useState } from "react";
import { Sun, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import { useAuth } from "@/lib/AuthContext";
import PlaceInput from "@/components/PlaceInput";
import CityScroll from "@/components/CityScroll";
import AmbientMusic from "@/components/AmbientMusic";
import { readBirthDetails } from "@/lib/birthDetails";
import { isValidBirthDate, MIN_BIRTH_DATE, MAX_BIRTH_DATE } from "@/lib/birthDate";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The birth details the daily brief is read from — the same four fields the
// Astro reading asks for, because the same chart has to be exact.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";
const SEAL = "#6b3a2a";

const inputClass =
  "w-full px-0 py-1 bg-transparent border-0 border-b focus:outline-none text-[15px] placeholder:text-[#b8a78a] transition-colors";
const inputStyle = { fontFamily: SERIF, color: INK, borderColor: "#c9b896" };

function FieldRow({ letter, label, children }) {
  return (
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

export default function DailiesScroll({ onCast, loading }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const [name, setName] = useState("");
  // A name the member has typed is theirs to keep — the profile never overwrites it.
  const nameTouched = useRef(false);
  // The saved details are written on the scroll once, and never again, so
  // anything the member changes afterwards stays theirs.
  const written = useRef(false);
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("12:00");
  const [birthPlace, setBirthPlace] = useState("");
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    // The auth layer already holds the profile, so the scroll opens written
    // with the member's own details — the name they go by, and the birth
    // details they kept the last time they cast a reading. me() only covers
    // the moment before the profile arrives. Everything stays editable.
    const writeScroll = (u) => {
      if (!u || written.current) return;
      written.current = true;
      if (!nameTouched.current) setName(displayName(u));
      const saved = readBirthDetails(u);
      if (!saved) return;
      setBirthDate(saved.date);
      if (saved.time) setBirthTime(saved.time);
      setBirthPlace(saved.place);
      if (saved.coords) setCoords(saved.coords);
    };
    if (user) {
      writeScroll(user);
      return;
    }
    base44.auth.me().then(writeScroll).catch(() => {});
  }, [user?.id]);

  const dateOk = isValidBirthDate(birthDate);
  const canSubmit = dateOk && !!coords;

  const cast = () => {
    if (!canSubmit || loading) return;
    onCast({
      name,
      date: birthDate,
      time: birthTime,
      place: birthPlace,
      lat: coords.lat,
      lon: coords.lon,
      timezone: coords.timezone,
    });
  };

  return (
    <div
      className="relative rounded-2xl shadow-md"
      style={{
        background: `linear-gradient(180deg, ${PARCHMENT} 0%, ${PARCHMENT_SHADOW} 100%)`,
        boxShadow: "0 4px 24px rgba(80,60,30,0.15), inset 0 0 60px rgba(180,150,100,0.12)",
      }}
    >
      <div className="h-3 rounded-t-2xl" style={{ background: `linear-gradient(180deg, #c9b896, ${PARCHMENT})` }} />

      <div className="px-4 sm:px-10 py-6 sm:py-8">
        {/* The title stays centred on a phone, with the music toggle holding the
            right corner to itself, and takes its two suns back on wider screens. */}
        <div className="relative mb-2">
          <div className="flex items-center justify-center gap-2.5 px-12 sm:px-0">
            <Sun className="w-5 h-5 hidden sm:block" style={{ color: GOLD }} />
            <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-center" style={{ fontFamily: SERIF, color: INK }}>
              {t("dailies.heading")}
            </h2>
            <Sun className="w-5 h-5 hidden sm:block" style={{ color: GOLD }} />
          </div>
          <div className="absolute top-0 right-0">
            <AmbientMusic track="astro" tone="dark" />
          </div>
        </div>
        <p className="text-sm text-center italic mb-8 max-w-xl mx-auto leading-relaxed" style={{ fontFamily: SERIF, color: MUTE }}>
          {t("dailies.intro.description")}
        </p>

        <div className="grid sm:grid-cols-2 gap-0 sm:gap-6">
          <div className="space-y-5">
            <FieldRow letter="N" label={t("astro.yourName")}>
              <input
                value={name}
                onChange={(e) => { nameTouched.current = true; setName(e.target.value); }}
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
              {birthDate && !dateOk && (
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
                <button
                  type="button"
                  onClick={() => setBirthTime("12:00")}
                  className="shrink-0 text-[10px] italic px-2 py-0.5 rounded transition-opacity hover:opacity-70"
                  style={{ fontFamily: SERIF, color: MUTE, border: "1px solid #c9b896", background: "rgba(255,255,255,0.4)" }}
                >
                  {t("astro.timeUnknown")}
                </button>
              </div>
            </FieldRow>
            <FieldRow letter="P" label={t("astro.yourPlace")}>
              <PlaceInput
                value={birthPlace}
                onChange={setBirthPlace}
                onCoords={setCoords}
                placeholder={t("astro.placePlaceholder")}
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

        <div
          className="w-full h-px mt-7 mb-6"
          style={{ background: "linear-gradient(90deg, transparent, rgba(197,160,89,0.55), transparent)" }}
        />
        {/* A full-width seal on a phone: the one thing to tap, impossible to miss. */}
        <div className="flex justify-center">
          <button
            onClick={cast}
            disabled={!canSubmit || loading}
            className="flex w-full sm:w-auto items-center justify-center gap-2 px-8 py-3.5 sm:py-3 rounded-full transition-all disabled:opacity-40 disabled:cursor-not-allowed hover:scale-105 active:scale-95"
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
              {loading ? t("dailies.reading") : t("dailies.generate")}
            </span>
          </button>
        </div>
        {!canSubmit && (
          <p className="text-center text-xs mt-3" style={{ fontFamily: SERIF, color: MUTE }}>
            {!dateOk ? t("dailies.needValidDate") : t("astro.confirmPlace")}
          </p>
        )}
      </div>

      <div className="h-3 rounded-b-2xl" style={{ background: `linear-gradient(0deg, #c9b896, ${PARCHMENT})` }} />
    </div>
  );
}