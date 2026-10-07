import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ThreadMessageList({ discussion, currentUserId, isAdmin }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const { messages, count, cursor, loading, loadingMore, error, load, loadMore, remove } = discussion;
  return (
    <div className="space-y-3 mb-5">
      <h3 className="text-sm font-semibold text-muted-foreground">{count} {it ? "messaggi" : "messages"}</h3>
      {loading && <Loader2 className="mx-auto my-4 h-5 w-5 animate-spin text-muted-foreground" />}
      {error && <div role="alert" className="text-sm text-destructive">{error} <Button type="button" variant="link" onClick={load}>{it ? "Riprova" : "Try again"}</Button></div>}
      {messages.map((message) => (
        <Card key={message.id} className="p-4 rounded-xl shadow-sm">
          <p className="text-sm text-foreground leading-relaxed whitespace-pre-wrap break-words">{message.body}</p>
          <div className="flex items-center justify-between gap-3 mt-3 pt-2 border-t border-border">
            <span className="text-xs text-muted-foreground">{message.author_name || (it ? "Anonimo" : "Anonymous")} · {new Date(message.created_date).toLocaleString(it ? "it-IT" : "en")}</span>
            {currentUserId && (message.created_by_id === currentUserId || isAdmin) && <Button type="button" variant="ghost" size="icon" onClick={() => remove(message.id)} aria-label={it ? "Elimina messaggio" : "Delete message"}><Trash2 /></Button>}
          </div>
        </Card>
      ))}
      {!loading && !error && messages.length === 0 && <p className="text-sm text-muted-foreground py-3">{it ? "Nessun messaggio. Scrivi il primo qui sotto." : "No messages yet. Write the first one below."}</p>}
      {cursor && <Button type="button" variant="outline" onClick={loadMore} disabled={loadingMore}>{loadingMore && <Loader2 className="animate-spin" />}{it ? "Altri messaggi" : "Load more messages"}</Button>}
    </div>
  );
}