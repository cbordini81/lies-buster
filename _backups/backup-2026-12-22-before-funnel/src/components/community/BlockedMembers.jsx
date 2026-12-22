import React, { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ShieldOff, Loader2 } from "lucide-react";
import useBlockedMembers from "@/hooks/useBlockedMembers";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// A block has to be reversible, so the blocked members and the way back are
// shown in the Community itself. Renders nothing while the list is empty.
export default function BlockedMembers() {
  const { lang } = useLanguage();
  const L = (it, es, en) => (lang === "it" ? it : lang === "es" ? es : en);
  const { blocks, unblock } = useBlockedMembers();
  const [busyId, setBusyId] = useState(null);

  if (!blocks.length) return null;

  const release = async (userId) => {
    setBusyId(userId);
    try {
      await unblock(userId);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="mt-8">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground mb-3">
        <ShieldOff className="w-4 h-4 text-muted-foreground" />
        {L("Membri bloccati", "Miembros bloqueados", "Blocked members")}
        <span className="ml-auto text-xs font-normal text-muted-foreground/80">{blocks.length}</span>
      </h3>
      <Card className="p-2 rounded-2xl border-border shadow-sm divide-y divide-border">
        {blocks.map((b) => (
          <div key={b.id} className="flex items-center gap-3 px-2 py-2.5">
            <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-xs font-semibold text-muted-foreground shrink-0">
              {(b.blocked_user_name || "?").charAt(0).toUpperCase()}
            </div>
            <p className="text-sm text-foreground truncate flex-1">
              {b.blocked_user_name || L("Membro", "Miembro", "Member")}
            </p>
            <Button
              variant="outline"
              size="sm"
              className="rounded-full shrink-0"
              onClick={() => release(b.blocked_user_id)}
              disabled={busyId === b.blocked_user_id}
            >
              {busyId === b.blocked_user_id && <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />}
              {L("Sblocca", "Desbloquear", "Unblock")}
            </Button>
          </div>
        ))}
      </Card>
    </section>
  );
}