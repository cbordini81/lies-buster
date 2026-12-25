import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Check, ChevronDown, Copy, Loader2 } from "lucide-react";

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

// Everything known about one visitor, as plain text on the clipboard: the
// owner copies it and asks the builder about that person, so the copy has to
// carry the whole picture — the profile, the screens, and what they typed —
// rather than one line of it.
const dossier = (row, views, typed) => {
  const who = row.user_email || `Visitor ${String(row.key || "").slice(0, 8)}`;
  const lines = [
    `Visitor — ${who}`,
    `visitor id: ${row.key || "—"}`,
    `email: ${row.user_email || "—"}`,
    `member: ${row.user_email ? "yes" : "no"}`,
    `first seen: ${when(row.first_seen)}`,
    `last seen: ${when(row.last_seen)}`,
    `pages opened: ${row.pageviews || 0} · visits: ${row.sessions || 0}`,
    `location: ${[row.city, row.region, row.country].filter(Boolean).join(", ") || "—"}`,
    `device: ${row.device || "—"} · browser: ${row.browser || "—"} · os: ${row.os || "—"}`,
    `landing page: ${row.landing_path || "—"}`,
    `last page: ${row.last_path || "—"}`,
    `referrer: ${row.referrer || "—"}`,
    `campaign: ${[row.source, row.medium, row.campaign].filter(Boolean).join(" / ") || "—"}`,
    `ip hash: ${row.ip_hash || "—"}`,
    `preview visit: ${row.preview ? "yes" : "no"}`,
  ];
  if (views && views.length) {
    lines.push("", `Screens opened (latest ${views.length}):`);
    views.forEach((v) => {
      lines.push(`- ${when(v.created_date)} ${KIND_LABEL[v.kind] || v.kind} ${v.path || ""}`.trimEnd());
    });
  }
  if (typed && typed.length) {
    lines.push("", `Messages they asked to be read (latest ${typed.length}):`);
    typed.forEach((m) => {
      lines.push(
        `- ${when(m.created_date)} · truth ${Math.round(m.truth_score || 0)} · deceit ${Math.round(
          m.deceit_score || 0
        )}: ${String(m.text || "").replace(/\s+/g, " ").trim()}`
      );
    });
  }
  return lines.join("\n");
};

// One browser the site has seen, and — opened — every screen it has looked at.
export default function VisitorRow({ row }) {
  const [open, setOpen] = useState(false);
  const [views, setViews] = useState(null);
  const [typed, setTyped] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Returns what it read as well as storing it, so a copy made from the same tap
  // gets the screens and messages even though the state has not painted yet.
  const load = async () => {
    if (views) return { views, typed: typed || [] };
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
      const found = page?.items || [];
      let said = messages?.items || [];
      // A member's readings are saved against their account, not against the
      // browser, so they are read through the account this email belongs to.
      // Without this the panel showed a member's visits and none of the messages
      // they actually brought to the tool.
      if (row.user_email) {
        try {
          const people = await base44.entities.User.list();
          const match = (people || []).find(
            (p) => String(p.email || "").toLowerCase() === row.user_email.toLowerCase()
          );
          if (match) {
            const mine = await base44.entities.Analysis.filter(
              { created_by_id: match.id },
              { sort: "-created_date", limit: 10 }
            );
            said = [...said, ...(mine?.items || [])]
              .sort((a, b) => new Date(b.created_date) - new Date(a.created_date))
              .slice(0, 10);
          }
        } catch (e) {
          // Their visits still show; only the saved readings are missing.
        }
      }
      setViews(found);
      setTyped(said);
      return { views: found, typed: said };
    } catch (e) {
      setViews([]);
      setTyped([]);
      return { views: [], typed: [] };
    } finally {
      setLoading(false);
    }
  };

  const toggle = () => {
    if (open) {
      setOpen(false);
      return;
    }
    setOpen(true);
    if (!views) load();
  };

  const copy = async () => {
    const data = await load();
    const text = dossier(row, data.views, data.typed);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
    } catch (e) {
      // A page inside the builder preview can be refused the clipboard API; the
      // old selection copy still works there, so the tap never does nothing.
      try {
        const field = document.createElement("textarea");
        field.value = text;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        document.execCommand("copy");
        field.remove();
        setCopied(true);
      } catch (inner) {
        setCopied(false);
      }
    }
    window.setTimeout(() => setCopied(false), 2500);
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
          {/* The whole picture on the clipboard, ready to paste into the chat
              with the builder — that is how the owner asks about a visitor. */}
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button
              onClick={copy}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                copied
                  ? "border-emerald-200 bg-emerald-50 text-emerald-700"
                  : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
              }`}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? "Copied — paste it in the chat" : "Copy their details"}
            </button>
            <span className="text-[11px] text-slate-400">Everything about them, plus their screens and messages.</span>
          </div>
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