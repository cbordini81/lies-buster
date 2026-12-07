import React, { useState, useEffect, useCallback } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { ArrowLeft, Ban, Loader2, ShieldOff } from "lucide-react";

// Owner-only: addresses that may never hold an account again. Blocking an
// address also removes the account on it, so the member is out immediately.
export default function BlockedEmails() {
  const { user } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const page = await base44.entities.BlockedEmail.filter({}, { sort: "-created_date", limit: 200 });
      setRows(page?.items || []);
    } catch (e) {
      setError("Could not load the blocked list.");
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (user?.role === "admin") load();
  }, [load, user]);

  const block = async () => {
    const address = email.trim().toLowerCase();
    if (!address.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await base44.functions.invoke("block-email", { email: address, reason });
      const removed = res?.data?.removed || 0;
      setMessage(
        removed > 0
          ? `${address} is blocked and its account was removed.`
          : `${address} is blocked.`
      );
      setEmail("");
      setReason("");
      await load();
    } catch (e) {
      setError(e?.response?.data?.error || "Could not block that address.");
    }
    setBusy(false);
  };

  const unblock = async (address) => {
    if (!window.confirm(`Allow ${address} to sign up again?`)) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await base44.functions.invoke("block-email", { email: address, unblock: true });
      setMessage(`${address} can sign up again.`);
      await load();
    } catch (e) {
      setError("Could not unblock that address.");
    }
    setBusy(false);
  };

  if (user?.role !== "admin") {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="text-center">
          <p className="text-slate-600 font-medium">Admin access required</p>
          <Link to="/analyze" className="text-sm text-slate-400 hover:text-slate-600 mt-2 inline-block">Back to app</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-6">
          <Link to="/analyze" className="p-1.5 -ml-1 rounded-lg hover:bg-slate-200 transition" title="Back to app">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <Ban className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">Blocked addresses</h1>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 mb-6">
          <p className="text-sm text-slate-500 mb-3">
            A blocked address can never create an account again, even with Google or Apple sign-in.
            Blocking also removes any account that exists on it right now.
          </p>
          <div className="space-y-2">
            <Input
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="bg-white"
            />
            <Input
              placeholder="Reason (optional)"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="bg-white"
            />
            <Button onClick={block} disabled={busy} className="w-full sm:w-auto">
              {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Ban className="w-4 h-4" />}
              Block and remove
            </Button>
          </div>
          {message && <p className="text-sm text-emerald-600 mt-3">{message}</p>}
          {error && <p className="text-sm text-rose-600 mt-3">{error}</p>}
        </div>

        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wide mb-2">
          Blocked ({rows.length})
        </h2>

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
          </div>
        ) : rows.length === 0 ? (
          <p className="text-sm text-slate-400 py-6">No blocked addresses yet.</p>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100">
            {rows.map((row) => (
              <div key={row.id} className="flex items-start gap-3 p-3">
                <ShieldOff className="w-4 h-4 text-rose-500 mt-0.5 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-800 break-all">{row.email}</p>
                  {row.reason && <p className="text-xs text-slate-500 mt-0.5">{row.reason}</p>}
                  <p className="text-xs text-slate-400 mt-0.5">
                    {new Date(row.created_date).toLocaleDateString()}
                  </p>
                </div>
                <button
                  onClick={() => unblock(row.email)}
                  disabled={busy}
                  className="text-xs font-medium text-slate-500 hover:text-slate-800 underline underline-offset-2 disabled:opacity-50"
                >
                  Allow again
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}