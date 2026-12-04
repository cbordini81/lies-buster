import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Eye } from "lucide-react";
import AnalysisRow from "@/components/owner/AnalysisRow";

// How many are read at once. The page is a reading list, not an export.
const LIMIT = 200;

// Owner-only: every message a visitor with no account asked to have read.
//
// A member's own saved analyses stay private to that member — their records are
// theirs, so this list is deliberately the visitors' side only.
export default function VisitorAnalyses() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;
    let cancelled = false;
    (async () => {
      try {
        const page = await base44.entities.GuestAnalysis.filter({}, { sort: "-created_date", limit: LIMIT });
        if (cancelled) return;
        setRows(page?.items || []);
      } catch (e) {
        if (!cancelled) setError("Could not load the analyses.");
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
          <Link to="/" className="text-sm text-slate-400 hover:text-slate-600 mt-2 inline-block">
            Back to app
          </Link>
        </div>
      </div>
    );
  }

  const needle = query.trim().toLowerCase();
  const shown = needle
    ? rows.filter((r) => String(r.text || "").toLowerCase().includes(needle))
    : rows;

  return (
    <div className="min-h-screen bg-slate-50 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-4">
          <Link to="/" className="p-1.5 -ml-1 rounded-lg hover:bg-slate-200 transition" title="Back to app">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <Eye className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">What visitors analysed</h1>
        </div>

        <p className="text-sm text-slate-500 mb-3">
          Every message someone read here without an account, newest first. A member's own saved
          analyses stay private to them, so this list is the visitors' side only.
        </p>

        {rows.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4 text-xs font-medium">
            <span className="rounded-full bg-slate-200/70 text-slate-700 px-3 py-1">
              {rows.length} visitor analyses
            </span>
          </div>
        )}

        <Input
          placeholder="Search the messages"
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
            {rows.length === 0 ? "No visitor analyses recorded yet." : "No message matches that search."}
          </p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {shown.map((row) => (
              <AnalysisRow key={row.id} row={row} />
            ))}
          </div>
        )}

        <p className="text-xs text-slate-400 mt-4">Showing the most recent {LIMIT}.</p>
      </div>
    </div>
  );
}