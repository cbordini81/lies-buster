import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Check, Loader2, X } from "lucide-react";

// Every marker the engine weighs — traced, not just listed.
//
// A list on its own can never settle the question "is something missing?": it
// only shows what it was given. So this page asks the engine's own regression
// suite, which fires every marker on a sentence written for it, and shows the
// result per marker: the sentence, and whether the marker still fires on it.
// A marker that exists appears here; a marker that stopped working is marked.
//
// Owner-only, and served from the backend: the names and weights are the asset
// and never travel in the public bundle.

const tone = (weight) => {
  if (weight >= 4) return "border-rose-500/40 bg-rose-500/10 text-rose-300";
  if (weight >= 2) return "border-amber-500/40 bg-amber-500/10 text-amber-300";
  if (weight > 1) return "border-gold/40 bg-gold/10 text-gold";
  return "border-border bg-muted text-muted-foreground";
};

export default function Markers() {
  const [audit, setAudit] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await base44.functions.invoke("marker-audit", {});
        const d = res?.data || res;
        if (!alive) return;
        if (d?.error) throw new Error(d.error);
        setAudit(d);
      } catch (e) {
        if (alive) setError(e?.message || "The trace could not be run.");
      }
    })();
    return () => { alive = false; };
  }, []);

  const back = (
    <Link
      to="/"
      className="mb-6 inline-flex items-center gap-1.5 text-xs text-muted-foreground transition hover:text-foreground"
    >
      <ArrowLeft className="h-3.5 w-3.5" /> Back to the app
    </Link>
  );

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20 text-center">
        {back}
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    );
  }

  if (!audit) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
        <p className="text-xs text-muted-foreground">Firing every marker on its own sentence…</p>
      </div>
    );
  }

  const markers = [...(audit.inventory || [])].sort((a, b) => a.number - b.number);
  const dead = markers.filter((m) => !m.firesOnItsSample);
  const unused = audit.unusedNumbers || [];
  const weighted = markers.filter((m) => m.weight !== 1).length;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-12">
      {back}
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold/70">The engine, traced</p>
      <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground">
        {markers.length} markers, each one fired live
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Every marker below was just run against a sentence written for it. The tick means the engine
        still fires it; the sentence beside it is the one that does. Nothing here is typed by hand —
        it is read from the engine, so a marker that exists always appears, and one that stopped
        working shows a cross.
      </p>

      <div className={`mt-5 rounded-xl border px-4 py-3 text-[12px] leading-relaxed ${audit.ok ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300" : "border-rose-500/40 bg-rose-500/10 text-rose-300"}`}>
        {audit.summary}
      </div>

      <div className="mt-4 flex flex-wrap gap-2 text-[11px]">
        <span className="rounded-full border border-border px-3 py-1 text-muted-foreground">
          {markers.length} markers
        </span>
        <span className="rounded-full border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-emerald-300">
          {markers.length - dead.length} fire on their own sentence
        </span>
        {dead.length > 0 && (
          <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-rose-300">
            {dead.length} not firing
          </span>
        )}
        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-amber-300">
          {weighted} weigh more than one
        </span>
        {unused.length > 0 && (
          <span className="rounded-full border border-border px-3 py-1 text-muted-foreground">
            numbers never used: {unused.join(", ")}
          </span>
        )}
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {markers.map((m) => (
          <li key={m.number} className="rounded-xl border border-border bg-card p-3">
            <div className="flex items-start justify-between gap-2">
              <span className="flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground">
                #{m.number}
                {m.firesOnItsSample ? (
                  <Check className="h-3 w-3 text-emerald-400" />
                ) : (
                  <X className="h-3 w-3 text-rose-400" />
                )}
              </span>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tone(m.weight)}`}>
                ×{m.weight}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] leading-snug text-foreground">{m.name}</p>
            {m.sample && (
              <p className="mt-1.5 border-l border-border pl-2 text-[11px] italic leading-snug text-muted-foreground">
                {m.sample}
              </p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}