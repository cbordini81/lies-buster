import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

// What the reading said, in full: the summary the person saw, the markers that
// fired with the wordings that set them off, and the expert opinion when one was
// kept.
//
// Nothing here calls a model. Everything shown was produced for that reading
// already, so opening it costs nothing at all — this is a window onto what was
// answered, not a new answer.
export default function AnalysisOpinion({ row, note }) {
  const [open, setOpen] = useState(false);
  const fired = (row.parameters || []).filter((p) => p && p.triggered);
  const summary = row.summary || "";
  const opinion = note?.opinion || "";

  if (!summary && fired.length === 0 && !opinion) return null;

  return (
    <div className="mt-1.5">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 underline hover:text-slate-900"
      >
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
        {open ? "Hide what the reading said" : "See what the reading said"}
      </button>

      {open && (
        <div className="mt-2 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          {summary && (
            <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
              {summary}
            </p>
          )}

          {fired.length > 0 && (
            <div>
              <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                What stood out
              </p>
              <ul className="space-y-1">
                {fired.map((p, i) => (
                  <li key={`${p.number ?? i}`} className="text-xs leading-relaxed text-slate-600">
                    <span className="font-medium text-slate-700">{p.name || "Marker"}</span>
                    {Array.isArray(p.matches) && p.matches.length > 0 && (
                      <span className="text-slate-500">
                        {" — “"}
                        {p.matches.slice(0, 3).join("”, “")}
                        {"”"}
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {opinion ? (
            <div>
              <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-slate-400">
                The expert opinion
              </p>
              <p className="text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
                {opinion}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">
              No expert opinion was kept for this reading.
            </p>
          )}
        </div>
      )}
    </div>
  );
}