import React, { useEffect, useState } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, MessageSquareText } from "lucide-react";

import { base44 } from "@/api/base44Client";
import VolumeLedger from "@/components/VolumeLedger";
import JourneyOak from "@/components/JourneyOak";
import AstroSubNav from "@/components/AstroSubNav";
import FeatureBottomBar from "@/components/FeatureBottomBar";
import { useTranslation } from "@/lib/i18n/LanguageContext";

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString("en-AU", { day: "numeric", month: "short" });
}

function groupByDay(items) {
  const map = new Map();
  items.forEach((it) => {
    const key = new Date(it.created_date).toDateString();
    if (!map.has(key)) map.set(key, []);
    map.get(key).push(it);
  });
  const rows = [];
  map.forEach((list, key) => {
    const avgTruth = Math.round(list.reduce((s, x) => s + (x.truth_score || 0), 0) / list.length);
    const avgDeceit = Math.round(list.reduce((s, x) => s + (x.deceit_score || 0), 0) / list.length);
    rows.push({
      date: formatDate(list[0].created_date),
      sortKey: new Date(key).getTime(),
      truth: avgTruth,
      deceit: avgDeceit,
      count: list.length,
    });
  });
  return rows.sort((a, b) => a.sortKey - b.sortKey);
}

function StatCard({ icon: Icon, label, value, sub, tone }) {
  return localize(
    <Card className="p-5 rounded-2xl border-slate-200/80 shadow-sm">
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${tone}`}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">{label}</p>
          <p className="text-2xl font-semibold tracking-tight text-slate-900 leading-tight">{value}</p>
          {sub && <p className="text-xs text-slate-500 mt-0.5">{sub}</p>}
        </div>
      </div>
    </Card>
  );
}

export default function TrendsDashboard({ onNavigate, astroUnlocked, twinFlamesUnlocked, soulUnlocked, analysisCycleCount, analysisTotalCount }) {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [localAstroUnlocked, setLocalAstroUnlocked] = useState(false);

  const astroOpen = astroUnlocked ?? localAstroUnlocked;

  useEffect(() => {
    (async () => {
      try {
        // Fetch only the 3 fields the dashboard needs (not the heavy parameters/text arrays),
        // and run list + count in parallel instead of sequentially.
        const [page, realTotal] = await Promise.all([
          base44.entities.Analysis.filter(
            {},
            { sort: "-created_date", limit: 200, fields: ["created_date", "truth_score", "deceit_score"] }
          ),
          base44.entities.Analysis.count({})
        ]);
        setItems(page.items || []);
        setTotalCount(realTotal);
      } catch (e) {
        setItems([]);
      }
      setLoading(false);
      base44.auth.me().then((u) => { if (u.astro_unlocked) setLocalAstroUnlocked(true); }).catch(() => {});
    })();
  }, []);

  const sorted = [...items].sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  const chartData = groupByDay(sorted);
  const avgTruth = items.length ? Math.round(items.reduce((s, x) => s + (x.truth_score || 0), 0) / items.length) : 0;
  const avgDeceit = items.length ? Math.round(items.reduce((s, x) => s + (x.deceit_score || 0), 0) / items.length) : 0;
  const firstDate = sorted.length ? formatDate(sorted[0].created_date) : "";
  const lastDate = sorted.length ? formatDate(sorted[sorted.length - 1].created_date) : "";

  return localize(
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-amber-300">{t("trends.heading")}</h2>
        <p className="text-sm text-neutral-400 mt-1">{t("trends.subheading")} {sorted.length ? `(${firstDate} – {lastDate}).` : ""}</p>
      </div>

      {onNavigate && (
        <AstroSubNav
          tab="trends"
          setTab={onNavigate}
          astroUnlocked={astroOpen}
          twinFlamesUnlocked={twinFlamesUnlocked}
          soulUnlocked={soulUnlocked}
          analysisCycleCount={analysisCycleCount || 0}
          analysisTotalCount={analysisTotalCount}
        />
      )}

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <div className="w-7 h-7 border-4 border-neutral-700 border-t-amber-400 rounded-full animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <Card className="p-10 rounded-2xl border-slate-200/80 shadow-sm text-center">
          <p className="text-slate-500">{t("history.empty.body")}</p>
        </Card>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard icon={TrendingUp} label={t("trends.avgScore")} value={`${avgTruth}%`} tone="bg-emerald-500" />
            <StatCard icon={TrendingDown} label={t("results.deceivingPotential")} value={`${avgDeceit}%`} tone="bg-rose-500" />
            <StatCard icon={MessageSquareText} label={t("trends.totalAnalyses")} value={totalCount} tone="bg-indigo-500" />
          </div>

          {/* Clarity gained */}
          <Card
            className="p-6 rounded-2xl shadow-sm bg-[#FAF4EA] border-[#E8DCC8]"
            style={{ boxShadow: "0 2px 10px rgba(140,120,90,0.07)" }}
          >
            <h3
              className="text-sm font-semibold mb-1"
              style={{ fontFamily: "Georgia, 'Goudy Old Style', serif", color: "#4A3728" }}
            >
              {t("trends.elevation")}
            </h3>
            <p
              className="text-xs mb-4 italic"
              style={{ fontFamily: "Georgia, 'Goudy Old Style', serif", color: "#8B7355" }}
            >
              {t("trends.elevationSub")}
            </p>
            <JourneyOak data={chartData} total={totalCount} />
            {!astroUnlocked && (
              <p
                className="mt-4 text-center text-xs italic"
                style={{ fontFamily: "Georgia, 'Goudy Old Style', serif", color: "#8B7355" }}
              >
                {t("trends.reach90")}
              </p>
            )}
          </Card>

          {/* Volume ledger */}
          <Card
            className="p-6 rounded-2xl shadow-sm bg-[#F4ECF6] border-[#E0D4E8]"
            style={{ boxShadow: "0 2px 10px rgba(140,120,150,0.07)" }}
          >
            <h3
              className="text-sm font-semibold mb-1"
              style={{ fontFamily: "Georgia, 'Goudy Old Style', serif", color: "#4A3728" }}
            >
              {t("trends.analysisVolume")}
            </h3>
            <VolumeLedger data={chartData} total={totalCount} />
          </Card>
        </>
      )}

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
  );
}