import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function ThreadReplyComposer({ threadId, authorName, onPosted }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const es = lang === "es";
  const L = (itTxt, esTxt, enTxt) => (it ? itTxt : es ? esTxt : enTxt);
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    if (posting) return;
    if (!body.trim()) {
      setError(L("Scrivi una risposta prima di pubblicare.", "Escribe una respuesta antes de publicar.", "Write a reply before posting."));
      return;
    }
    setPosting(true);
    setError("");
    try {
      const res = await base44.functions.invoke("create-community-post", {
        type: "reply",
        body: body.trim(),
        thread_id: threadId
      });
      setBody("");
      onPosted(res.data);
    } catch (e) {
      setError(e.message || L("Impossibile rispondere. Riprova.", "No se pudo responder. Inténtalo de nuevo.", "Couldn't post your reply. Please try again."));
    } finally {
      setPosting(false);
    }
  };
  return (
    <Card className="p-4 rounded-2xl shadow-sm mb-5">
      <form onSubmit={submit} noValidate className="space-y-3">
        <label className="block text-sm font-semibold" htmlFor="thread-reply-body">{L("Scrivi una risposta", "Escribe una respuesta", "Write a reply")}</label>
        <textarea id="thread-reply-body" name="reply" value={body} onChange={(e) => setBody(e.target.value)} required rows={4} placeholder={L("Scrivi qui la tua risposta…", "Escribe tu respuesta aquí…", "Type your reply here…")} className="block w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring" />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-end"><Button type="submit" disabled={posting} className="rounded-full">{posting ? <Loader2 className="animate-spin" /> : <Send />}{L("Rispondi", "Responder", "Reply")}</Button></div>
      </form>
    </Card>
  );
}