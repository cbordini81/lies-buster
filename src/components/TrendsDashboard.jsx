import React, { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { TrendingUp, TrendingDown, MessageSquareText, Target } from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area, AreaChart, ReferenceLine,
} from "recharts";
import { base44 } from "@/api/base44Client";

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
  return (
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

export default function TrendsDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = await base44.entities.Analysis.list("-created_date", 200);
        setItems(data);
      } catch (e) {
        setItems([]);
      }
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="w-7 h-7 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <Card className="p-10 rounded-2xl border-slate-200/80 shadow-sm text-center">
        <p className="text-slate-500">No analyses yet. Run a few text checks to see your truth and deception trends here.</p>
      </Card>
    );
  }

  const sorted = [...items].sort((a, b) => new Date(a.created_date) - new Date(b.created_date));
  const chartData = groupByDay(sorted);

  const avgTruth = Math.round(items.reduce((s, x) => s + (x.truth_score || 0), 0) / items.length);
  const avgDeceit = Math.round(items.reduce((s, x) => s + (x.deceit_score || 0), 0) / items.length);
  const truthfulCount = items.filter((x) => (x.truth_score || 0) >= 50).length;
  const truthfulPct = Math.round((truthfulCount / items.length) * 100);
  const firstDate = formatDate(sorted[0].created_date);
  const lastDate = formatDate(sorted[sorted.length - 1].created_date);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight text-slate-900">Trends Dashboard</h2>
        <p className="text-sm text-slate-500 mt-1">Your truth and deception patterns over time ({firstDate} – {lastDate}).</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={TrendingUp} label="Avg truth score" value={`${avgTruth}%`} tone="bg-emerald-500" />
        <StatCard icon={TrendingDown} label="Avg deceit score" value={`${avgDeceit}%`} tone="bg-rose-500" />
        <StatCard icon={Target} label="Truthful rate" value={`${truthfulPct}%`} sub={`${truthfulCount} of ${items.length} analyses`} tone="bg-slate-800" />
        <StatCard icon={MessageSquareText} label="Total analyses" value={items.length} tone="bg-indigo-500" />
      </div>

      {/* Trend line chart */}
      <Card className="p-6 rounded-2xl border-slate-200/80 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 mb-1">Score over time</h3>
        <p className="text-xs text-slate-400 mb-4">Daily average truth vs. deceit scores.</p>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
              <defs>
                <linearGradient id="truthGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="deceitGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} unit="%" />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12, boxShadow: "0 4px 12px rgba(0,0,0,0.05)" }}
                formatter={(v) => [`${v}%`, ""]}
              />
              <Legend wrapperStyle={{ fontSize: 12 }} iconType="circle" />
              <ReferenceLine y={50} stroke="#cbd5e1" strokeDasharray="4 4" />
              <Area type="monotone" dataKey="truth" name="Truthful" stroke="#10b981" strokeWidth={2} fill="url(#truthGrad)" dot={{ r: 3, fill: "#10b981" }} />
              <Area type="monotone" dataKey="deceit" name="Deceitful" stroke="#f43f5e" strokeWidth={2} fill="url(#deceitGrad)" dot={{ r: 3, fill: "#f43f5e" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Volume chart */}
      <Card className="p-6 rounded-2xl border-slate-200/80 shadow-sm">
        <h3 className="text-sm font-semibold text-slate-700 mb-1">Analysis volume</h3>
        <p className="text-xs text-slate-400 mb-4">How many texts you've analyzed per day.</p>
        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={chartData} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={{ stroke: "#e2e8f0" }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#94a3b8" }} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: "1px solid #e2e8f0", fontSize: 12 }}
                formatter={(v) => [v, "Analyses"]}
              />
              <Line type="monotone" dataKey="count" name="Analyses" stroke="#6366f1" strokeWidth={2} dot={{ r: 3, fill: "#6366f1" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}