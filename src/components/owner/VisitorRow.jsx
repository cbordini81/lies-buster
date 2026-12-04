import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { ChevronDown, Loader2 } from "lucide-react";

const KIND_LABEL = {
  page_view: "Opened",
  analysis: "Analysed a message",
  signup: "Signed up",
  signin: "Signed in",
  checkout: "Started checkout",
};

function when(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString(undefined, {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// One browser the site has seen, and — opened — every screen it has looked at.
export default function VisitorRow({ row }) {
  const [open, setOpen] = useState(false);
  const [views, setViews] = useState(null);
  const [typed, setTyped] = useState(null);
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    if (views) return;
    setLoading(true);
    try {
      const [page, messages] = await Promise.all([
        base44.entities.PageView.filter(
          { visitor_key: row.key },
          { sort: "-created_date", limit: 60 }
        ),
        base44.entities.GuestAnalysis.filter(
          {
            $or: [
              { visitor_key: row.key },
              ...(row.ip_hash ? [{ guest_key: row.ip_hash }] : []),
            ],
          },
          { sort: "-created_date", limit: 10 }
        ),
      ]);
      setViews(page?.items || []);
      setTyped(messages?.items || []);
    } catch (e) {
      setViews([]);
      setTyped([]);
    }
    setLoading(false);
  };

  const who = row.user_email || `Visitor ${String(row.key || "").slice(0, 8)}`;
  const place = [row.city, row.country].filter(Boolean).join(", ");

  return (
    <div>
      <button onClick={toggle} className="w-full text-left px-4 py-3 hover:bg-slate-50 transition">
        <div className="flex items-start gap-2">
          <ChevronDown className={`w-4 h-4 mt-0.5 text-slate-400 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sm font-semibold text-slate-900 truncate">{who}</span>
              {row.user_email ? (
                <span className="rounded-full bg-slate-900 text-white text-[10px] font-medium px-2 py-0.5">member</span>
              ) : (
                <span className="rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium px-2 py-0.5">visitor</span>
              )}
              {row.preview && (
                <span className="rounded-full bg-slate-200 text-slate-600 text-[10px] font-medium px-2 py-0.5">preview</span>
              )}
            </div>
            <p className="text-xs text-slate-500 mt-0.5 truncate">
              {row.pageviews || 0} pages · {row.sessions || 0} visits · last {when(row.last_seen)}
              {place ? ` · ${place}` : ""}
            </p>
            <p className="text-xs text-slate-400 mt-0.5 truncate">
              {row.device || "—"} · {row.browser || "—"} · {row.os || "—"} · {row.last_path || "—"}
              {row.source ? ` · from ${row.source}${row.medium ? ` (${row.medium})` : ""}` : ""}
            </p>
          </div>
        </div>
      </button>

      {open && (
        <div className="px-4 pb-3 pl-10">
          {typed && typed.length > 0 && (
            <div className="mb-3 space-y-2">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                What they typed
              </p>
              {typed.map((m) => (
                <div key={m.id} className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs text-slate-700 whitespace-pre-line break-words">{m.text}</p>
                  <p className="mt-1.5 text-[11px] text-slate-400">
                    truth {Math.round(m.truth_score || 0)} · deceit {Math.round(m.deceit_score || 0)} ·{" "}
                    {when(m.created_date)}
                  </p>
                </div>
              ))}
            </div>
          )}
          {loading ? (
            <div className="flex items-center gap-2 text-xs text-slate-400 py-2">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Reading the visits…
            </div>
          ) : !views || views.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">No screens recorded for this visitor yet.</p>
          ) : (
            <ul className="space-y-1 border-l border-slate-200 pl-3">
              {views.map((v) => (
                <li key={v.id} className="text-xs text-slate-600 flex flex-wrap items-baseline gap-x-2">
                  <span className="tabular-nums text-slate-400">{when(v.created_date)}</span>
                  <span className={v.kind === "page_view" ? "text-slate-700" : "font-semibold text-rose-600"}>
                    {KIND_LABEL[v.kind] || v.kind}
                  </span>
                  <span className="text-slate-400 break-all">{v.path}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}