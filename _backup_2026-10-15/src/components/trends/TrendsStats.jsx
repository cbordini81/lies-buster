import React from "react";
import { TrendingUp, TrendingDown, MessageSquareText } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import StatCard from "@/components/trends/StatCard";

export default function TrendsStats({ summary, loading, total, countLoading }) {
  const { t } = useTranslation();
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard icon={TrendingUp} label={t("trends.avgScore")} value={summary ? `${Math.round(summary.avg_truth_score ?? 0)}%` : "—"} tone="bg-emerald-500" loading={loading} />
      <StatCard icon={TrendingDown} label={t("results.deceivingPotential")} value={summary ? `${Math.round(summary.avg_deceit_score ?? 0)}%` : "—"} tone="bg-rose-500" loading={loading} />
      <StatCard icon={MessageSquareText} label={t("trends.totalAnalyses")} value={total} tone="bg-indigo-500" loading={countLoading} />
    </div>
  );
}