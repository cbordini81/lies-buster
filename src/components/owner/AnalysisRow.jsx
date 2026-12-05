import React, { useState } from "react";
import AnalysisOpinion from "@/components/owner/AnalysisOpinion";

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

// One message somebody brought to the tool: who brought it (a visitor with no
// account, or a member's address), when, what the reading said, and the text.
export default function AnalysisRow({ row, note, onSaved }) {
  const [open, setOpen] = useState(false);
  const text = row.text || "";
  const long = text.length > 260;

  return (
    <div className="p-3">
      <div className="flex flex-wrap items-center gap-2 mb-1.5">
        <span
          className={`text-[11px] font-medium px-2 py-0.5 rounded-full ${
            row.guest ? "bg-amber-50 text-amber-700" : "bg-slate-100 text-slate-700"
          }`}
        >
          {row.guest ? "Visitor (no account)" : row.email || "Member"}
        </span>
        <span className="text-xs text-slate-400">
          {fmtDateTime(row.created_date)}
          {row.lang ? ` · ${String(row.lang).toUpperCase()}` : ""}
        </span>
        <span className="ml-auto flex gap-1.5 text-[11px] font-medium">
          <span className="rounded-full bg-rose-50 text-rose-600 px-2 py-0.5">
            {Math.round(row.deceit_score || 0)}% deceit
          </span>
          <span className="rounded-full bg-emerald-50 text-emerald-700 px-2 py-0.5">
            {Math.round(row.truth_score || 0)}% truth
          </span>
        </span>
      </div>

      <p
        className="text-sm text-slate-700 whitespace-pre-wrap break-words overflow-hidden"
        style={{ maxHeight: open ? "none" : "5.5rem" }}
      >
        {text}
      </p>

      {long && (
        <button
          onClick={() => setOpen((o) => !o)}
          className="mt-1 text-xs text-slate-500 underline hover:text-slate-700"
        >
          {open ? "Show less" : "Read the whole message"}
        </button>
      )}

      {/* What was actually answered for this message — the summary, the markers
          that fired and the opinion if one was kept. Reading it costs nothing:
          it is all stored text, and no model is called from this page. */}
      <AnalysisOpinion row={row} note={note} />
    </div>
  );
}