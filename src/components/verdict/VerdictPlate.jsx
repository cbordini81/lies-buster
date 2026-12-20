import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

// The plate: the dark glass card with a gold hairline that rises beneath the
// message, holds it in quotation, and answers with the app's own engine. The
// ring fills while the reading is on its way, then settles on the score, which
// counts up to itself so the eye catches it arriving.
//
// This is the same card the Android service draws over another app's chat — the
// copy, the geometry and the numbers are the shipped specification.

const RADIUS = 24;
const CIRC = 2 * Math.PI * RADIUS;

function useCountUp(target, active) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!active || typeof target !== "number") {
      setValue(0);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / 260);
      setValue(target * (1 - Math.pow(1 - t, 3)));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, active]);
  return value;
}

function preview(text) {
  const one = String(text || "").replace(/\s+/g, " ").trim();
  return one.length <= 64 ? one : `${one.slice(0, 64)}…`;
}

export default function VerdictPlate({ quote, phase, result, error, onClose }) {
  const score = typeof result?.deceit_score === "number" ? result.deceit_score : null;
  const shown = useCountUp(score, phase === "verdict");
  // How many markers were weighed at all. It comes from the response and is
  // never guessed: the engine pushes every one of its markers into the result,
  // so its own list is the count, and a response that carries neither says
  // nothing rather than inventing a denominator.
  const total = result?.total
    ?? (Array.isArray(result?.parameters) && result.parameters.length ? result.parameters.length : null);

  const markers = (result?.parameters || [])
    .filter((p) => p.triggered && p.name)
    .sort((a, b) => (b.count || 0) - (a.count || 0))
    .slice(0, 2);

  const offset = phase === "verdict" && score !== null
    ? CIRC * (1 - Math.min(1, Math.max(0, score / 100)))
    : CIRC * 0.08;

  return (
    <div className="animate-in fade-in slide-in-from-top-2 relative mt-2 rounded-2xl border border-gold/45 bg-[#0b0b0c]/95 p-3 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.9),0_0_0_1px_rgba(249,231,174,0.12)] duration-300">
      <button
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:text-foreground"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      <div className="flex items-center gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[10px] uppercase tracking-[0.18em] text-gold/70">Reading</p>
          <p className="mt-1 text-[13px] leading-snug text-foreground">“{preview(quote)}”</p>
          {phase === "verdict" && (
            <p className="mt-1.5 text-[11px] text-muted-foreground">
              {result?.triggeredCount ?? 0}{total ? ` of ${total}` : ""} markers
              {result?.confidence ? ` · ${result.confidence}% contained` : ""}
            </p>
          )}
          {phase === "reading" && (
            <p className="mt-1.5 text-[11px] text-muted-foreground">Reading the words…</p>
          )}
          {phase === "error" && (
            <p className="mt-1.5 text-[11px] text-destructive">{error}</p>
          )}
        </div>

        <div className="relative grid h-14 w-14 shrink-0 place-items-center">
          <svg viewBox="0 0 56 56" className="absolute inset-0 -rotate-90">
            <circle cx="28" cy="28" r={RADIUS} fill="none" stroke="currentColor" strokeWidth="3" className="text-white/10" />
            <circle
              cx="28"
              cy="28"
              r={RADIUS}
              fill="none"
              stroke="url(#goldRing)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray={CIRC}
              strokeDashoffset={offset}
              style={{ transition: "stroke-dashoffset 1.1s cubic-bezier(0.32,0.72,0,1)" }}
            />
            <defs>
              <linearGradient id="goldRing" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#f9e7ae" />
                <stop offset="55%" stopColor="#dcb264" />
                <stop offset="100%" stopColor="#b8832f" />
              </linearGradient>
            </defs>
          </svg>
          <span className="text-lg font-bold tabular-nums text-gold-light">
            {phase === "verdict" && score !== null ? Math.round(shown) : "·"}
          </span>
        </div>
      </div>

      {phase === "verdict" && markers.length > 0 && (
        <div className="mt-2.5 space-y-1 border-t border-white/10 pt-2">
          {markers.map((m) => (
            <p key={m.number} className="truncate text-[11px] text-muted-foreground">
              <span className="text-gold/80">#{m.number}</span> {m.name}
              {m.matches?.[0] ? <span className="text-foreground/70"> · “{m.matches[0]}”</span> : null}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}