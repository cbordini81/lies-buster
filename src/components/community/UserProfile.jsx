import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2, MessageSquare, MessagesSquare, Sparkles, ArrowLeft, Trash2, Pencil, Check } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { displayName } from "@/lib/userName";
import { DECKS, SPREADS } from "@/lib/tarotDeck";

export default function UserProfile({ user, onBack, onUserUpdated }) {
  const { refreshUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const [savingName, setSavingName] = useState(false);

  const startEdit = () => { setDraft(displayName(user) || ""); setEditing(true); };
  const saveName = async () => {
    const name = draft.trim();
    if (!name) return;
    setSavingName(true);
    try {
      // full_name is a built-in that updateMe cannot change, so the editable
      // name is stored in the custom display_name field.
      await base44.auth.updateMe({ display_name: name });
      onUserUpdated?.({ ...user, display_name: name });
      refreshUser();
      setEditing(false);
    } catch (e) {
      // ignore
    }
    setSavingName(false);
  };
  const [threads, setThreads] = useState([]);
  const [replies, setReplies] = useState([]);
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);

  useEffect(() => {
    if (!user?.id) return;
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [t, r, rd] = await Promise.all([
          base44.entities.Thread.filter({ created_by_id: user.id }, "-created_date", 20),
          base44.entities.Reply.filter({ created_by_id: user.id }, "-created_date", 20),
          base44.entities.TarotReading.list("-created_date", 20),
        ]);
        if (!alive) return;
        setThreads(t || []);
        setReplies(r || []);
        setReadings(rd || []);
      } catch (e) {
        // ignore
      }
      if (alive) setLoading(false);
    })();
    return () => { alive = false; };
  }, [user?.id]);

  const deleteReading = async (id) => {
    setDeleting(id);
    try {
      await base44.entities.TarotReading.delete(id);
      setReadings((prev) => prev.filter((r) => r.id !== id));
    } catch (e) {
      // ignore
    }
    setDeleting(null);
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-slate-400" />
      </div>
    );
  }

  const name = displayName(user) || user?.email || "Member";

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-900 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to communities
      </button>

      {/* Profile header */}
      <Card className="p-6 rounded-2xl border-slate-200/80 shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xl font-semibold shrink-0">
          {name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          {editing ? (
            <div className="flex items-center gap-2">
              <Input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && saveName()}
                placeholder="Choose your username"
                maxLength={40}
                autoFocus
                className="max-w-xs"
              />
              <Button size="sm" onClick={saveName} disabled={savingName || !draft.trim()} className="rounded-full bg-violet-600 hover:bg-violet-700">
                {savingName ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />} Save
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setEditing(false)} className="text-slate-500">Cancel</Button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-semibold tracking-tight text-slate-900 truncate">{name}</h2>
              <button onClick={startEdit} className="text-slate-400 hover:text-violet-600 transition" title="Edit username">
                <Pencil className="w-4 h-4" />
              </button>
            </div>
          )}
          <p className="text-sm text-slate-500 mt-0.5">Your community activity & saved readings</p>
        </div>
      </Card>

      {/* Recent threads */}
      <section className="mt-7">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
          <MessagesSquare className="w-4 h-4 text-violet-500" /> Recent Threads
          <span className="ml-auto text-xs font-normal text-slate-400">{threads.length}</span>
        </h3>
        {threads.length === 0 ? (
          <p className="text-sm text-slate-400 italic px-1">You haven't started any threads yet.</p>
        ) : (
          <div className="space-y-2.5">
            {threads.map((t) => (
              <Card key={t.id} className="p-4 rounded-xl border-slate-200/80 shadow-sm">
                <p className="text-sm font-semibold text-slate-800 leading-snug">{t.title}</p>
                <p className="text-sm text-slate-500 mt-1 line-clamp-2 leading-relaxed">{t.body}</p>
                <p className="text-xs text-slate-400 mt-2">{fmtDate(t.created_date)}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Recent replies */}
      <section className="mt-7">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
          <MessageSquare className="w-4 h-4 text-violet-500" /> Recent Replies
          <span className="ml-auto text-xs font-normal text-slate-400">{replies.length}</span>
        </h3>
        {replies.length === 0 ? (
          <p className="text-sm text-slate-400 italic px-1">You haven't replied to any threads yet.</p>
        ) : (
          <div className="space-y-2.5">
            {replies.map((r) => (
              <Card key={r.id} className="p-4 rounded-xl border-slate-200/80 shadow-sm">
                <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">{r.body}</p>
                <p className="text-xs text-slate-400 mt-2">{fmtDate(r.created_date)}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Saved tarot readings */}
      <section className="mt-7">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-700 mb-3">
          <Sparkles className="w-4 h-4 text-violet-500" /> Saved Tarot Readings
          <span className="ml-auto text-xs font-normal text-slate-400">{readings.length}</span>
        </h3>
        {readings.length === 0 ? (
          <p className="text-sm text-slate-400 italic px-1">No saved readings yet — draw some cards in the Tarot tab.</p>
        ) : (
          <div className="space-y-2.5">
            {readings.map((rd) => (
              <Card key={rd.id} className="p-4 rounded-xl border-violet-100 bg-violet-50/30 shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-800 leading-snug">{rd.question}</p>
                    <p className="text-xs text-violet-500 mt-0.5">
                      {DECKS[rd.deck]?.label || rd.deck} · {SPREADS[rd.spread]?.label || rd.spread}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 text-slate-400 hover:text-rose-600 shrink-0"
                    onClick={() => deleteReading(rd.id)}
                    disabled={deleting === rd.id}
                  >
                    {deleting === rd.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </Button>
                </div>
                {rd.overview && <p className="text-sm text-slate-600 mt-2 leading-relaxed line-clamp-3">{rd.overview}</p>}
                {Array.isArray(rd.cards) && rd.cards.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {rd.cards.slice(0, 6).map((c, i) => (
                      <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-white border border-violet-200 text-slate-600">
                        {c.name}{c.orientation === "reversed" ? " ↺" : ""}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-xs text-slate-400 mt-2">{fmtDate(rd.created_date)}</p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}