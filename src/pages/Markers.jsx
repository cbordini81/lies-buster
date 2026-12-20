import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { ArrowLeft, Loader2 } from "lucide-react";

// Every marker the engine weighs, with the weight it carries.
//
// The list is served by the backend rather than written here: the marker names
// and their weights are the asset, and a page that carried them would put them
// in the public JavaScript bundle for anyone to download.

const tone = (weight) => {
  if (weight >= 4) return "border-rose-500/40 bg-rose-500/10 text-rose-300";
  if (weight >= 2) return "border-amber-500/40 bg-amber-500/10 text-amber-300";
  if (weight > 1) return "border-gold/40 bg-gold/10 text-gold";
  return "border-border bg-muted text-muted-foreground";
};

export default function Markers() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await base44.functions.invoke("marker-catalog", {});
        if (!alive) return;
        if (res?.data?.error) throw new Error(res.data.error);
        setData(res.data);
      } catch (e) {
        if (alive) setError(e?.message || "The list could not be read.");
      }
    })();
    return () => { alive = false; };
  }, []);

  // The page is reached from the profile menu, so it must always offer the way
  // back: an owner who lands here is otherwise on a dead end.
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

  if (!data) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const markers = data.markers || [];
  const weighted = markers.filter((m) => m.weight !== 1).length;

  return (
    <div className="mx-auto max-w-6xl px-5 pb-24 pt-12">
      {back}
      <p className="text-[11px] uppercase tracking-[0.22em] text-gold/70">The engine</p>
      <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground">
        {markers.length} markers
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        Every marker the engine checks, and the weight each one carries when it fires.
        An unweighted marker counts once; the rest count as shown.
      </p>
      {/* The numbering runs to 97 but only 90 markers exist, so the gaps are
          stated rather than left to look like missing rows. */}
      <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
        The numbers run to 97, but seven of them are no longer used: <span className="text-foreground">88 and 90–95</span>.
        Those markers were removed, not hidden — this list is read from the engine itself, so a marker
        that exists always appears here. Used: 1–87, 89, 96, 97.
      </p>

      <div className="mt-5 flex flex-wrap gap-2 text-[11px]">
        <span className="rounded-full border border-border px-3 py-1 text-muted-foreground">
          {markers.length} markers
        </span>
        <span className="rounded-full border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-amber-300">
          {weighted} weigh more than one
        </span>
        <span className="rounded-full border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-rose-300">
          heaviest ×5
        </span>
      </div>

      <ul className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {markers.map((m) => (
          <li key={m.number} className="rounded-xl border border-border bg-card p-3">
            <div className="flex items-start justify-between gap-2">
              <span className="font-mono text-[11px] text-muted-foreground">#{m.number}</span>
              <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${tone(m.weight)}`}>
                ×{m.weight}
              </span>
            </div>
            <p className="mt-1.5 text-[13px] leading-snug text-foreground">{m.name}</p>
            {m.cap !== 3 && (
              <p className="mt-1 text-[10px] text-muted-foreground">counts at most {m.cap}</p>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}