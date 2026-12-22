import React, { useEffect, useState } from "react";
import { CalendarClock, Lock } from "lucide-react";
import { getAccessStatus, trialDaysLeft } from "@/lib/accessCheck";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";

const LOCALES = { en: "en-GB", it: "it-IT", es: "es-ES" };

/**
 * The member's own trial, stated plainly: the exact day it ends, and the fact
 * that it never turns into a charge. A 7-day pass that has run out is named the
 * same way, with its own ending date, since it is the last thing that lapsed.
 *
 * Read only — it never starts, extends or changes a trial; it reports what
 * get-access already decided.
 */
export default function TrialStatusNote({ variant = "panel", onSeePlans }) {
  const { t, lang } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!isAuthenticated) return;
    let active = true;
    getAccessStatus()
      .then((s) => {
        if (active) setStatus(s);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isAuthenticated]);

  // A subscribed member is already where this note would point them, and a
  // visitor has no trial of their own yet.
  const access = status?.access;
  if (access !== "trial" && access !== "expired") return null;

  const running = access === "trial";
  // A 7-day pass that has run out is the most recent thing that ended, so the
  // note has to name it — an older free trial's date would misstate both the
  // day access stopped and whether money was taken.
  const passEndedAt = status.pass_expires_date ? new Date(status.pass_expires_date) : null;
  const trialEndedAt = status.trial_end_date ? new Date(status.trial_end_date) : null;
  const passEnded = !running && !!passEndedAt && (!trialEndedAt || passEndedAt > trialEndedAt);
  const endDate = (passEnded ? passEndedAt : trialEndedAt)?.toLocaleDateString(
    LOCALES[lang] || LOCALES.en,
    { day: "numeric", month: "long", year: "numeric" }
  ) || null;
  const days = trialDaysLeft(status);

  const when = running
    ? endDate &&
      t("trial.status.endsOn", {
        date: endDate,
        days: days <= 1 ? t("trial.status.dayLeft") : t("trial.status.daysLeft", { n: days }),
      })
    : passEnded
      ? endDate && t("trial.status.passEndedOn", { date: endDate })
      : endDate && t("trial.status.expiredOn", { date: endDate });

  const title = t(
    running
      ? "trial.status.title"
      : passEnded
        ? "trial.status.passEndedTitle"
        : "trial.status.expiredTitle"
  );
  const body = [
    when,
    t(
      running
        ? "trial.status.noCharge"
        : passEnded
          ? "trial.status.passEndedBody"
          : "trial.status.expiredBody"
    ),
  ]
    .filter(Boolean)
    .join(" ");

  if (variant === "compact") {
    return (
      <div className="px-4 py-3 border-b border-neutral-800 bg-amber-500/10">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-200">
          {running ? (
            <CalendarClock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          ) : (
            <Lock className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          )}
          {title}
        </p>
        <p className="text-[11px] text-amber-100/70 mt-1 leading-relaxed">{body}</p>
        {!running && onSeePlans && (
          <button
            onClick={onSeePlans}
            className="mt-1.5 text-xs font-semibold text-red-600 hover:text-red-500 transition"
          >
            {t("trial.status.seePlans")}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="mb-6 flex items-start gap-3 rounded-2xl border border-neutral-800 bg-neutral-900 px-4 py-3.5 text-left">
      <div className="w-9 h-9 rounded-full bg-black/50 ring-1 ring-amber-500/20 flex items-center justify-center shrink-0">
        {running ? (
          <CalendarClock className="w-4 h-4 text-amber-300" />
        ) : (
          <Lock className="w-4 h-4 text-neutral-400" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-white">{title}</p>
        <p className="text-xs text-neutral-400 mt-1 leading-relaxed">{body}</p>
      </div>
    </div>
  );
}