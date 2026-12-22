import React from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import SafetyActions from "@/components/community/SafetyActions";
import useBlockedMembers from "@/hooks/useBlockedMembers";

export default function ThreadMessageList({ discussion, currentUserId, isAdmin }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const es = lang === "es";
  const L = (itTxt, esTxt, enTxt) => (it ? itTxt : es ? esTxt : enTxt);
  const { messages, count, cursor, loading, loadingMore, error, load, loadMore, remove } = discussion;
  // A blocked member's replies stay out of sight.
  const { isBlocked } = useBlockedMembers();
  const visible = messages.filter((message) => !isBlocked(message.created_by_id));
  const locale = it ? "it-IT" : es ? "es-ES" : "en";
  return (
    <div className="space-y-3 mb-5">
      <h3 className="text-sm font-semibold text-slate-400">{count} {L("messaggi", "mensajes", "messages")}</h3>
      {loading && <Loader2 className="mx-auto my-4 h-5 w-5 animate-spin text-muted-foreground" />}
      {error && <div role="alert" className="text-sm text-destructive">{error} <Button type="button" variant="link" onClick={load}>{L("Riprova", "Reintentar", "Try again")}</Button></div>}
      {visible.map((message) => (
        <Card key={message.id} className="p-4 rounded-xl bg-neutral-900 border-neutral-800 shadow-sm">
          <p className="text-sm text-white leading-relaxed whitespace-pre-wrap break-words">{message.body}</p>
          <div className="flex items-center justify-between gap-3 mt-3 pt-2 border-t border-neutral-800">
            <span className="text-xs text-slate-400">{message.author_name || L("Anonimo", "Anónimo", "Anonymous")} · {new Date(message.created_date).toLocaleString(locale)}</span>
            <div className="flex items-center gap-0.5">
              {currentUserId && (message.created_by_id === currentUserId || isAdmin) && <Button type="button" variant="ghost" size="icon" onClick={() => remove(message.id)} aria-label={L("Elimina messaggio", "Eliminar mensaje", "Delete message")}><Trash2 /></Button>}
              {currentUserId && message.created_by_id && message.created_by_id !== currentUserId && (
                <SafetyActions
                  contentType="reply"
                  contentId={message.id}
                  excerpt={message.body}
                  authorId={message.created_by_id}
                  authorName={message.author_name}
                  iconOnly
                />
              )}
            </div>
          </div>
        </Card>
      ))}
      {!loading && !error && visible.length === 0 && <p className="text-sm text-muted-foreground py-3">{L("Nessun messaggio. Scrivi il primo qui sotto.", "No hay mensajes. Escribe el primero abajo.", "No messages yet. Write the first one below.")}</p>}
      {cursor && <Button type="button" variant="outline" onClick={loadMore} disabled={loadingMore}>{loadingMore && <Loader2 className="animate-spin" />}{L("Altri messaggi", "Más mensajes", "Load more messages")}</Button>}
    </div>
  );
}