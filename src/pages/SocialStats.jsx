import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, RefreshCw, Share2 } from "lucide-react";
import SocialAccountForm from "@/components/social/SocialAccountForm";
import SocialAccountCard from "@/components/social/SocialAccountCard";

// Owner-only: the public numbers of the accounts the app is promoted from.
//
// Every figure here was read from the network itself by the social-stats
// function, which spends SocialCrawl credits per lookup, so nothing on this
// screen is estimated or typed in by hand.
export default function SocialStats() {
  const { user } = useAuth();
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [syncingId, setSyncingId] = useState("");
  const [credits, setCredits] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (user?.role !== "admin") return;
    let cancelled = false;
    (async () => {
      try {
        const page = await base44.entities.SocialAccount.filter({}, { sort: "-created_date", limit: 50 });
        if (!cancelled) setAccounts(page?.items || []);
      } catch {
        if (!cancelled) setError("Could not load the accounts.");
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [user]);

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

  const replace = (rows) => {
    setAccounts((current) =>
      current.map((c) => rows.find((r) => r.id === c.id) || c),
    );
  };

  const sync = async (account) => {
    setSyncingId(account.id);
    setError("");
    try {
      const res = await base44.functions.invoke("social-stats", { account_id: account.id });
      if (res.data?.error) setError(res.data.error);
      if (res.data?.accounts) replace(res.data.accounts);
      if (res.data?.credits_remaining != null) setCredits(res.data.credits_remaining);
    } catch (e) {
      setError(e?.response?.data?.error || "That account could not be read.");
    }
    setSyncingId("");
  };

  const syncAll = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("social-stats", {});
      if (res.data?.error) setError(res.data.error);
      if (res.data?.accounts) replace(res.data.accounts);
      if (res.data?.credits_remaining != null) setCredits(res.data.credits_remaining);
    } catch (e) {
      setError(e?.response?.data?.error || "The accounts could not be read.");
    }
    setBusy(false);
  };

  const add = async ({ platform, handle, label }) => {
    setBusy(true);
    setError("");
    try {
      const created = await base44.entities.SocialAccount.create({ platform, handle, label });
      setAccounts((current) => [created, ...current]);
      await sync(created);
    } catch (e) {
      setError(e?.response?.data?.error || "That account could not be added.");
    }
    setBusy(false);
  };

  const remove = async (account) => {
    setAccounts((current) => current.filter((c) => c.id !== account.id));
    try {
      await base44.entities.SocialAccount.delete(account.id);
    } catch {
      setError("That account could not be removed.");
    }
  };

  const totalFollowers = accounts.reduce((sum, a) => sum + (a.followers || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 pt-safe pb-safe">
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-3 mb-4">
          <Link to="/analyze" className="p-1.5 -ml-1 rounded-lg hover:bg-slate-200 transition" title="Back to app">
            <ArrowLeft className="w-5 h-5 text-slate-600" />
          </Link>
          <Share2 className="w-6 h-6 text-slate-700" />
          <h1 className="text-xl font-bold text-slate-900">Social stats</h1>
        </div>

        <p className="text-sm text-slate-500 mb-3">
          The public follower, post and following counts of the accounts you promote from, read straight from each
          network. Sync to refresh them.
        </p>

        <div className="flex flex-wrap items-center gap-2 mb-4 text-xs font-medium">
          <span className="rounded-full bg-slate-200/70 text-slate-700 px-3 py-1">
            {accounts.length} account{accounts.length === 1 ? "" : "s"}
          </span>
          {totalFollowers > 0 && (
            <span className="rounded-full bg-emerald-50 text-emerald-700 px-3 py-1">
              {totalFollowers.toLocaleString()} followers in total
            </span>
          )}
          {credits !== null && (
            <span className="rounded-full bg-slate-100 text-slate-500 px-3 py-1">{credits} SocialCrawl credits left</span>
          )}
          {accounts.length > 0 && (
            <button
              onClick={syncAll}
              disabled={busy}
              className="ml-auto inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3 py-1 text-slate-700 hover:bg-slate-100 disabled:opacity-40"
            >
              {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
              Sync all
            </button>
          )}
        </div>

        <SocialAccountForm onAdd={add} busy={busy} />

        {error && <p className="text-sm text-rose-600 mt-3">{error}</p>}

        {loading ? (
          <div className="flex justify-center py-10">
            <Loader2 className="w-5 h-5 animate-spin text-slate-400" />
          </div>
        ) : accounts.length === 0 ? (
          <p className="text-sm text-slate-400 py-6">
            No accounts yet. Add a handle above and its numbers appear here.
          </p>
        ) : (
          <div className="grid gap-3 mt-4 sm:grid-cols-2">
            {accounts.map((account) => (
              <SocialAccountCard
                key={account.id}
                account={account}
                syncing={syncingId === account.id}
                onSync={sync}
                onDelete={remove}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}