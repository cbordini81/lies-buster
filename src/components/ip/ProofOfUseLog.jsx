import React, { useState, useEffect } from "react";
import { Plus, Trash2, BookOpen } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

const KINDS = [
  { value: "store_listing", label: "Store listing" },
  { value: "website", label: "Website" },
  { value: "launch_post", label: "Launch post / email" },
  { value: "invoice", label: "Invoice or receipt" },
  { value: "screenshot", label: "Screenshot" },
  { value: "registration", label: "Trade mark record" },
  { value: "other", label: "Other" },
];

// The member's own calendar date, not UTC — near midnight in Brisbane the UTC
// date is already tomorrow, and the log is about real local days.
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

// A dated trail of the name in use. A registration can be challenged for
// non-use years later, and the answer is a list with dates on it — so the
// owner keeps one here rather than relying on memory.
export default function ProofOfUseLog() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ date: today(), kind: "store_listing", title: "", detail: "", url: "" });

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (!isAdmin) return;
    base44.entities.UseEvidence.list("-date", 100)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [isAdmin]);

  if (!isAdmin) return null;

  const add = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return;
    setSaving(true);
    try {
      const created = await base44.entities.UseEvidence.create({
        date: form.date,
        kind: form.kind,
        title: form.title.trim(),
        detail: form.detail.trim(),
        url: form.url.trim(),
      });
      setItems((prev) => [created, ...prev].sort((a, b) => (a.date < b.date ? 1 : -1)));
      setForm({ date: today(), kind: form.kind, title: "", detail: "", url: "" });
    } catch (err) {
      // Nothing saved; the form keeps what was typed.
    }
    setSaving(false);
  };

  const remove = async (id) => {
    try {
      await base44.entities.UseEvidence.delete(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      // ignore
    }
  };

  return (
    <section className="print:hidden mb-6 rounded-2xl border border-neutral-300 bg-white p-4 sm:p-5 shadow-sm">
      <div className="flex items-start gap-2.5">
        <BookOpen className="w-4 h-4 text-neutral-700 mt-0.5 shrink-0" />
        <div>
          <h2 className="text-sm font-semibold text-neutral-900">Proof-of-use log</h2>
          <p className="text-[11px] text-neutral-600 mt-0.5 leading-relaxed">
            Only you can see this. Every dated entry here is what answers a later challenge that the name was never
            really used. Add one entry for each thing that shows the name and a date.
          </p>
        </div>
      </div>

      <form onSubmit={add} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-6">
        <input
          type="date"
          value={form.date}
          onChange={(e) => setForm({ ...form, date: e.target.value })}
          className="col-span-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-[11.5px] text-neutral-900"
        />
        <select
          value={form.kind}
          onChange={(e) => setForm({ ...form, kind: e.target.value })}
          className="col-span-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-[11.5px] text-neutral-900"
        >
          {KINDS.map((k) => (
            <option key={k.value} value={k.value}>{k.label}</option>
          ))}
        </select>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          placeholder="What it is, e.g. App Store listing live"
          className="col-span-2 sm:col-span-2 rounded-lg border border-neutral-300 px-2 py-1.5 text-[11.5px] text-neutral-900"
        />
        <input
          value={form.url}
          onChange={(e) => setForm({ ...form, url: e.target.value })}
          placeholder="Link (optional)"
          className="col-span-1 rounded-lg border border-neutral-300 px-2 py-1.5 text-[11.5px] text-neutral-900"
        />
        <button
          type="submit"
          disabled={saving || !form.title.trim()}
          className="col-span-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-neutral-900 px-2 py-1.5 text-[11.5px] font-semibold text-white hover:bg-neutral-800 disabled:opacity-40 active:scale-95 transition"
        >
          <Plus className="w-3.5 h-3.5" /> Add
        </button>
        <input
          value={form.detail}
          onChange={(e) => setForm({ ...form, detail: e.target.value })}
          placeholder="What it proves: the name as it appeared, the channel, anything worth noting"
          className="col-span-2 sm:col-span-6 rounded-lg border border-neutral-300 px-2 py-1.5 text-[11.5px] text-neutral-900"
        />
      </form>

      <div className="mt-4">
        {loading ? (
          <p className="text-[11px] text-neutral-500">Loading…</p>
        ) : items.length === 0 ? (
          <p className="text-[11px] text-neutral-500">Nothing logged yet. Start with today's store listings.</p>
        ) : (
          <ul className="divide-y divide-neutral-200 border-t border-neutral-200">
            {items.map((i) => (
              <li key={i.id} className="flex items-start gap-3 py-2">
                <span className="text-[11px] font-mono text-neutral-500 w-20 shrink-0 pt-0.5">{i.date}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-[12px] font-semibold text-neutral-900">{i.title}</p>
                  {i.detail && <p className="text-[11px] text-neutral-600 leading-snug">{i.detail}</p>}
                  {i.url && (
                    <a href={i.url} target="_blank" rel="noreferrer" className="text-[10.5px] text-neutral-500 underline break-all">
                      {i.url}
                    </a>
                  )}
                </div>
                <button
                  onClick={() => remove(i.id)}
                  className="shrink-0 rounded-md p-1 text-neutral-400 hover:text-red-600 hover:bg-red-50 transition"
                  aria-label="Delete entry"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}