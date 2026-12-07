import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Eye } from "lucide-react";
import AnalysisRow from "@/components/owner/AnalysisRow";

// How many of each source are read. The page is a reading list, not an export.
const LIMIT = 200;

const FILTERS = [
  { key: "all", label: "Everyone" },
  { key: "guest", label: "Visitors" },
  { key: "member", label: "Members" },
];

// Owner-only: every message people have asked to have read — the free ones a
// visitor with no account ran, and the ones members saved. The owner's own
// analyses are left out: this list is about what other people bring.
export default function VisitorAnalyses() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  // The opinions already written for these readings, keyed by analysis id.
  const [notes, setNotes] = useState({});

  useEffect(() => {
    if (user?.role !== "admin") return;
    let cancelled = false;
    (async () => {
      try {
        const [members, guests, users, opinions] = await Promise.all([
          base44.entities.Analysis.filter({}, { sort: "-created_date", limit: LIMIT }),
          base44.entities.GuestAnalysis.filter({}, { sort: "-created_date", limit: LIMIT }),
          base44.entities.User.list("-created_date", 500),
          base44.entities.ExpertOpinionNote.filter({}, { sort: "-created_date", limit: 500 }),
        ]);
        const byAnalysis = {};
        (opinions?.items || []).forEach((n) => {
          if (n.analysis_id) byAnalysis[n.analysis_id] = n;
        });
        setNotes(byAnalysis);
        if (cancelled) return;
        const list = Array.isArray(users) ? users : users?.items || [];
        const emailById = {};
        list.forEach((u) => {
          emailById[u.id] = u.email || "";
        });
        const memberRows = (members?.items || [])
          .filter((a) => a.created_by_id !== user.id)
          .map((a) => ({ ...a, guest: false, email: emailById[a.created_by_id] || "" }));
        const guestRows = (guests?.items || []).map((a) => ({ ...a, guest: true, email: "" }));
        setRows(
          [...memberRows, ...guestRows].sort(
            (a, b) => new Date(b.created_date || 0) - new Date(a.created_date || 0)
          )
        );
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
          <Link to="/analyze" className="text-sm text-slate-400 hover:text-slate-600 mt-2 inline-block">
            Back to app
          </Link>
        </div>
      </div>
    );
  }

  const guestCount = rows.filter((r) => r.guest).length;
  const memberCount = rows.length - guestCount;
  const needle = query.trim().toLowerCase();
  const shown = rows
    .filter((r) => (filter === "all" ? true : filter === "guest" ? r.guest : !r.guest))
    .filter((r) =>
      !needle
        ? true
        : String(r.text || "").toLowerCase().includes(needle) ||
          String(r.email || "").toLowerCase().includes(needle)
    );

  return (
    <div className="min-h-screen bg-slate-50 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-4">
          <Link to="/analyze" className="p-1.5 -ml-1 rounded-lg hover:bg-slate-200 transition" title="Back to app">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <Eye className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">What people analysed</h1>
        </div>

        <p className="text-sm text-slate-500 mb-3">
          Every message that has been read here, newest first — from members, and from visitors who
          never made an account. Your own analyses are left out.
        </p>

        {rows.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4 text-xs font-medium">
            <span className="rounded-full bg-amber-50 text-amber-700 px-3 py-1">{guestCount} from visitors</span>
            <span className="rounded-full bg-slate-200/70 text-slate-700 px-3 py-1">{memberCount} from members</span>
          </div>
        )}

        <div className="flex flex-wrap gap-2 mb-3">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border transition ${
                filter === f.key
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <Input
          placeholder="Search the messages or an email address"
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
            {rows.length === 0 ? "Nothing recorded yet." : "Nothing matches that search."}
          </p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {shown.map((row) => (
              <AnalysisRow
                key={row.id}
                row={row}
                note={notes[row.id]}
                onSaved={(saved) =>
                  setNotes((prev) => ({ ...prev, [saved.analysis_id]: saved }))
                }
              />
            ))}
          </div>
        )}

        <p className="text-xs text-slate-400 mt-4">
          Showing the most recent {LIMIT} of each. The full tables are on the dashboard's Data page.
        </p>
      </div>
    </div>
  );
}