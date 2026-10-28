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
import { Check, Loader2, Trash2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useTranslation } from "@/lib/i18n/LanguageContext";

// The confirmation is deliberately plain about what goes: the account and
// everything saved under it. Nothing is deleted until the member confirms.
//
// Deleting is followed by a plain confirmation on screen and then sign-out:
// the session belongs to an account that no longer exists, so leaving it in
// place would strand the member in a broken app.
export default function DeleteAccountDialog({ open, onOpenChange }) {
  const { t } = useTranslation();
  const [deleting, setDeleting] = useState(false);
  const [deleted, setDeleted] = useState(false);
  const [error, setError] = useState("");

  const handleOpenChange = (next) => {
    if (deleting) return;
    setError("");
    onOpenChange(next);
  };

  const removeAccount = async () => {
    // The platform's own deletion call when the SDK offers it, and the app's
    // server-side deletion otherwise. Both resolve the member from the session,
    // so the account removed is always the signed-in one — and if the platform
    // call is missing or refuses, the server call still runs instead of the
    // member simply seeing an error.
    if (typeof base44.auth.deleteMe === "function") {
      try {
        await base44.auth.deleteMe();
        return;
      } catch (e) {
        // fall through to the app's own deletion
      }
    }
    const res = await base44.functions.invoke("delete-account", {});
    if (res?.data?.error) throw new Error(res.data.error);
    if (res?.data?.deleted !== true) throw new Error("The account was not deleted");
  };

  const confirm = async () => {
    setDeleting(true);
    setError("");
    try {
      await removeAccount();
      setDeleted(true);
      setDeleting(false);
      // Let the confirmation be read before the session ends.
      // The session belonged to an account that no longer exists, so it ends on
      // the sign-in screen rather than dropping back into the app.
      window.setTimeout(async () => {
        try {
          await base44.auth.logout("/login");
        } catch (e) {
          // The session is already gone with the account; go to sign-in anyway.
          window.location.href = "/login";
        }
      }, 1800);
    } catch (e) {
      setError(t("profile.deleteAccountError"));
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className="rounded-2xl max-w-md">
        {deleted ? (
          <>
            <AlertDialogHeader>
              <div className="w-11 h-11 rounded-full bg-emerald-50 flex items-center justify-center mb-1">
                <Check className="w-5 h-5 text-emerald-600" />
              </div>
              <AlertDialogTitle>{t("profile.deleteAccountDone")}</AlertDialogTitle>
              <AlertDialogDescription>{t("profile.deleteAccountSigningOut")}</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("profile.deleteAccountSigningOut")}
              </div>
            </AlertDialogFooter>
          </>
        ) : (
          <>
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
          </>
        )}
      </AlertDialogContent>
    </AlertDialog>
  );
}