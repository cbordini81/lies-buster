import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Check, Loader2, Trash2 } from "lucide-react";
import { useAuth } from "@/lib/AuthContext";

// Part of the member's data, deleted on request, with the account left open.
// Each category is deleted server-side, scoped to the signed-in member.
const CATEGORIES = [
  {
    key: "analyses",
    label: "Saved analyses",
    detail: "Every message you submitted for analysis, and the result saved with it.",
  },
  {
    key: "readings",
    label: "Readings and daily briefs",
    detail: "Your saved tarot readings and the daily guidance written for you.",
  },
  {
    key: "birth_details",
    label: "Birth details",
    detail: "The date, time and place of birth kept on your profile.",
  },
  {
    key: "community",
    label: "Community posts and messages",
    detail: "Threads you started, your replies, the private messages you sent, and your notifications.",
  },
];

export default function DeleteMyData() {
  const { refreshUser } = useAuth();
  const [picked, setPicked] = useState([]);
  const [confirming, setConfirming] = useState(false);
  const [working, setWorking] = useState(false);
  const [done, setDone] = useState(null);
  const [error, setError] = useState("");

  const toggle = (key) => {
    setConfirming(false);
    setDone(null);
    setError("");
    setPicked((current) =>
      current.includes(key) ? current.filter((item) => item !== key) : [...current, key]
    );
  };

  const run = async () => {
    setWorking(true);
    setError("");
    try {
      const res = await base44.functions.invoke("delete-my-data", { scopes: picked });
      if (res?.data?.error) throw new Error(res.data.error);
      setDone(res?.data?.removed || {});
      setPicked([]);
      setConfirming(false);
      if (refreshUser) refreshUser();
    } catch (e) {
      setError("Nothing was deleted. Please try again, or email us instead.");
    }
    setWorking(false);
  };

  const total = done ? Object.values(done).reduce((sum, n) => sum + (Number(n) || 0), 0) : 0;

  return (
    <section className="rounded-2xl border border-neutral-800 bg-neutral-900/60 p-5">
      <div className="flex items-center gap-2">
        <Trash2 className="w-4 h-4 text-amber-400" aria-hidden="true" />
        <h2 className="text-base font-semibold text-white">Delete some of your data</h2>
      </div>
      <p className="mt-2.5 text-sm leading-relaxed text-neutral-400">
        You can remove part of what you have saved and keep your account. Choose what to delete —
        this cannot be undone.
      </p>

      <div className="mt-4 space-y-2">
        {CATEGORIES.map((category) => {
          const active = picked.includes(category.key);
          return (
            <button
              key={category.key}
              type="button"
              onClick={() => toggle(category.key)}
              disabled={working}
              className={`w-full text-left rounded-xl border p-3.5 transition disabled:opacity-60 ${
                active
                  ? "border-amber-500/70 bg-amber-500/10"
                  : "border-neutral-800 bg-neutral-950/40 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`mt-0.5 w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 ${
                    active ? "bg-amber-500 border-amber-500" : "border-neutral-600"
                  }`}
                >
                  {active && <Check className="w-3.5 h-3.5 text-neutral-900" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-white">{category.label}</span>
                  <span className="block text-xs leading-relaxed text-neutral-400 mt-0.5">
                    {category.detail}
                  </span>
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {error && <p className="mt-3 text-sm text-rose-400">{error}</p>}

      {done && (
        <p className="mt-3 text-sm text-emerald-400">
          Deleted. {total > 0 ? `${total} item${total === 1 ? "" : "s"} removed` : "Your saved data was cleared"}.
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-3">
        {confirming ? (
          <>
            <button
              type="button"
              onClick={run}
              disabled={working}
              className="inline-flex items-center justify-center rounded-full bg-rose-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-rose-500 transition disabled:opacity-60"
            >
              {working ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {working ? "Deleting…" : "Yes, delete these"}
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              disabled={working}
              className="text-sm text-neutral-400 hover:text-white transition"
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            disabled={!picked.length || working}
            className="inline-flex items-center justify-center rounded-full border border-neutral-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 transition disabled:opacity-40"
          >
            Delete selected data
          </button>
        )}
      </div>
    </section>
  );
}