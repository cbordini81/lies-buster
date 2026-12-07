import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, UserPlus } from "lucide-react";

const fmtDate = (value) =>
  value
    ? new Date(value).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })
    : "—";

// Deletions carry the time of day too: two people leaving on the same day is
// exactly the kind of thing worth being able to read apart.
const fmtDateTime = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

// Owner-only: every address that has ever created an account.
//
// The App Users list is not this list. Closing an account removes the member
// from that list entirely, so someone who signed up and later cancelled would
// otherwise leave no sign they had ever been here. Each signup is written down
// at the moment the account is made and outlives it, and the badge beside a row
// says whether that account still exists today.
export default function Signups() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [activeEmails, setActiveEmails] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;
    let cancelled = false;
    (async () => {
      try {
        const [log, users] = await Promise.all([
          base44.entities.Signup.filter({}, { sort: "-first_seen", limit: 500 }),
          base44.entities.User.list("-created_date", 500),
        ]);
        if (cancelled) return;
        setRows(log?.items || []);
        const list = Array.isArray(users) ? users : (users?.items || []);
        setActiveEmails(list.map((u) => (u.email || "").toLowerCase()));
      } catch (e) {
        if (!cancelled) setError("Could not load the signup log.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-slate-600 font-medium">Admin access required</p>
          <Link to="/analyze" className="text-sm text-slate-400 hover:text-slate-600 mt-2 inline-block">Back to app</Link>
        </div>
      </div>
    );
  }

  const active = new Set(activeEmails);
  const shown = query.trim()
    ? rows.filter((r) => (r.email || "").toLowerCase().includes(query.trim().toLowerCase()))
    : rows;
  const openCount = rows.filter((r) => active.has((r.email || "").toLowerCase())).length;
  const closedCount = rows.length - openCount;

  return (
    <div className="min-h-screen bg-slate-50 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-4">
          <Link to="/analyze" className="p-1.5 -ml-1 rounded-lg hover:bg-slate-200 transition" title="Back to app">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <UserPlus className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">Everyone who signed up</h1>
        </div>

        <p className="text-sm text-slate-500 mb-3">
          Every address that has ever created an account, and every account since deleted with the date it went.
          The dashboard's App Users page shows open accounts only, so it always reads shorter than this list.
        </p>

        {rows.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-4 text-xs font-medium">
            <span className="rounded-full bg-slate-200/70 text-slate-700 px-3 py-1">{rows.length} ever signed up</span>
            <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1">{openCount} open</span>
            <span className="rounded-full bg-rose-50 text-rose-600 px-3 py-1">{closedCount} deleted</span>
          </div>
        )}

        <Input
          placeholder="Search an email address"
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
            {rows.length === 0 ? "No signups recorded yet." : "No address matches that search."}
          </p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {shown.map((row) => {
              const stillOpen = active.has((row.email || "").toLowerCase());
              return (
                <div key={row.id} className="flex items-start gap-3 p-3">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium text-slate-800 break-all">{row.email}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      Signed up {fmtDate(row.first_seen || row.created_date)}
                      {row.attempts > 1 ? ` · signed up ${row.attempts} times` : ""}
                    </p>
                    {!stillOpen && (
                      <p className="text-xs text-rose-500 mt-0.5">
                        {row.deleted_at
                          ? `Account deleted ${fmtDateTime(row.deleted_at)}`
                          : "Account deleted — date not recorded (closed before deletion dates were kept)"}
                        {row.deletion_count > 1 ? ` · deleted ${row.deletion_count} times` : ""}
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-medium px-2 py-1 rounded-full shrink-0 ${
                      stillOpen ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
                    }`}
                  >
                    {stillOpen ? "Open" : "Deleted"}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}