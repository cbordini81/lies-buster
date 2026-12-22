import React, { useCallback, useEffect, useRef, useState } from "react";
import { Bell, MessageSquare, MessagesSquare, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";

const PANEL_LIMIT = 20;

// Compact stamp ("now", "5m", "3h", "2d") — reads the same in every language.
function stamp(dateString) {
  const minutes = Math.max(0, Math.round((Date.now() - new Date(dateString).getTime()) / 60000));
  if (minutes < 1) return "now";
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  return `${Math.round(hours / 24)}d`;
}

export default function NotificationBell({ onOpen }) {
  const { t } = useLanguage();
  const { user } = useAuth();
  const userId = user?.id;
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const boxRef = useRef(null);

  const load = useCallback(async () => {
    if (!userId) { setLoading(false); return; }
    try {
      const [page, total] = await Promise.all([
        base44.entities.Notification.filter({ user_id: userId }, { sort: "-created_date", limit: PANEL_LIMIT }),
        base44.entities.Notification.count({ user_id: userId, read: false })
      ]);
      setItems(page.items);
      setUnread(total);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  useEffect(() => { load(); }, [load]);

  // A reply that lands while the member is in the app lifts the badge at once.
  useEffect(() => {
    if (!userId) return;
    return base44.entities.Notification.subscribe(() => { load(); });
  }, [userId, load]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (!boxRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", dismiss);
    return () => document.removeEventListener("mousedown", dismiss);
  }, [open]);

  const openItem = async (item) => {
    setOpen(false);
    onOpen?.(item);
    if (item.read) return;
    setItems((previous) => previous.map((n) => (n.id === item.id ? { ...n, read: true } : n)));
    setUnread((count) => Math.max(0, count - 1));
    await base44.entities.Notification.update(item.id, { read: true });
  };

  const markAllRead = async () => {
    setItems((previous) => previous.map((n) => ({ ...n, read: true })));
    setUnread(0);
    await base44.entities.Notification.updateMany({ user_id: userId, read: false }, { $set: { read: true } });
  };

  if (!userId) return null;

  return (
    <div className="relative" ref={boxRef}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-label={t("notif.title")}
        className="relative w-11 h-11 rounded-full flex items-center justify-center text-neutral-300 hover:text-amber-300 hover:bg-white/5 transition active:scale-95"
      >
        <Bell className="w-5 h-5" />
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-black">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-amber-500/20 bg-neutral-900 shadow-2xl shadow-black/40 z-30 overflow-hidden">
          <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-neutral-800">
            <span className="text-sm font-semibold text-amber-300">{t("notif.title")}</span>
            {unread > 0 && (
              <button onClick={markAllRead} className="text-[11px] text-neutral-400 hover:text-white transition">
                {t("notif.markAll")}
              </button>
            )}
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading ? (
              <div className="flex justify-center py-6">
                <Loader2 className="w-5 h-5 animate-spin text-neutral-600" />
              </div>
            ) : items.length === 0 ? (
              <p className="px-4 py-6 text-center text-xs text-neutral-500">{t("notif.empty")}</p>
            ) : (
              items.map((item) => {
                const Icon = item.kind === "message" ? MessagesSquare : MessageSquare;
                return (
                  <button
                    key={item.id}
                    onClick={() => openItem(item)}
                    className={`w-full flex items-start gap-2.5 px-4 py-3 text-left border-b border-neutral-800/60 last:border-0 transition ${
                      item.read ? "bg-neutral-900 hover:bg-neutral-800/60" : "bg-neutral-800/40 hover:bg-neutral-800"
                    }`}
                  >
                    <Icon className={`w-4 h-4 mt-0.5 shrink-0 ${item.read ? "text-neutral-500" : "text-teal-300"}`} />
                    <span className="min-w-0 flex-1">
                      <span className={`block text-[13px] leading-snug ${item.read ? "text-neutral-400" : "text-white font-medium"}`}>
                        {item.kind === "message"
                          ? t("notif.message", { name: item.actor_name })
                          : t("notif.reply", { name: item.actor_name })}
                      </span>
                      <span className="block mt-0.5 text-xs text-neutral-500 truncate">{item.preview}</span>
                    </span>
                    <span className="text-[10px] text-neutral-600 shrink-0 mt-0.5">{stamp(item.created_date)}</span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}