import React, { useEffect, useRef, useState } from "react";
import { Sun, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { displayName } from "@/lib/userName";
import { useAuth } from "@/lib/AuthContext";
import PlaceInput from "@/components/PlaceInput";
import CityScroll from "@/components/CityScroll";
import AmbientMusic from "@/components/AmbientMusic";
import { CANDY, CANDY_CSS, CANDY_STRIP, CANDY_SURFACE } from "@/components/dailies/candyTheme";
import { readBirthDetails, readGuestBirthDetails } from "@/lib/birthDetails";
import { isValidBirthDate, MIN_BIRTH_DATE, MAX_BIRTH_DATE } from "@/lib/birthDate";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The birth details the daily brief is read from — the same four fields the
// Astro reading asks for, because the same chart has to be exact.
//
// The scroll is dressed in Candy Confetti — a warm pink surface with tangerine
// and mint confetti drifting through it — so Dailies never reads as the
// parchment Astro reading. The theme itself lives in candyTheme, shared with
// the "What this is" popup above it.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const { orange: ORANGE, mint: MINT, ink: INK, label: LABEL, mute: MUTE } = CANDY;

function FieldRow({ letter, label, tone = "orange", children }) {
  const badge =
    tone === "mint"
      ? { background: MINT, boxShadow: "0 2px 0 #3ba77a" }
      : { background: ORANGE, boxShadow: "0 2px 0 #db6427" };

  return (
    <div className="flex flex-col gap-[7px]">
      <div className="flex items-center gap-[9px]">
        <span
          className="w-[27px] h-[27px] shrink-0 flex items-center justify-center text-[12px] font-extrabold text-white rounded-[9px]"
          style={badge}
        >
          {letter}
        </span>
        <label className="text-[12px] font-extrabold uppercase" style={{ color: LABEL, letterSpacing: "0.045em" }}>
          {label}
        </label>
      </div>
      {children}
    </div>
  );
}

export default function DailiesScroll({ onCast, loading, onDetailsChange }) {
  const { t } = useLanguage();
  const { user, isAuthenticated, isLoadingAuth } = useAuth();
  const [name, setName] = useState("");
  // A name the member has typed is theirs to keep — the profile never overwrites it.
  const nameTouched = useRef(false);
  // The saved details are written on the scroll once, and never again, so
  // anything the member changes afterwards stays theirs.
  const written = useRef(false);
  const [birthDate, setBirthDate] = useState("");
  const [birthTime, setBirthTime] = useState("12:00");
  // The member can say the hour is unknown. The chart still needs an hour to be
  // cast at all, so noon is what the field shows, but the reading is told there
  // is no real time — which is why the scroll reports an empty time rather than
  // that noon: a guessed hour must never reach the brief as the member's own.
  const [timeUnknown, setTimeUnknown] = useState(false);
  const [birthPlace, setBirthPlace] = useState("");
  const [coords, setCoords] = useState(null);

  useEffect(() => {
    // The auth layer already holds the profile, so the scroll opens written
    // with the member's own details — the name they go by, and the birth
    // details they kept the last time they cast a reading. me() only covers
    // the moment before the profile arrives. Everything stays editable.
    const writeSaved = (saved) => {
      if (!saved) return;
      setBirthDate(saved.date);
      if (saved.time) setBirthTime(saved.time);
      // A chart saved without an hour was one the member left unknown, so the
      // scroll opens the same way instead of quietly making noon exact.
      else setTimeUnknown(true);
      setBirthPlace(saved.place);
      if (saved.coords) setCoords(saved.coords);
    };
    const writeScroll = (u) => {
      if (!u || written.current) return;
      written.current = true;
      if (!nameTouched.current) setName(displayName(u));
      writeSaved(readBirthDetails(u));
    };
    // Nothing is written until the session has answered, or a member's own
    // details would be replaced by an empty visitor scroll.
    if (isLoadingAuth) return;
    if (user) {
      writeScroll(user);
      return;
    }
    if (isAuthenticated) {
      base44.auth.me().then(writeScroll).catch(() => {});
      return;
    }
    // A visitor's details are kept in their own browser, so the second and third
    // briefs open with the scroll already written instead of asking again.
    written.current = true;
    writeSaved(readGuestBirthDetails());
  }, [user?.id, isLoadingAuth, isAuthenticated]);

  // The details as they stand in the form, reported up as they change: the brief
  // on the screen belongs to the details it was read from, and is taken down when
  // the form no longer holds them.
  const detailsSig = [birthDate, timeUnknown ? "" : birthTime, birthPlace, coords?.lat ?? "", coords?.lon ?? ""].join("|");
  useEffect(() => { onDetailsChange?.(detailsSig); }, [detailsSig, onDetailsChange]);

  const dateOk = isValidBirthDate(birthDate);
  const canSubmit = dateOk && !!coords;

  const cast = () => {
    if (!canSubmit || loading) return;
    onCast({
      name,
      date: birthDate,
      time: timeUnknown ? "" : birthTime,
      place: birthPlace,
      lat: coords.lat,
      lon: coords.lon,
      timezone: coords.timezone,
    });
  };

  return (
    <div
      className="dailies-candy relative rounded-[24px] p-2 sm:rounded-[30px] sm:p-[10px]"
      style={CANDY_SURFACE}
    >
      <style>{CANDY_CSS}</style>

      <div className="h-2.5 rounded-[14px] sm:h-3 sm:rounded-[18px]" style={{ background: CANDY_STRIP }} />

      <div className="relative px-3.5 pt-5 pb-6 sm:px-[35px] sm:pt-[26px] sm:pb-[29px]">
        {/* Confetti — the scroll's signature: sprinkles and sparks drifting
            behind the form, so a glance never mistakes it for the Astro reading. */}
        <span className="candy-deco candy-sprinkle" style={{ left: "17px", top: "22px" }} />
        <span className="candy-deco candy-sprinkle candy-mint-piece hidden sm:block" style={{ left: "90px", top: "50px" }} />
        <span className="candy-deco candy-sprinkle candy-rose-piece hidden sm:block" style={{ right: "96px", top: "39px" }} />
        <span className="candy-deco candy-spark candy-spark-mint" style={{ left: "30px", top: "34%" }} />
        <span className="candy-deco candy-spark hidden sm:block" style={{ right: "24px", top: "64px" }} />
        <span className="candy-deco candy-spark candy-spark-rose hidden sm:block" style={{ right: "46px", bottom: "26px" }} />

        <div className="relative z-10">
          <div className="relative mb-[7px]">
            {/* The title stays centred on a phone, with the music toggle holding the
                right corner to itself, and takes its two suns back on wider screens. */}
            <div className="flex items-center justify-center gap-3 px-12 sm:px-0">
              <Sun className="candy-sun hidden sm:block w-[21px] h-[21px]" style={{ color: ORANGE }} />
              <h2
                className="text-center text-[20px] sm:text-[28px] font-extrabold"
                style={{ color: "#a9295a", letterSpacing: "-0.7px", lineHeight: 1.15 }}
              >
                {t("dailies.heading")}
              </h2>
              <Sun className="candy-sun hidden sm:block w-[21px] h-[21px]" style={{ color: ORANGE }} />
            </div>
            <div className="absolute top-0 right-0">
              <AmbientMusic track="dailies" tone="dark" />
            </div>
          </div>
          <p
            className="mx-auto mt-1.5 mb-5 max-w-[620px] text-center text-[13.5px] italic sm:mt-2 sm:mb-[26px] sm:text-[14px]"
            style={{ fontFamily: SERIF, color: MUTE, lineHeight: 1.6 }}
          >
            {t("dailies.intro.description")}
          </p>

          <div className="grid gap-[18px] sm:grid-cols-2 sm:gap-[28px]">
            <div className="flex flex-col gap-[18px] sm:gap-[19px]">
              <FieldRow letter="N" label={t("astro.yourName")}>
                <input
                  value={name}
                  onChange={(e) => { nameTouched.current = true; setName(e.target.value); }}
                  placeholder={t("analyze.whoPlaceholder")}
                  className="candy-input"
                />
              </FieldRow>
              <FieldRow letter="D" label={t("astro.yourDate")}>
                <input
                  type="date"
                  min={MIN_BIRTH_DATE}
                  max={MAX_BIRTH_DATE}
                  value={birthDate}
                  onChange={(e) => setBirthDate(e.target.value)}
                  className="candy-input"
                />
                <p className="candy-hint">
                  {t("astro.datePlaceholder")}
                </p>
                {birthDate && !dateOk && (
                  <p className="candy-hint italic" style={{ color: "#a04040" }}>
                    {t("astro.validDate")}
                  </p>
                )}
              </FieldRow>
            </div>

            <div className="flex flex-col gap-[18px] sm:gap-[19px]">
              <FieldRow letter="T" label={t("astro.yourTime")} tone="mint">
                <div className="flex flex-wrap items-center gap-2.5">
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => {
                      setTimeUnknown(false);
                      setBirthTime(e.target.value);
                    }}
                    className="candy-input min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setTimeUnknown(true);
                      setBirthTime("12:00");
                    }}
                    className="candy-unknown"
                  >
                    {t("astro.timeUnknown")}
                  </button>
                </div>
              </FieldRow>
              <FieldRow letter="P" label={t("astro.yourPlace")} tone="mint">
                <PlaceInput
                  value={birthPlace}
                  onChange={setBirthPlace}
                  onCoords={setCoords}
                  placeholder={t("astro.placePlaceholder")}
                  inputClass="candy-input"
                  parchment="#fff9fb"
                  parchmentShadow="#ffe4ed"
                  ink={INK}
                  mute="#a16e82"
                  gold="#f5bdd0"
                />
                <div className="candy-location-list">
                  <CityScroll
                    selectedPlace={birthPlace}
                    onSelect={(label, lat, lon, timezone) => {
                      setBirthPlace(label);
                      setCoords({ lat, lon, timezone });
                    }}
                  />
                </div>
                {birthPlace && !coords && (
                  <p className="candy-hint italic" style={{ color: "#a04040" }}>
                    {t("astro.confirmPlace")}
                  </p>
                )}
              </FieldRow>
            </div>
          </div>

          <div className="candy-rule" />
          {/* A full-width button on a phone: the one thing to tap, impossible to miss. */}
          <div className="flex justify-center">
            <button
              onClick={cast}
              disabled={!canSubmit || loading}
              className="candy-btn w-full sm:w-auto disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Sparkles className="w-[17px] h-[17px]" />
              <span>
                {loading ? t("dailies.reading") : t("dailies.generate")}
              </span>
            </button>
          </div>
          {!canSubmit && (
            <p className="candy-validation">
              {!dateOk ? t("dailies.needValidDate") : t("astro.confirmPlace")}
            </p>
          )}
        </div>
      </div>

      <div className="h-2.5 rounded-[14px] sm:h-3 sm:rounded-[18px]" style={{ background: CANDY_STRIP }} />
    </div>
  );
}