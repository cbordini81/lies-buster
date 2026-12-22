import React from "react";
import AstroSubNav from "@/components/AstroSubNav";
import FeatureBottomBar from "@/components/FeatureBottomBar";
import TrendsStats from "@/components/trends/TrendsStats";
import TrendsCharts from "@/components/trends/TrendsCharts";
import useTrendsSummary from "@/components/trends/useTrendsSummary";
import PullToRefresh from "@/components/PullToRefresh";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";

export default function TrendsDashboard({ onNavigate, astroUnlocked, twinFlamesUnlocked, soulUnlocked, analysisCycleCount, analysisTotalCount, analysisCountLoading = false }) {
  const { t } = useTranslation();
  const { lang } = useLanguage();
  const { data: summary, isPending, refetch } = useTrendsSummary(analysisTotalCount, analysisCountLoading);
  const dateLabel = (date) => new Date(date).toLocaleDateString(lang === "it" ? "it-IT" : lang === "es" ? "es-ES" : "en-AU", { day: "numeric", month: "short" });
  const dateRange = summary?.min_created_date && summary?.max_created_date
    ? `(${dateLabel(summary.min_created_date)} – ${dateLabel(summary.max_created_date)}).`
    : "";

  return (
    <PullToRefresh onRefresh={() => refetch()}>
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-amber-300">{t("trends.heading")}</h2>
        <p className="text-sm text-neutral-400 mt-1">{t("trends.subheading")} {dateRange}</p>
      </div>

      {onNavigate && (
        <AstroSubNav
          tab="trends"
          setTab={onNavigate}
          astroUnlocked={astroUnlocked}
          twinFlamesUnlocked={twinFlamesUnlocked}
          soulUnlocked={soulUnlocked}
          analysisCycleCount={analysisCycleCount || 0}
          analysisTotalCount={analysisTotalCount}
        />
      )}

      <TrendsStats summary={summary} loading={isPending} total={analysisTotalCount} countLoading={analysisCountLoading} />
      <TrendsCharts summary={summary} loading={isPending} total={analysisTotalCount} countLoading={analysisCountLoading} astroUnlocked={astroUnlocked} />

      {/* Twin Flames & Soul launchers at the bottom */}
      {onNavigate && (
        <FeatureBottomBar
          setTab={onNavigate}
          twinFlamesUnlocked={twinFlamesUnlocked}
          soulUnlocked={soulUnlocked}
          analysisTotalCount={analysisTotalCount}
        />
      )}
    </div>
    </PullToRefresh>
  );
}