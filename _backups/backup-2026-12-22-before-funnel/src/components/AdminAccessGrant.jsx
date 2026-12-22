import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Check, Loader2, Unlock, Lock } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

/**
 * Owner-only control: give or take back every feature for one signed-up member.
 * The grant lives on their entitlement record, so their role and their
 * subscription stay exactly as they are.
 */
export default function AdminAccessGrant({ open, onOpenChange }) {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const apply = async (grant) => {
    const target = email.trim();
    if (!target || busy) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await base44.functions.invoke("grant-all-features", { email: target, grant });
      if (res.data?.error) throw new Error(res.data.error);
      setMessage(
        grant ? t("admin.grantsDone", { email: target }) : t("admin.grantsRevoked", { email: target })
      );
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || t("admin.grantsError"));
    }
    setBusy(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>{t("admin.grantsTitle")}</DialogTitle>
          <DialogDescription>{t("admin.grantsBody")}</DialogDescription>
        </DialogHeader>

        <div className="space-y-3">
          <div>
            <Label htmlFor="grant-email" className="text-xs text-slate-500">
              {t("admin.grantsEmail")}
            </Label>
            <Input
              id="grant-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t("support.emailPlaceholder")}
              className="mt-1.5"
            />
          </div>

          <div className="flex gap-2">
            <Button onClick={() => apply(true)} disabled={busy || !email.trim()} className="flex-1">
              {busy ? <Loader2 className="w-4 h-4 mr-1.5 animate-spin" /> : <Unlock className="w-4 h-4 mr-1.5" />}
              {t("admin.grantsGrant")}
            </Button>
            <Button
              onClick={() => apply(false)}
              disabled={busy || !email.trim()}
              variant="outline"
              className="flex-1"
            >
              <Lock className="w-4 h-4 mr-1.5" />
              {t("admin.grantsRevoke")}
            </Button>
          </div>

          {message && (
            <p className="flex items-center gap-1.5 text-xs text-emerald-600">
              <Check className="w-3.5 h-3.5" /> {message}
            </p>
          )}
          {error && <p className="text-xs text-rose-600">{error}</p>}
        </div>
      </DialogContent>
    </Dialog>
  );
}