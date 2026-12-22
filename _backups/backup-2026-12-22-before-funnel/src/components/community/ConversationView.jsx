import React, { useState, useEffect, useRef, useCallback } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ArrowLeft, Send, Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import SafetyActions from "@/components/community/SafetyActions";

export default function ConversationView({ partner, myId, myName, onBack }) {
  const { t } = useLanguage();
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  const loadMessages = useCallback(async () => {
    try {
      const items = await base44.entities.DirectMessage.filter(
        {
          $or: [
            { created_by_id: myId, recipient_id: partner.id },
            { created_by_id: partner.id, recipient_id: myId }
          ]
        },
        "created_date",
        500
      );
      setMessages(items || []);
      // Mark received messages as read
      const unread = (items || []).filter((m) => m.recipient_id === myId && !m.read);
      if (unread.length) {
        Promise.all(unread.map((m) => base44.entities.DirectMessage.update(m.id, { read: true }).catch(() => {})));
      }
    } catch (e) {
      // ignore
    }
    setLoading(false);
  }, [myId, partner.id]);

  useEffect(() => {
    loadMessages();
    const unsub = base44.entities.DirectMessage.subscribe(() => loadMessages());
    return unsub;
  }, [loadMessages]);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages]);

  const send = async () => {
    const body = draft.trim();
    if (!body || sending) return;
    // The message shows up in the feed on the spot; the saved copy replaces it
    // as soon as it lands, and a failure takes the bubble back out again.
    const optimistic = {
      id: `pending-${Date.now()}`,
      created_by_id: myId,
      recipient_id: partner.id,
      body,
      created_date: new Date().toISOString(),
      pending: true
    };
    setMessages((prev) => [...prev, optimistic]);
    setDraft("");
    setSending(true);
    try {
      await base44.functions.invoke("create-community-post", {
        type: "message",
        recipient_id: partner.id,
        recipient_name: partner.name,
        body
      });
      await loadMessages();
    } catch (e) {
      setMessages((prev) => prev.filter((m) => m.id !== optimistic.id));
      setDraft(body);
    }
    setSending(false);
  };

  // The other person's latest message, kept as the excerpt on a report.
  const lastReceived =
    messages.filter((m) => m.created_by_id === partner.id).slice(-1)[0]?.body || "";

  const fmtTime = (d) =>
    d
      ? new Date(d).toLocaleString(undefined, { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" })
      : "";

  return (
    <div>
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground min-h-[44px] mb-4">
        <ArrowLeft className="w-4 h-4" /> {t("dm.backToMessages")}
      </button>
      <Card className="rounded-2xl border-slate-200/80 shadow-sm overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-sm font-semibold shrink-0">
            {(partner.name || "M").charAt(0).toUpperCase()}
          </div>
          <h3 className="text-sm font-semibold text-foreground">{partner.name}</h3>
          <div className="ml-auto">
            <SafetyActions
              contentType="message"
              contentId={partner.id}
              excerpt={lastReceived}
              authorId={partner.id}
              authorName={partner.name}
              onBlocked={onBack}
              iconOnly
            />
          </div>
        </div>
        <div ref={scrollRef} className="px-4 py-4 space-y-3 max-h-[400px] overflow-y-auto bg-muted/40">
          {loading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
            </div>
          ) : messages.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-8">{t("dm.noMessages")}</p>
          ) : (
            messages.map((m) => {
              const mine = m.created_by_id === myId;
              return (
                <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                  <div
                    className={`max-w-[75%] px-3.5 py-2 rounded-2xl text-sm leading-relaxed ${m.pending ? "opacity-60 " : ""}${
                      mine
                        ? "bg-violet-500 text-white rounded-br-sm"
                        : "bg-card border border-border text-foreground rounded-bl-sm"
                    }`}
                  >
                    <p className="whitespace-pre-wrap break-words">{m.body}</p>
                    <p className={`text-[10px] mt-1 ${mine ? "text-violet-100" : "text-muted-foreground"}`}>{fmtTime(m.created_date)}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
        <div className="p-3 border-t border-border flex items-end gap-2">
          <Textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={t("dm.typeMessage")}
            className="min-h-[40px] max-h-24 resize-none text-sm"
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send();
              }
            }}
          />
          <Button
            onClick={send}
            disabled={!draft.trim() || sending}
            size="icon"
            className="rounded-full bg-violet-500 hover:bg-violet-600 shrink-0"
          >
            {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </Button>
        </div>
      </Card>
    </div>
  );
}