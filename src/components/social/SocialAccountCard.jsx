import React from "react";
import { Instagram, Youtube, Twitter, Music2, Loader2, RefreshCw, Trash2, ExternalLink, CheckCircle2 } from "lucide-react";

const ICONS = {
  instagram: Instagram,
  tiktok: Music2,
  youtube: Youtube,
  twitter: Twitter,
};

const TONES = {
  instagram: "bg-pink-50 text-pink-600",
  tiktok: "bg-purple-50 text-purple-600",
  youtube: "bg-red-50 text-red-600",
  twitter: "bg-sky-50 text-sky-600",
};

// 1,284 / 12.4K / 3.1M — a follower count has to be readable at a glance.
export const compact = (n) => {
  if (n == null) return "—";
  if (n < 1000) return String(n);
  if (n < 1000000) return `${(n / 1000).toFixed(n < 10000 ? 1 : 0)}K`;
  return `${(n / 1000000).toFixed(1)}M`;
};

const fmtDate = (value) =>
  value
    ? new Date(value).toLocaleString(undefined, {
        day: "numeric",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "";

export default function SocialAccountCard({ account, syncing, onSync, onDelete }) {
  const Icon = ICONS[account.platform] || Music2;
  const gain =
    account.followers != null && account.previous_followers != null
      ? account.followers - account.previous_followers
      : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <div className="flex items-start gap-3">
        {account.avatar_url ? (
          <img
            src={account.avatar_url}
            alt=""
            className="w-11 h-11 rounded-full object-cover bg-slate-100 shrink-0"
          />
        ) : (
          <div className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${TONES[account.platform] || "bg-slate-100 text-slate-500"}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {account.label || account.display_name || account.handle}
            </p>
            {account.verified && <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />}
          </div>
          <p className="text-xs text-slate-400 truncate">
            @{account.handle} · {account.platform}
          </p>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {account.profile_url && (
            <a
              href={account.profile_url}
              target="_blank"
              rel="noreferrer"
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              title="Open the profile"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
          <button
            onClick={() => onSync(account)}
            disabled={syncing}
            className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-40"
            title="Sync now"
          >
            {syncing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </button>
          <button
            onClick={() => onDelete(account)}
            className="p-1.5 rounded-lg text-slate-300 hover:bg-rose-50 hover:text-rose-500"
            title="Remove from the panel"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <div>
          <p className="text-lg font-bold text-slate-900 leading-tight">{compact(account.followers)}</p>
          <p className="text-[11px] text-slate-400">followers</p>
        </div>
        <div>
          <p className="text-lg font-bold text-slate-900 leading-tight">{compact(account.posts)}</p>
          <p className="text-[11px] text-slate-400">posts</p>
        </div>
        <div>
          <p className="text-lg font-bold text-slate-900 leading-tight">{compact(account.following)}</p>
          <p className="text-[11px] text-slate-400">following</p>
        </div>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-x-2 gap-y-1">
        {gain !== null && gain !== 0 && (
          <span className={`text-xs font-medium ${gain > 0 ? "text-emerald-600" : "text-rose-500"}`}>
            {gain > 0 ? "+" : ""}
            {compact(gain)} followers
          </span>
        )}
        <span className="text-[11px] text-slate-400">
          {account.last_synced ? `Synced ${fmtDate(account.last_synced)}` : "Never synced"}
        </span>
      </div>

      {account.last_error && (
        <p className="text-[11px] text-rose-500 mt-2">{account.last_error}</p>
      )}
    </div>
  );
}