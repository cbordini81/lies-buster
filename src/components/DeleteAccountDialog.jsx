import React, { useState } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Loader2, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useTranslation } from "@/lib/i18n/LanguageContext";

// The confirmation is deliberately plain about what goes: the account and
// everything saved under it. Nothing is deleted until the member confirms.
export default function DeleteAccountDialog({ open, onOpenChange }) {
  const { t } = useTranslation();
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  const handleOpenChange = (next) => {
    if (deleting) return;
    setError("");
    onOpenChange(next);
  };

  const confirm = async () => {
    setDeleting(true);
    setError("");
    try {
      const res = await base44.functions.invoke("delete-account", {});
      if (res?.data?.error) throw new Error(res.data.error);
      // The session belongs to an account that no longer exists.
      await base44.auth.logout("/");
    } catch (e) {
      setError(t("profile.deleteAccountError"));
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="rounded-2xl max-w-md">
        <AlertDialogHeader>
          <div className="w-11 h-11 rounded-full bg-rose-50 flex items-center justify-center mb-1">
            <Trash2 className="w-5 h-5 text-rose-600" />
          </div>
          <AlertDialogTitle>{t("profile.deleteAccountTitle")}</AlertDialogTitle>
          <AlertDialogDescription>{t("profile.deleteAccountBody")}</AlertDialogDescription>
        </AlertDialogHeader>

        {error && <p className="text-sm text-rose-600">{error}</p>}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting} className="rounded-full h-11">
            {t("profile.deleteAccountCancel")}
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={(event) => {
              event.preventDefault();
              confirm();
            }}
            disabled={deleting}
            className="rounded-full h-11 bg-rose-600 hover:bg-rose-500 text-white"
          >
            {deleting ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                {t("profile.deleteAccountDeleting")}
              </>
            ) : (
              t("profile.deleteAccountConfirm")
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}