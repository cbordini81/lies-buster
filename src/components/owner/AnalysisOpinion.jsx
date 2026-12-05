import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, Quote } from "lucide-react";

// The expert opinion for one reading, read on demand.
//
// Nothing is written until the owner asks for it: an opinion costs one model
// call, so it is never generated just because the row is on screen. Once it is
// written it is kept, and from then on the button only opens and closes it —
// the same reading is never paid for twice.
export default function AnalysisOpinion({ row, note, onSaved }) {
  const [open, setOpen] = useState(false);
  const [opinion, setOpinion] = useState(note?.opinion || "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [none, setNone] = useState(false);

  const write = async () => {
    setOpen(true);
    setLoading(true);
    setError("");
    setNone(false);
    try {
      const res = await base44.functions.invoke("expert-opinion", {
        result: {
          text: row.text || "",
          truth_score: row.truth_score || 0,
          deceit_score: row.deceit_score || 0,
          parameters: row.parameters || [],
        },
        subjectName: "",
        lang: row.lang || "en",
      });
      const text = res?.data?.opinion || "";
      if (!text) {
        setNone(true);
        return;
      }
      setOpinion(text);
      const saved = await base44.entities.ExpertOpinionNote.create({
        analysis_id: row.id,
        source: row.guest ? "guest" : "member",
        lang: row.lang || "en",
        deceit_score: row.deceit_score || 0,
        opinion: text,
      });
      onSaved?.(saved);
    } catch (e) {
      const status = e?.response?.status || e?.status;
      setError(
        status === 429
          ? "Too many at once — try this one again in a little while."
          : "The opinion could not be written just now."
      );
    }
    setLoading(false);
  };

  const label = opinion
    ? open
      ? "Hide the expert opinion"
      : "Read the expert opinion"
    : "Write the expert opinion";

  return (
    <div className="mt-1.5">
      <button
        onClick={() => (opinion ? setOpen((o) => !o) : write())}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 underline hover:text-slate-900"
      >
        <Quote className="w-3.5 h-3.5" />
        {label}
      </button>

      {open && (
        <div className="mt-2">
          {loading ? (
            <span className="inline-flex items-center gap-2 text-xs text-slate-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" /> Writing…
            </span>
          ) : error ? (
            <p className="text-xs text-rose-600">{error}</p>
          ) : none ? (
            <p className="text-xs text-slate-400">No opinion was written for this reading.</p>
          ) : (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm leading-relaxed text-slate-700 whitespace-pre-wrap break-words">
              {opinion}
            </div>
          )}
        </div>
      )}
    </div>
  );
}