import React, { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Loader2, CheckCircle2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const REASONS = [
  { id: "harassment", it: "Molestie o bullismo", es: "Acoso o intimidación", en: "Harassment or bullying" },
  { id: "hate", it: "Odio o discriminazione", es: "Odio o discriminación", en: "Hate or discrimination" },
  { id: "threats", it: "Minacce o violenza", es: "Amenazas o violencia", en: "Threats or violence" },
  { id: "sexual", it: "Contenuti sessuali", es: "Contenido sexual", en: "Sexual content" },
  { id: "self_harm", it: "Autolesionismo", es: "Autolesión", en: "Self-harm" },
  { id: "spam", it: "Spam o truffa", es: "Spam o estafa", en: "Spam or scam" },
  { id: "other", it: "Qualcos'altro", es: "Otra cosa", en: "Something else" },
];

export default function ReportDialog({ open, onOpenChange, contentType, contentId, excerpt, authorId, authorName }) {
  const { lang } = useLanguage();
  const L = (it, es, en) => (lang === "it" ? it : lang === "es" ? es : en);
  const [reason, setReason] = useState("harassment");
  const [detail, setDetail] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setReason("harassment");
    setDetail("");
    setSent(false);
    setError("");
  }, [open]);

  const submit = async () => {
    if (sending) return;
    setSending(true);
    setError("");
    try {
      await base44.entities.ContentReport.create({
        content_type: contentType,
        content_id: String(contentId || ""),
        excerpt: (excerpt || "").slice(0, 500),
        author_id: authorId || "",
        author_name: authorName || "",
        reason,
        detail: detail.trim(),
      });
      setSent(true);
    } catch (e) {
      setError(e.message || L("Invio non riuscito.", "No se pudo enviar.", "Could not send."));
    }
    setSending(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle>{L("Segnala contenuto", "Denunciar contenido", "Report content")}</DialogTitle>
          <DialogDescription>
            {L(
              "Il nostro team esamina ogni segnalazione entro 24 ore.",
              "Nuestro equipo revisa cada denuncia en 24 horas.",
              "Our team reviews every report within 24 hours."
            )}
          </DialogDescription>
        </DialogHeader>

        {sent ? (
          <div className="text-center py-4 space-y-3">
            <CheckCircle2 className="w-9 h-9 text-emerald-500 mx-auto" />
            <p className="text-sm text-muted-foreground leading-relaxed">
              {L(
                "Grazie. Abbiamo ricevuto la segnalazione.",
                "Gracias. Hemos recibido tu denuncia.",
                "Thank you. Your report has been received."
              )}
            </p>
            <Button variant="outline" className="rounded-full" onClick={() => onOpenChange(false)}>
              {L("Chiudi", "Cerrar", "Close")}
            </Button>
          </div>
        ) : (
          <>
            <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
              {REASONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setReason(r.id)}
                  className={`w-full text-left text-sm px-3 py-2.5 rounded-xl border transition ${
                    reason === r.id
                      ? "border-rose-300 bg-rose-50 text-rose-700 font-medium"
                      : "border-border text-foreground hover:bg-muted/60"
                  }`}
                >
                  {L(r.it, r.es, r.en)}
                </button>
              ))}
            </div>

            <Textarea
              value={detail}
              onChange={(e) => setDetail(e.target.value)}
              placeholder={L("Vuoi aggiungere qualcosa?", "¿Quieres añadir algo?", "Anything to add? (optional)")}
              className="min-h-[70px] text-sm"
            />

            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}

            <div className="flex justify-end gap-2">
              <Button variant="ghost" className="rounded-full" onClick={() => onOpenChange(false)}>
                {L("Annulla", "Cancelar", "Cancel")}
              </Button>
              <Button className="rounded-full bg-rose-600 hover:bg-rose-700 text-white" onClick={submit} disabled={sending}>
                {sending && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
                {L("Invia segnalazione", "Enviar denuncia", "Send report")}
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}