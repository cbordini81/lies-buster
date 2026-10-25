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
//
// The scroll itself is dressed in Candy Confetti: a warm pink surface with
// tangerine and mint confetti drifting through it, so Dailies never reads as
// the parchment Astro reading. The theme lives here, scoped to this scroll.

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const PINK = "#ff5a8a";
const ORANGE = "#ff8a3d";
const MINT = "#6fe3b4";
const INK = "#55263c";
const LABEL = "#74334e";
const MUTE = "#89546a";

// Every hover, active, focus and motion the confetti theme is built on, scoped
// under .dailies-candy so nothing outside this form is touched.
const CANDY_CSS = `
.dailies-candy .candy-input{width:100%;height:45px;padding:0 13px;border:1.5px solid #f3a3ba;border-radius:13px;background:#fff;color:#55263c;font:500 14px system-ui,sans-serif;box-shadow:inset 0 2px 4px #a93b5810;transition:border-color .18s,box-shadow .18s}
.dailies-candy .candy-input::placeholder{color:#b98b9c}
.dailies-candy .candy-input:focus-visible{border-color:#ff5a8a;box-shadow:0 0 0 3px #ff5a8a24;outline:3px solid #6fe3b4;outline-offset:3px}
.dailies-candy .candy-unknown{flex:none;padding:8px 11px;border:1px solid #f1a0b8;border-radius:10px;background:#fff8fa;color:#97506a;font:italic 11px Georgia,serif;cursor:pointer;transition:background .18s,transform .18s}
.dailies-candy .candy-unknown:hover{background:#ffe0ea}
.dailies-candy .candy-unknown:active{transform:scale(.97)}
.dailies-candy .candy-unknown:focus-visible{outline:3px solid #6fe3b4;outline-offset:3px}
.dailies-candy .candy-location-list{display:flex;flex-direction:column;gap:6px;padding:8px;border:1px solid #f5bdd0;border-radius:13px;background:#fff9fb}
.dailies-candy .candy-rule{height:1px;margin:26px 0 22px;background:linear-gradient(90deg,transparent,#ff8a3d99 25%,#ff5a8a99 50%,#6fe3b499 75%,transparent)}
.dailies-candy .candy-btn{display:flex;align-items:center;justify-content:center;gap:9px;padding:13px 30px;border:2px solid #c83c69;border-radius:999px;background:linear-gradient(135deg,#ff8a3d,#ff5a8a 73%);color:#fff;font:800 14px system-ui,sans-serif;letter-spacing:.025em;box-shadow:inset 0 2px 0 #ffffff70,0 5px 12px #d74d7850;cursor:pointer;transition:box-shadow .18s,filter .18s,transform .18s}
.dailies-candy .candy-btn:hover{filter:saturate(1.12);box-shadow:inset 0 2px 0 #ffffff70,0 7px 16px #d74d7860}
.dailies-candy .candy-btn:active{transform:scale(.97)}
.dailies-candy .candy-btn:focus-visible{outline:3px solid #6fe3b4;outline-offset:3px}
.dailies-candy .candy-btn:disabled{opacity:.45;cursor:not-allowed}
.dailies-candy .candy-btn:disabled:hover{filter:none;box-shadow:inset 0 2px 0 #ffffff70,0 5px 12px #d74d7850}
.dailies-candy .candy-hint{margin:0 0 0 36px;color:#a16e82;font:11px Georgia,serif}
.dailies-candy .candy-validation{margin:12px 0 0;text-align:center;color:#89546a;font-size:12px}
.dailies-candy .candy-sun{animation:candy-twinkle 3s ease-in-out infinite}
.dailies-candy .candy-deco{position:absolute;z-index:0;pointer-events:none}
.dailies-candy .candy-sprinkle{width:6px;height:19px;border-radius:6px;background:#ff8a3d;animation:candy-drift 4.8s ease-in-out infinite}
.dailies-candy .candy-mint-piece{height:13px;background:#6fe3b4;animation-delay:-1.3s}
.dailies-candy .candy-rose-piece{height:13px;background:#ff5a8a;animation:candy-drift-rose 4.8s ease-in-out infinite;animation-delay:-2.1s}
.dailies-candy .candy-spark{width:8px;height:8px;border-radius:50%;background:#ff8a3d;animation:candy-float 5.4s ease-in-out infinite}
.dailies-candy .candy-spark-mint{background:#6fe3b4;animation-delay:-1.7s}
.dailies-candy .candy-spark-rose{background:#ff5a8a;animation-delay:-2.9s}
@keyframes candy-drift{0%,100%{transform:translateY(0) rotate(35deg)}50%{transform:translateY(9px) rotate(55deg)}}
@keyframes candy-drift-rose{0%,100%{transform:translateY(0) rotate(-55deg)}50%{transform:translateY(9px) rotate(-35deg)}}
@keyframes candy-float{0%,100%{transform:translateY(0)}50%{transform:translateY(-7px)}}
@keyframes candy-twinkle{0%,100%{transform:rotate(0)}50%{transform:rotate(18deg)}}
`;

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
      className="dailies-candy relative rounded-[30px] p-[10px]"
      style={{
        border: "2px solid #ff8bab",
        background: "radial-gradient(ellipse at 15% 0%, #fff7fa 0, #fff1f6 48%, #ffe4ed 100%)",
        boxShadow: "0 12px 34px rgba(203,53,104,.19), inset 0 1px 0 #fff",
      }}
    >
      <style>{CANDY_CSS}</style>

      <div className="h-3 rounded-[18px]" style={{ background: `linear-gradient(90deg, ${ORANGE}, ${PINK} 50%, ${MINT})` }} />

      <div className="relative px-4 sm:px-[35px] pt-[26px] pb-[29px]">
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
                className="text-center text-[22px] sm:text-[28px] font-extrabold"
                style={{ color: "#a9295a", letterSpacing: "-0.7px", lineHeight: 1.15 }}
              >
                {t("dailies.heading")}
              </h2>
              <Sun className="candy-sun hidden sm:block w-[21px] h-[21px]" style={{ color: ORANGE }} />
            </div>
            <div className="absolute top-0 right-0">
              <AmbientMusic track="astro" tone="dark" />
            </div>
          </div>
          <p
            className="mx-auto mt-2 mb-[26px] max-w-[620px] text-center italic"
            style={{ fontFamily: SERIF, color: MUTE, fontSize: "14px", lineHeight: 1.55 }}
          >
            {t("dailies.intro.description")}
          </p>

          <div className="grid sm:grid-cols-2 gap-0 sm:gap-[28px]">
            <div className="flex flex-col gap-[19px]">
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

            <div className="flex flex-col gap-[19px] mt-5 sm:mt-0">
              <FieldRow letter="T" label={t("astro.yourTime")} tone="mint">
                <div className="flex items-center gap-[9px]">
                  <input
                    type="time"
                    value={birthTime}
                    onChange={(e) => setBirthTime(e.target.value)}
                    className="candy-input min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => setBirthTime("12:00")}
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

      <div className="h-3 rounded-[18px]" style={{ background: `linear-gradient(90deg, ${ORANGE}, ${PINK} 50%, ${MINT})` }} />
    </div>
  );
}