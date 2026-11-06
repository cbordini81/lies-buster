import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Flag, Ban, Loader2 } from "lucide-react";
import ReportDialog from "@/components/community/ReportDialog";
import useBlockedMembers from "@/hooks/useBlockedMembers";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Report and block, the two controls every store requires wherever members can
// post or message each other. Both are available on someone else's post only.
export default function SafetyActions({
  contentType,
  contentId,
  excerpt,
  authorId,
  authorName,
  onBlocked,
  iconOnly = false,
}) {
  const { lang } = useLanguage();
  const L = (it, es, en) => (lang === "it" ? it : lang === "es" ? es : en);
  const { block } = useBlockedMembers();
  const [reportOpen, setReportOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);

  if (!authorId) return null;

  const doBlock = async () => {
    setBusy(true);
    try {
      await block(authorId, authorName);
      setConfirmOpen(false);
      onBlocked?.();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-0.5">
      <Button
        variant="ghost"
        size={iconOnly ? "icon" : "sm"}
        onClick={() => setReportOpen(true)}
        aria-label={L("Segnala", "Denunciar", "Report")}
        title={L("Segnala", "Denunciar", "Report")}
        className="text-muted-foreground hover:text-rose-600 rounded-full"
      >
        <Flag className={iconOnly ? "w-3.5 h-3.5" : "w-3.5 h-3.5 mr-1"} />
        {!iconOnly && L("Segnala", "Denunciar", "Report")}
      </Button>

      <Button
        variant="ghost"
        size={iconOnly ? "icon" : "sm"}
        onClick={() => setConfirmOpen(true)}
        aria-label={L("Blocca", "Bloquear", "Block")}
        title={L("Blocca", "Bloquear", "Block")}
        className="text-muted-foreground hover:text-rose-600 rounded-full"
      >
        <Ban className={iconOnly ? "w-3.5 h-3.5" : "w-3.5 h-3.5 mr-1"} />
        {!iconOnly && L("Blocca", "Bloquear", "Block")}
      </Button>

      <ReportDialog
        open={reportOpen}
        onOpenChange={setReportOpen}
        contentType={contentType}
        contentId={contentId}
        excerpt={excerpt}
        authorId={authorId}
        authorName={authorName}
      />

      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent className="max-w-sm rounded-2xl">
          <DialogHeader>
            <DialogTitle>{L("Bloccare questo membro?", "¿Bloquear a este miembro?", "Block this member?")}</DialogTitle>
            <DialogDescription>
              {L(
                `Non vedrai più i post e i messaggi di ${authorName || "questo membro"}. Puoi sbloccarlo quando vuoi dalla Community.`,
                `Ya no verás las publicaciones ni los mensajes de ${authorName || "este miembro"}. Puedes desbloquearlo cuando quieras desde la Comunidad.`,
                `You will no longer see posts or messages from ${authorName || "this member"}. You can unblock them any time from the Community.`
              )}
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" className="rounded-full" onClick={() => setConfirmOpen(false)}>
              {L("Annulla", "Cancelar", "Cancel")}
            </Button>
            <Button className="rounded-full bg-rose-600 hover:bg-rose-700 text-white" onClick={doBlock} disabled={busy}>
              {busy && <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />}
              {L("Blocca", "Bloquear", "Block")}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}