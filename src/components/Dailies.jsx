import React, { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import DailiesScroll from "@/components/dailies/DailiesScroll";
import DailyGuidanceCard from "@/components/dailies/DailyGuidanceCard";
import MysticWheel from "@/components/MysticWheel";
import ReadingShare from "@/components/ReadingShare";
import { saveBirthDetails } from "@/lib/birthDetails";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const LOCALES = { en: "en-AU", it: "it-IT", es: "es-ES" };

// Dailies — the day's brief, read from the member's own sky.
//
// The chart is returned from the birth details on the scroll, then today's
// passage of the Sun, the Moon, Mercury, Venus, Mars and asteroid 27719 Fast is
// compared against it. What comes back is about a hundred and fifty words of
// real-life guidance with the astrology left behind the curtain: what to do,
// what to watch, what is better left until tomorrow.
//
// The reading is held server-side for the day, so reopening Dailies on the same
// day — in the same language — shows the same brief and costs nothing.

export default function Dailies() {
  const { lang, t } = useLanguage();
  const { refreshUser } = useAuth();
  const [guidance, setGuidance] = useState("");
  const [readingDate, setReadingDate] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const briefRef = useRef(null);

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
        setError(data.error);
      } else {
        setGuidance(data.guidance || "");
        setReadingDate(data.date || "");
      }
    } catch (e) {
      setError(e?.message || t("dailies.failed"));
    }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto">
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
            <ReadingShare title={`${t("dailies.heading")} — ${dateLabel}`} text={guidance} theme="astro" />
          </div>
        </div>
      )}
    </div>
  );
}