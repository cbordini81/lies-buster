import React, { useEffect, useState } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, MessageSquareText } from "lucide-react";

import { base44 } from "@/api/base44Client";
import VolumeLedger from "@/components/VolumeLedger";
import JourneyOak from "@/components/JourneyOak";
import AstroSubNav from "@/components/AstroSubNav";
import FireFlame from "@/components/FireFlame";
import AngelIcon from "@/components/AngelIcon";
import { Lock } from "lucide-react";
import { useTranslation, useLanguage } from "@/lib/i18n/LanguageContext";
import { useToast } from "@/components/ui/use-toast";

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
  const { lang } = useLanguage();
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [localAstroUnlocked, setLocalAstroUnlocked] = useState(false);

  const astroOpen = astroUnlocked ?? localAstroUnlocked;

  useEffect(() => {
    (async () => {
      try {
        const data = await base44.entities.Analysis.list("-created_date", 200);
        setItems(data);
        const realTotal = await base44.entities.Analysis.count({});
        setTotalCount(realTotal);
      } catch (e) {
        setItems([]);
      }
      setLoading(false);
      base44.auth.me().then((u) => { if (u.astro_unlocked) setLocalAstroUnlocked(true); }).catch(() => {});
    })();
  }, []);

  if (loading) {
    return localize(
      <div className="flex items-center justify-center py-20">
        <div className="w-7 h-7 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return localize(
      <Card className="p-10 rounded-2xl border-slate-200/80 shadow-sm text-center">
        <p className="text-slate-500">{t("history.empty.body")}</p>
      </Card>
    );
  }

  const sorted = [...items].sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  const chartData = groupByDay(sorted);

  const avgTruth = Math.round(items.reduce((s, x) => s + (x.truth_score || 0), 0) / items.length);
  const avgDeceit = Math.round(items.reduce((s, x) => s + (x.deceit_score || 0), 0) / items.length);
  const firstDate = formatDate(sorted[0].created_date);
  const lastDate = formatDate(sorted[sorted.length - 1].created_date);

  return localize(
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">{t("trends.heading")}</h2>
        <p className="text-sm text-slate-500 mt-1">{t("trends.subheading")} ({firstDate} – {lastDate}).</p>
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
          showTwinFlames={false}
          showSoul={false}
        />
      )}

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

      {/* Twin Flames & Soul launchers */}
      {onNavigate && (
        <div className="grid grid-cols-2 gap-4 pt-2">
          <button
            onClick={() => {
              if (!twinFlamesUnlocked) {
                toast({ title: t("toast.twinFlamesSealed.title"), description: t("toast.twinFlamesSealed.body") });
                return;
              }
              onNavigate("twinflames");
            }}
            className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl border transition ${
              twinFlamesUnlocked
                ? "bg-red-50/60 border-red-200/60 hover:bg-red-50"
                : "bg-slate-50 border-slate-200 opacity-80"
            }`}
          >
            <FireFlame size={26} />
            <span className="text-sm font-semibold text-red-800">{t("tab.twinflames")}</span>
            {!twinFlamesUnlocked && (
              <span className="flex items-center gap-1 text-[10px] italic text-red-500/70">
                <Lock className="w-3 h-3" />
                {t("features.toUnlock", { n: Math.max(0, 400 - (analysisTotalCount || 0)) })}
              </span>
            )}
          </button>
          <button
            onClick={() => {
              if (!soulUnlocked) {
                toast({ title: t("toast.soulSealed.title"), description: t("toast.soulSealed.body") });
                return;
              }
              onNavigate("soul");
            }}
            className={`flex flex-col items-center gap-1.5 p-4 rounded-2xl border transition ${
              soulUnlocked
                ? "bg-violet-50/60 border-violet-200/60 hover:bg-violet-50"
                : "bg-slate-50 border-slate-200 opacity-80"
            }`}
          >
            <span className="animate-soul-glimmer inline-flex items-center">
              <AngelIcon className="w-6 h-6" style={{ filter: "drop-shadow(0.5px 0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(-0.5px -0.5px 0.8px rgba(20,15,35,0.9)) drop-shadow(0 0 4px rgba(208,208,220,0.95)) drop-shadow(0 0 8px rgba(180,180,200,0.6))" }} />
            </span>
            <span style={{ color: "#f4f2fa", textShadow: "0.5px 0.5px 0.5px rgba(20,15,35,1), -0.5px -0.5px 0.5px rgba(20,15,35,1), 0 0 6px rgba(220,215,240,0.85)" }} className="text-sm font-semibold">Soul</span>
            {!soulUnlocked && (
              <span className="flex items-center gap-1 text-[10px] italic text-violet-500/70">
                <Lock className="w-3 h-3" />
                {t("features.toUnlock", { n: Math.max(0, 850 - (analysisTotalCount || 0)) })}
              </span>
            )}
          </button>
        </div>
      )}
    </div>
  );
}