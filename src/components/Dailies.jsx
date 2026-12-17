import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import DailiesScroll from "@/components/dailies/DailiesScroll";
import DailiesGate from "@/components/dailies/DailiesGate";
import DailyGuidanceCard from "@/components/dailies/DailyGuidanceCard";
import MysticWheel from "@/components/MysticWheel";
import PullToRefresh from "@/components/PullToRefresh";
import ReadingShare from "@/components/ReadingShare";
import useSaveBirthDetails from "@/hooks/useSaveBirthDetails";
import { getAccessStatus, hasAccess } from "@/lib/accessCheck";
import { saveGuestBirthDetails } from "@/lib/birthDetails";
import { visitorId, deviceKey } from "@/lib/visitorTracking";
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

// The details a brief was read from, written the member's own way: the date of
// birth, the hour where one was given, and the place. It is shown under the
// brief, so the chart behind the words is never a mystery and a change in the
// form is something they can watch arrive in the reading.
function formatChart(chart, lang) {
  if (!chart?.date) return "";
  const when = new Date(`${chart.date}T12:00:00`).toLocaleDateString(LOCALES[lang] || LOCALES.en, {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const parts = [when];
  if (chart.time) parts.push(chart.time);
  if (chart.place) parts.push(chart.place);
  return parts.join(" · ");
}

// What a cast was read from, in one string, so the details in the form can be
// compared against them at a glance.
function sigOf(d) {
  return [d?.date || "", d?.time || "", d?.place || "", d?.lat ?? "", d?.lon ?? ""].join("|");
}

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
  const { user, isAuthenticated, navigateToLogin } = useAuth();
  const navigate = useNavigate();
  const [guidance, setGuidance] = useState("");
  const [readingDate, setReadingDate] = useState("");
  // The birth details the brief on the screen was read from, and the details the
  // form holds right now. They are compared below: a brief never outlives the
  // details it belongs to.
  const [chartLabel, setChartLabel] = useState("");
  const [formSig, setFormSig] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Whether the access reading has arrived. null means still being checked: the
  // brief itself is one a day for a member who is not subscribed, so access is
  // what the server decides when the day is cast, not what this screen guesses.
  const [entitled, setEntitled] = useState(null);
  // Set when the function itself refuses a cast, so the screen matches what the
  // server just said instead of what it assumed.
  const [refusedGate, setRefusedGate] = useState(null);
  const briefRef = useRef(null);
  // The details the brief on the screen was cast from, so the midnight rollover
  // below can cast the new day's brief without the member filling the scroll in
  // a second time.
  const lastCast = useRef(null);
  // What the brief on the screen was cast from, so it can be taken down the
  // moment the form stops matching it, and what the form holds this instant — a
  // ref, because a cast in flight has to be able to see the details as they are
  // when it lands rather than as they were when it was asked for.
  const castSig = useRef("");
  const formSigRef = useRef("");
  // Set when the brief is recast by a pull-to-refresh, which brings it back in
  // place rather than jumping the reader down to it.
  const suppressScroll = useRef(false);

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
    setChartLabel("");
    setError("");
  }, [lang]);

  // The brief on the screen belongs to the details it was read from. The moment
  // those details change — a corrected date of birth, another hour, a different
  // place — the brief comes down with them, so nobody can ever read the previous
  // birth date's brief as though it were the new one's, and every reading on the
  // screen is one they asked for from the details in front of them.
  useEffect(() => {
    if (!castSig.current || !formSig || formSig === castSig.current) return;
    setGuidance("");
    setReadingDate("");
    setChartLabel("");
  }, [formSig]);

  // The brief opens below the scroll, so on a phone bring it up under the
  // reader's eyes rather than leaving them on the form they just filled in.
  useEffect(() => {
    if (!guidance) return;
    if (suppressScroll.current) {
      suppressScroll.current = false;
      return;
    }
    briefRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [guidance]);

  const dateLabel = readingDate
    ? new Date(`${readingDate}T12:00:00`).toLocaleDateString(LOCALES[lang] || LOCALES.en, {
        weekday: "long",
        day: "numeric",
        month: "long",
      })
    : "";

  // The details as the form holds them, reported by the scroll as they change.
  const handleFormDetails = useCallback((sig) => {
    formSigRef.current = sig;
    setFormSig(sig);
  }, []);

  const saveBirth = useSaveBirthDetails();

  const read = async (person) => {
    // Remembered so the rollover below can cast the new day from the same details.
    lastCast.current = person;
    castSig.current = sigOf(person);
    setLoading(true);
    setError("");
    setGuidance("");
    setReadingDate("");
    setChartLabel("");
    // The details belong to the member rather than to this screen, so they are
    // kept on the profile and come back on the scroll next time. A save that
    // fails never costs the brief.
    // Saved optimistically: the profile carries the new details at once, so
    // the scroll and the next cast read them without a re-fetch.
    if (isAuthenticated) {
      saveBirth.mutate({
        date: person.date,
        time: person.time,
        place: person.place,
        lat: person.lat,
        lon: person.lon,
        timezone: person.timezone,
      });
    } else {
      // A visitor has no profile to keep their details on, so their own browser
      // keeps them: the second and third briefs open already written.
      saveGuestBirthDetails(person);
    }
    try {
      const res = await base44.functions.invoke("dailies", {
        person,
        lang,
        // The member's own day: the brief turns over at their midnight, not UTC's.
        timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
        // A visitor is metered on the device that asked, so the three free
        // briefs follow the person rather than the network they are on.
        visitor_key: visitorId(),
        device_key: deviceKey(),
      });
      const data = res?.data || {};
      if (data.error) {
        // A refused cast is a state of access, not a fault of the day: the gate
        // says it in the member's own language instead of the server's English.
        if (data.errorCode === "sign_in_required") setRefusedGate("signin");
        else if (data.errorCode === "guest_limit_reached") setRefusedGate("guestLimit");
        else if (data.errorCode === "subscription_required") setRefusedGate("expired");
        else setError(ERROR_KEYS[data.errorCode] ? t(ERROR_KEYS[data.errorCode]) : t("dailies.failed"));
      } else if (!formSigRef.current || formSigRef.current === castSig.current) {
        // A cast can outlive the details it was asked for: the member may have
        // corrected the date of birth while the day was being read. When that has
        // happened the brief is not put on the screen at all, because it belongs
        // to a chart the form no longer holds.
        setGuidance(data.guidance || "");
        setReadingDate(data.date || "");
        setChartLabel(formatChart(data.chart, lang));
      }
    } catch (e) {
      const status = e?.response?.status || e?.status;
      if (status === 401) setRefusedGate("signin");
      // A 403 is a visitor whose three are spent, or a member whose access has
      // ended: the screen answers with the one that matches who is reading.
      else if (status === 403) setRefusedGate(isAuthenticated ? "expired" : "guestLimit");
      else setError(t("dailies.failed"));
    }
    setLoading(false);
  };

  // Pulling the reading down re-reads access and casts the day again from the
  // same details, so a lock that just opened, or a brief that failed to arrive,
  // is answered in place without leaving the screen.
  const refresh = async () => {
    const status = await getAccessStatus({ force: true }).catch(() => null);
    if (status) {
      const open = hasAccess(status);
      setEntitled(open);
      if (open) setRefusedGate(null);
    }
    if (!lastCast.current) return;
    suppressScroll.current = true;
    await read(lastCast.current);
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

  // A visitor is no longer sent to sign in up front: they read three briefs
  // first, and it is the server that says when those three are spent. A member
  // who has not subscribed still reads one brief a day, and the server says when
  // that one has been read.
  const gate =
    refusedGate ||
    (isAuthenticated && entitled === null ? "checking" : null);

  return (
    <PullToRefresh onRefresh={refresh}>
      <div className="max-w-3xl mx-auto">
        {gate ? (
          <DailiesGate mode={gate} onSignIn={navigateToLogin} onUpgrade={() => navigate("/plans")} />
        ) : (
          <>
            <DailiesScroll onCast={read} loading={loading} onDetailsChange={handleFormDetails} />

            {error && (
              <p className="mt-4 text-center text-sm" style={{ fontFamily: SERIF, color: "#a04040" }}>
                {error}
              </p>
            )}

            {loading && <MysticWheel />}

            {!loading && guidance && (
              <div ref={briefRef} className="scroll-mt-24">
                <DailyGuidanceCard guidance={guidance} dateLabel={dateLabel} chartLabel={chartLabel} />
                <div className="mt-4">
                  <ReadingShare title={`${t("dailies.heading")} — ${dateLabel}`} text={guidance} theme="candy" />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </PullToRefresh>
  );
}