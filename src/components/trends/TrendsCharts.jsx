import React, { Suspense, useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import LoadingPlaceholder from "@/components/trends/LoadingPlaceholder";
import lazyWithRetry from "@/lib/lazyWithRetry";

const JourneyOak = lazyWithRetry(() => import("@/components/JourneyOak"));
const VolumeLedger = lazyWithRetry(() => import("@/components/VolumeLedger"));
const EMPTY_DATA = [];
const SERIF = { fontFamily: "Georgia, 'Goudy Old Style', serif" };

export default function TrendsCharts({ summary, loading, total, countLoading, astroUnlocked }) {
  const { t } = useTranslation();
  // These two pieces of art are the heaviest thing on the screen. They are let in
  // one paint after the tab opens, so the tap shows the screen at once and the art
  // fills in behind it, instead of holding the switch up while it mounts.
  const [artReady, setArtReady] = useState(false);
  useEffect(() => {
    let second;
    const first = requestAnimationFrame(() => {
      second = requestAnimationFrame(() => setArtReady(true));
    });
    return () => {
      cancelAnimationFrame(first);
      if (second) cancelAnimationFrame(second);
    };
  }, []);
  const waiting = loading || countLoading || !artReady;
  return (
    <>
      <Card className="p-6 rounded-2xl shadow-sm bg-journey-paper border-journey-border">
        <h3 className="text-sm font-semibold mb-1 text-journey-ink" style={SERIF}>{t("trends.elevation")}</h3>
        <p className="text-xs mb-4 italic text-journey-muted" style={SERIF}>{t("trends.elevationSub")}</p>
        {waiting ? <LoadingPlaceholder chart /> : total === 0 ? (
          <p className="py-6 text-sm text-journey-muted">{t("history.empty.body")}</p>
        ) : (
          <Suspense fallback={<LoadingPlaceholder chart />}>
            <JourneyOak firstDate={summary?.min_created_date} lastDate={summary?.max_created_date} total={total} />
          </Suspense>
        )}
        {!astroUnlocked && <p className="mt-4 text-center text-xs italic text-journey-muted" style={SERIF}>{t("trends.reach90")}</p>}
      </Card>
      <Card className="p-6 rounded-2xl shadow-sm bg-ledger-paper border-ledger-border">
        <h3 className="text-sm font-semibold mb-1 text-journey-ink" style={SERIF}>{t("trends.analysisVolume")}</h3>
        {waiting ? <LoadingPlaceholder chart /> : (
          <Suspense fallback={<LoadingPlaceholder chart />}>
            <VolumeLedger data={EMPTY_DATA} total={total} />
          </Suspense>
        )}
      </Card>
    </>
  );
}