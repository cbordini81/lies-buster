import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, MessageSquare, MessagesSquare, Sparkles, ArrowLeft, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useToast } from "@/components/ui/use-toast";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { displayName } from "@/lib/userName";
import { DECKS, SPREADS } from "@/lib/tarotDeck";

export default function UserProfile({ user, onBack }) {
  const { t } = useLanguage();
  const [threads, setThreads] = useState([]);
  const [replies, setReplies] = useState([]);
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    if (!user?.id) return;
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const [threadItems, replyItems, readingItems] = await Promise.all([
          base44.entities.Thread.filter({ created_by_id: user.id }, "-created_date", 20),
          base44.entities.Reply.filter({ created_by_id: user.id }, "-created_date", 20),
          base44.entities.TarotReading.list("-created_date", 20),
        ]);
        if (!alive) return;
        setThreads(threadItems || []);
        setReplies(replyItems || []);
        setReadings(readingItems || []);
      } catch (e) {
        toast({ title: t("profile.couldntLoadActivity"), description: e.message, variant: "destructive" });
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
      toast({ title: t("profile.couldntDeleteReading"), description: e.message, variant: "destructive" });
    }
    setDeleting(null);
  };

  const fmtDate = (d) => d ? new Date(d).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" }) : "";

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-muted-foreground/80" />
      </div>
    );
  }

  const name = displayName(user) || user?.email || t("community.member");

  return (
    <div className="max-w-3xl mx-auto">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground min-h-[44px] mb-4">
        <ArrowLeft className="w-4 h-4" /> {t("profile.backToCommunities")}
      </button>

      {/* Profile header */}
      <Card className="p-6 rounded-2xl border-border shadow-sm flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xl font-semibold shrink-0">
          {name.charAt(0).toUpperCase()}
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold tracking-tight text-foreground truncate">{name}</h2>
          <p className="text-sm text-muted-foreground mt-0.5">{t("profile.activityHeading")}</p>
        </div>
      </Card>

      {/* Recent threads */}
      <section className="mt-7">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
          <MessagesSquare className="w-4 h-4 text-violet-500" /> {t("profile.recentThreads")}
          <span className="ml-auto text-xs font-normal text-muted-foreground/80">{threads.length}</span>
        </h3>
        {threads.length === 0 ? (
          <p className="text-sm text-muted-foreground/80 italic px-1">{t("profile.noThreads")}</p>
        ) : (
          <div className="space-y-2.5">
            {threads.map((threadItem) => (
              <Card key={threadItem.id} className="p-4 rounded-xl bg-neutral-900 border-neutral-800 shadow-sm">
                <p className="text-sm font-semibold leading-snug text-white">{threadItem.title}</p>
                <p className="text-sm text-white mt-1 line-clamp-2 leading-relaxed">{threadItem.body}</p>
                <p className="text-xs text-slate-400 mt-2">{fmtDate(threadItem.created_date)}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Recent replies */}
      <section className="mt-7">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
          <MessageSquare className="w-4 h-4 text-violet-500" /> {t("profile.recentReplies")}
          <span className="ml-auto text-xs font-normal text-muted-foreground/80">{replies.length}</span>
        </h3>
        {replies.length === 0 ? (
          <p className="text-sm text-muted-foreground/80 italic px-1">{t("profile.noReplies")}</p>
        ) : (
          <div className="space-y-2.5">
            {replies.map((r) => (
              <Card key={r.id} className="p-4 rounded-xl bg-neutral-900 border-neutral-800 shadow-sm">
                <p className="text-sm text-white leading-relaxed line-clamp-3">{r.body}</p>
                <p className="text-xs text-slate-400 mt-2">{fmtDate(r.created_date)}</p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Saved tarot readings */}
      <section className="mt-7">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
          <Sparkles className="w-4 h-4 text-violet-500" /> {t("profile.savedReadings")}
          <span className="ml-auto text-xs font-normal text-muted-foreground/80">{readings.length}</span>
        </h3>
        {readings.length === 0 ? (
          <p className="text-sm text-muted-foreground/80 italic px-1">{t("profile.noReadings")}</p>
        ) : (
          <div className="space-y-2.5">
            {readings.map((rd) => (
              <Card key={rd.id} className="p-4 rounded-xl border-border bg-card shadow-sm">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[15px] font-semibold text-foreground leading-snug">{rd.question}</p>
                    <p className="text-xs font-medium text-violet-500 mt-0.5">
                      {DECKS[rd.deck]?.label || rd.deck} · {SPREADS[rd.spread] ? t(`tarot.spread.${rd.spread}`) : rd.spread}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-muted-foreground hover:text-rose-600 shrink-0"
                    onClick={() => deleteReading(rd.id)}
                    disabled={deleting === rd.id}
                  >
                    {deleting === rd.id ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
                  </Button>
                </div>
                {rd.overview && <p className="text-sm text-foreground mt-2 leading-relaxed line-clamp-3">{rd.overview}</p>}
                {Array.isArray(rd.cards) && rd.cards.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mt-2.5">
                    {rd.cards.slice(0, 6).map((c, i) => (
                      <span key={i} className="text-[11px] px-2 py-0.5 rounded-full bg-violet-500/10 border border-violet-400/40 text-foreground">
                        {c.name}{c.orientation === "reversed" ? " ↺" : ""}
                      </span>
                    ))}
                  </div>
                )}
                <p className="text-xs text-muted-foreground/80 mt-2">{fmtDate(rd.created_date)}</p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}