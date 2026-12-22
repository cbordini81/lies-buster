import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Loader2, RotateCcw } from "lucide-react";
import { deviceKey, deviceKeyLegacy, visitorId } from "@/lib/visitorTracking";

// The owner's door back to a fresh visitor: the free analyses and free briefs a
// device has spent are filed against that device, so signing out, clearing the
// browser or reinstalling the app never earns another three. This clears them
// for the phone or computer this page is open on, so the visitor experience can
// be walked through from the start.
export default function GuestAllowanceReset() {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [error, setError] = useState("");

  const reset = async () => {
    setBusy(true);
    setError("");
    setDone(null);
    try {
      const res = await base44.functions.invoke("reset-guest-allowance", {
        device_key: deviceKey(),
        device_key_legacy: deviceKeyLegacy(),
        visitor_key: visitorId(),
      });
      setDone(res?.data || {});
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "Could not reset this device.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50/60 p-4 mb-4">
      <p className="text-sm font-semibold text-slate-900">Test as a visitor</p>
      <p className="text-xs text-slate-600 mt-1 leading-relaxed">
        This clears the free analyses and free daily briefs this device has already spent, so it starts again
        as a brand-new visitor: three free analyses and three free briefs. Open this page on the phone you want
        to test with, then sign out and open the app.
      </p>

      <button
        onClick={reset}
        disabled={busy}
        className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-900 px-3 py-2 text-xs font-semibold text-white disabled:opacity-60"
      >
        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RotateCcw className="w-3.5 h-3.5" />}
        {busy ? "Clearing…" : "Give this device a fresh visitor allowance"}
      </button>

      {done && (
        <p className="mt-2 text-xs font-medium text-emerald-700">
          Cleared {done.cleared_analyses || 0} free {done.cleared_analyses === 1 ? "analysis" : "analyses"} and{" "}
          {done.cleared_briefs || 0} free {done.cleared_briefs === 1 ? "brief" : "briefs"}. Sign out, then open
          the app: you are a new visitor again.
        </p>
      )}
      {error && <p className="mt-2 text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}