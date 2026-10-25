import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import DailiesScroll from "@/components/dailies/DailiesScroll";
import DailiesGate from "@/components/dailies/DailiesGate";
import DailyGuidanceCard from "@/components/dailies/DailyGuidanceCard";
import MysticWheel from "@/components/MysticWheel";
import ReadingShare from "@/components/ReadingShare";
import { saveBirthDetails } from "@/lib/birthDetails";
import { getAccessStatus, hasAccess } from "@/lib/accessCheck";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const LOCALES = { en: "en-AU", it: "it-IT", es: "es-ES" };

// Codes the brief's function returns when the member's own detail cannot be
// read. They are answered here, in the member's language, rather than shown as
// the function's English.
const ERROR_KEYS = {
  bad_date: "dailies.errDate",
  birth_details_missing: "dailies.needValidDate",
  place_not_found: "dailies.errPlace",
};

// Dailies — the day's brief, read from the member's own sky.
//
// The chart is returned from the birth details on the scroll, then today's
// passage of the Sun, the Moon, Mercury, Venus, Mars and asteroid 27719 Fast is
// compared against it. What comes back is around a hundred and ninety words of
// real-life guidance with the astrology left behind the curtain: what to do,
// what to watch, what is better left until tomorrow.
//
// Nothing is held between casts, so the brief on the screen is always the day it
// is, in the language it was asked for. Only a member who can actually read the
// brief ever sees the scroll: everyone else is sent to sign in or to the plans.

export default function Dailies() {
  const { lang, t } = useLanguage();
  const { user, isAuthenticated, navigateToLogin, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [guidance, setGuidance] = useState("");
  const [readingDate, setReadingDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Whether the brief is open to this member. null means still being checked,
  // so the form is never handed to someone who cannot cast it.
  const [entitled, setEntitled] = useState(null);
  // Set when the function itself refuses a cast, so the screen matches what the
  // server just said instead of what it assumed.
  const [refusedGate, setRefusedGate] = useState(null);
  const briefRef = useRef(null);
  // The details the brief on the screen was cast from, so the midnight rollover
  // below can cast the new day's brief without the member filling the scroll in
  // a second time.
  const lastCast = useRef(null);

  useEffect(() => {
    if (!isAuthenticated) {
      setEntitled(false);
      return;
    }
    let active = true;
    const read = (force) =>
      getAccessStatus({ force })
        .then((status) => {
          if (!active) return;
          const open = hasAccess(status);
          setEntitled(open);
          // Access granted a moment ago — a plan taken in another tab or window
          // — clears the refusal this screen was still holding.
          if (open) setRefusedGate(null);
        })
        .catch(() => { if (active) setEntitled(false); });
    read(false);
    // Coming back to the app is exactly when a member who has just subscribed
    // expects the brief to open, so the status is re-read rather than cached.
    const onVisible = () => { if (document.visibilityState === "visible") read(true); };
    document.addEventListener("visibilitychange", onVisible);
    return () => { active = false; document.removeEventListener("visibilitychange", onVisible); };
  }, [isAuthenticated, user?.id]);

  // A brief is written in one language only. Switching language takes the old
  // one off the screen, so nobody reads a brief in the language they just left.
  useEffect(() => {
    setGuidance("");
    setReadingDate("");
    setError("");
  }, [lang]);

  // The brief opens below the scroll, so on a phone bring it up under the
  // reader's eyes rather than leaving them on the form they just filled in.
  useEffect(() => {
    if (guidance) briefRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [guidance]);

  const dateLabel = readingDate
    ? new Date(`${readingDate}T12:00:00`).toLocaleDateString(LOCALES[lang] || LOCALES.en, {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

  const read = async (person) => {
    // Remembered so the rollover below can cast the new day from the same details.
    lastCast.current = person;
    setLoading(true);
    setError("");
    setGuidance("");
    setReadingDate("");
    // The details belong to the member rather than to this screen, so they are
    // kept on the profile and come back on the scroll next time. A save that
    // fails never costs the brief.
    saveBirthDetails({
      date: person.date,
      time: person.time,
      place: person.place,
      lat: person.lat,
      lon: person.lon,
      timezone: person.timezone,
    })
      // The profile is re-read so this session's copy carries them too.
      .then(() => refreshUser?.())
      .catch(() => {});
    try {
      const res = await base44.functions.invoke("dailies", {
        person,
        lang,
        // The member's own day: the brief turns over at their midnight, not UTC's.
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      });
      const data = res?.data || {};
      if (data.error) {
        // A refused cast is a state of access, not a fault of the day: the gate
        // says it in the member's own language instead of the server's English.
        if (data.errorCode === "sign_in_required") setRefusedGate("signin");
        else if (data.errorCode === "subscription_required") setRefusedGate("expired");
        else setError(ERROR_KEYS[data.errorCode] ? t(ERROR_KEYS[data.errorCode]) : t("dailies.failed"));
      } else {
        setGuidance(data.guidance || "");
        setReadingDate(data.date || "");
      }
    } catch (e) {
      const status = e?.response?.status || e?.status;
      if (status === 401) setRefusedGate("signin");
      else if (status === 403) setRefusedGate("expired");
      else setError(t("dailies.failed"));
    }
    setLoading(false);
  };

  // The brief belongs to the member's own calendar day: their midnight is what
  // turns it over, never the hour the app happened to be opened at. If midnight
  // rings while the app is open, yesterday's brief is cast again for the new day
  // rather than left standing on the screen as though the day had not changed.
  useEffect(() => {
    if (!guidance) return;
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const id = setInterval(() => {
      const today = new Date().toLocaleDateString('en-CA', { timeZone: zone });
      if (readingDate && today !== readingDate && lastCast.current) read(lastCast.current);
    }, 60000);
    return () => clearInterval(id);
  }, [guidance, readingDate]);

  const gate =
    refusedGate ||
    (!isAuthenticated ? "signin" : entitled === null ? "checking" : entitled ? null : "expired");

  return (
    <div className="max-w-3xl mx-auto">
      {gate ? (
        <DailiesGate mode={gate} onSignIn={navigateToLogin} onUpgrade={() => navigate("/plans")} />
      ) : (
        <>
          <DailiesScroll onCast={read} loading={loading} />

          {error && (
            <p className="mt-4 text-center text-sm" style={{ fontFamily: SERIF, color: "#a04040" }}>
              {error}
            </p>
          )}

          {loading && <MysticWheel />}

          {!loading && guidance && (
            <div ref={briefRef} className="scroll-mt-24">
              <DailyGuidanceCard guidance={guidance} dateLabel={dateLabel} />
              <div className="mt-4">
                <ReadingShare title={`${t("dailies.heading")} — ${dateLabel}`} text={guidance} theme="candy" />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}