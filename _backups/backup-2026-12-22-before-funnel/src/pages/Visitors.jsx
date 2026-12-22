import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Users } from "lucide-react";
import VisitorRow from "@/components/owner/VisitorRow";
import GuestAllowanceReset from "@/components/owner/GuestAllowanceReset";

const LIMIT = 200;

// Owner-only: every browser that has come to the site, newest activity first,
// with the screens it opened behind it. Preview visits are your own clicking
// around the builder, so they are hidden unless you ask for them.
export default function Visitors() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [totals, setTotals] = useState({ visitors: 0, views: 0, today: 0 });
  const [query, setQuery] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;
    let cancelled = false;
    (async () => {
      try {
        const midnight = new Date();
        midnight.setHours(0, 0, 0, 0);
        // The counts describe the same people the list shows: live visits only,
        // unless the preview visits are switched on below.
        const [page, visitors, views, today] = await Promise.all([
          base44.entities.Visitor.filter({}, { sort: "-last_seen", limit: LIMIT }),
          base44.entities.Visitor.count({ preview: false }),
          base44.entities.PageView.count({ preview: false }),
          base44.entities.PageView.count({ preview: false, created_date: { $gte: midnight.toISOString() } }),
        ]);
        if (cancelled) return;
        setRows(page?.items || []);
        setTotals({ visitors, views, today });
      } catch (e) {
        if (!cancelled) setError("Could not load the visitors.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-slate-600 font-medium">Admin access required</p>
          <Link to="/analyze" className="text-sm text-slate-400 hover:text-slate-600 mt-2 inline-block">
            Back to app
          </Link>
        </div>
      </div>
    );
  }

  const needle = query.trim().toLowerCase();
  const shown = rows
    .filter((r) => (showPreview ? true : !r.preview))
    .filter((r) =>
      !needle
        ? true
        : [r.user_email, r.key, r.last_path, r.landing_path, r.country, r.city, r.browser, r.os]
            .filter(Boolean)
            .some((value) => String(value).toLowerCase().includes(needle))
    );

  return (
    <div className="min-h-screen bg-slate-50 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-4">
          <Link to="/analyze" className="p-1.5 -ml-1 rounded-lg hover:bg-slate-200 transition" title="Back to app">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <Users className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">Who visited</h1>
        </div>

        <p className="text-sm text-slate-500 mb-3">
          Every browser that has come to the site, newest activity first. Open one to see each screen it
          opened, and any message it asked to be read.
        </p>

        <div className="flex flex-wrap gap-2 mb-4 text-xs font-medium">
          <span className="rounded-full bg-slate-900 text-white px-3 py-1">{totals.visitors} visitors</span>
          <span className="rounded-full bg-slate-200/70 text-slate-700 px-3 py-1">{totals.views} page views</span>
          <span className="rounded-full bg-amber-50 text-amber-700 px-3 py-1">{totals.today} today</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 mb-3">
          <button
            onClick={() => setShowPreview((v) => !v)}
            className={`text-xs font-medium px-3 py-1.5 rounded-full border transition ${
              showPreview
                ? "bg-slate-900 text-white border-slate-900"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            }`}
          >
            {showPreview ? "Preview visits shown" : "Preview visits hidden"}
          </button>
        </div>

        {/* The owner's own way back to a fresh visitor, for walking through what
            a first-time visitor sees. */}
        <GuestAllowanceReset />

        <Input
          placeholder="Search an email, a country, a page or a visitor id"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="bg-white mb-4"
        />

        {error && <p className="text-sm text-rose-600 mb-3">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
          </div>
        ) : shown.length === 0 ? (
          <p className="text-sm text-slate-400 py-6">
            {rows.length === 0
              ? "Nothing recorded yet. Visits are kept from the live site onwards."
              : shown.length === 0 && !showPreview && query.trim() === ""
                ? "Only your own preview visits so far — nothing from the live site yet."
                : "Nothing matches that search."}
          </p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {shown.map((row) => (
              <VisitorRow key={row.id} row={row} />
            ))}
          </div>
        )}

        <p className="text-xs text-slate-400 mt-4">
          Showing the most recent {LIMIT} visitors. The full tables are on the dashboard's Data page.
        </p>
      </div>
    </div>
  );
}