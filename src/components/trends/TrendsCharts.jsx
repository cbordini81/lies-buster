import React, { Suspense } from "react";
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
  return (
    <>
      <Card className="p-6 rounded-2xl shadow-sm bg-journey-paper border-journey-border">
        <h3 className="text-sm font-semibold mb-1 text-journey-ink" style={SERIF}>{t("trends.elevation")}</h3>
        <p className="text-xs mb-4 italic text-journey-muted" style={SERIF}>{t("trends.elevationSub")}</p>
        {loading || countLoading ? <LoadingPlaceholder chart /> : total === 0 ? (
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
        {countLoading ? <LoadingPlaceholder chart /> : (
          <Suspense fallback={<LoadingPlaceholder chart />}>
            <VolumeLedger data={EMPTY_DATA} total={total} />
          </Suspense>
        )}
      </Card>
    </>
  );
}