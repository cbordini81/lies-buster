import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, Send } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function CommunityThreadComposer({ communityId, authorName, onPosted, onCancel }) {
  const { lang } = useLanguage();
  const it = lang === "it";
  const es = lang === "es";
  const L = (itTxt, esTxt, enTxt) => (it ? itTxt : es ? esTxt : enTxt);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [posting, setPosting] = useState(false);
  const [error, setError] = useState("");
  const submit = async (event) => {
    event.preventDefault();
    if (posting) return;
    if (!body.trim()) {
      setError(L("Scrivi un messaggio prima di pubblicare.", "Escribe un mensaje antes de publicar.", "Write a message before posting."));
      return;
    }
    setPosting(true);
    setError("");
    try {
      const res = await base44.functions.invoke("create-community-post", {
        type: "thread",
        title: title.trim(),
        body: body.trim(),
        community_id: communityId
      });
      onPosted(res.data?.id);
    } catch (e) {
      setError(e.message || L("Impossibile pubblicare. Riprova.", "No se pudo publicar. Inténtalo de nuevo.", "Couldn't post. Please try again."));
    } finally {
      setPosting(false);
    }
  };
  return (
    <Card className="p-5 mb-5 rounded-2xl shadow-sm">
      <form onSubmit={submit} noValidate className="space-y-3">
        <h3 className="font-semibold" style={{ color: "#7c3aed" }}>{L("Nuova discussione", "Nuevo hilo", "New thread")}</h3>
        <label className="block text-sm" htmlFor="community-thread-title">{L("Titolo della discussione (facoltativo)", "Título del hilo (opcional)", "Thread title (optional)")}</label>
        <input id="community-thread-title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} autoFocus className="block w-full rounded-md border border-input bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring" style={{ color: "#7c3aed" }} />
        <label className="block text-sm" htmlFor="community-thread-body">{L("Il tuo messaggio", "Tu mensaje", "Your message")}</label>
        <textarea id="community-thread-body" name="body" value={body} onChange={(e) => setBody(e.target.value)} rows={5} placeholder={L("Scrivi il tuo messaggio…", "Escribe tu mensaje…", "Write your message…")} className="block w-full resize-y rounded-md border border-input bg-background px-3 py-2 text-base focus:outline-none focus:ring-2 focus:ring-ring" />
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <div className="flex justify-end gap-2"><Button type="button" variant="outline" onClick={onCancel} disabled={posting} className="rounded-full">{L("Annulla", "Cancelar", "Cancel")}</Button><Button type="submit" disabled={posting} className="rounded-full">{posting ? <Loader2 className="animate-spin" /> : <Send />}{L("Crea discussione", "Crear hilo", "Create thread")}</Button></div>
      </form>
    </Card>
  );
}