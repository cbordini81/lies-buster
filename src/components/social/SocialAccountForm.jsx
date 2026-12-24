import React, { useState } from "react";
import { Plus, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";

const PLATFORMS = [
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
  { value: "youtube", label: "YouTube" },
  { value: "twitter", label: "X / Twitter" },
];

// Adding an account is one handle and one network: the sync reads everything
// else from the profile itself.
export default function SocialAccountForm({ onAdd, busy }) {
  const [platform, setPlatform] = useState("instagram");
  const [handle, setHandle] = useState("");
  const [label, setLabel] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    const clean = handle.trim().replace(/^@+/, "").replace(/\/+$/, "");
    if (!clean) return;
    await onAdd({ platform, handle: clean, label: label.trim() });
    setHandle("");
    setLabel("");
  };

  return (
    <form onSubmit={submit} className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-sm font-semibold text-slate-800 mb-3">Track an account</p>
      <div className="flex flex-col sm:flex-row gap-2">
        <select
          value={platform}
          onChange={(e) => setPlatform(e.target.value)}
          className="h-10 rounded-md border border-input bg-background px-3 text-sm text-slate-800 sm:w-40"
        >
          {PLATFORMS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
        <Input
          value={handle}
          onChange={(e) => setHandle(e.target.value)}
          placeholder="handle, without the @"
          className="bg-white sm:flex-1"
        />
        <Input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder="name (optional)"
          className="bg-white sm:w-40"
        />
        <button
          type="submit"
          disabled={busy || !handle.trim()}
          className="h-10 px-4 rounded-md bg-slate-900 text-white text-sm font-medium inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
        >
          {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Add
        </button>
      </div>
    </form>
  );
}