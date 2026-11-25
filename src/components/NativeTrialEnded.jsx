import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { Lock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { base44 } from "@/api/base44Client";
import { getAccessStatus, hasAccess, resetAccessCache } from "@/lib/accessCheck";
import { restoreStorePurchases, storePurchaseAvailable } from "@/lib/iap";
import StorePlans from "@/components/store/StorePlans";
import { useTranslation } from "@/lib/i18n/LanguageContext";

/**
 * Shown inside the native iOS / Android build once a member's trial has ended.
 * Subscriptions may only be sold through Apple's own in-app purchase, so this
 * screen offers exactly the two allowed actions: buy a plan through the store
 * (its local prices, its own sheet), or pull down a membership this Apple
 * account already holds. The store is only consulted when the wrapper can run
 * a purchase; otherwise the restore action stands alone.
 *
 * `onRestored` receives the fresh access status once a membership is found or
 * bought; if it is omitted the page simply reloads into the unlocked app.
 */
export default function NativeTrialEnded({ onRestored, compact = false, firstWeek = false }) {
  const { t } = useTranslation();
  const [checking, setChecking] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const restore = async () => {
    setChecking(true);
    setNotFound(false);
    // A membership bought through the App Store belongs to the Apple account,
    // so the store's own transactions are replayed first; the server checks
    // each one with Apple before granting anything here.
    if (storePurchaseAvailable()) {
      await restoreStorePurchases().catch(() => ({ active: false }));
      resetAccessCache();
    }
    const status = await getAccessStatus({ force: true });
    if (hasAccess(status)) {
      if (onRestored) onRestored(status);
      else window.location.reload();
      return;
    }
    setChecking(false);
    setNotFound(true);
  };

  // Runs after a store purchase has been verified by the server: the access
  // status is re-read so the app unlocks without a reload.
  const refresh = async () => {
    resetAccessCache();
    const status = await getAccessStatus({ force: true });
    if (onRestored) onRestored(status);
    else window.location.reload();
  };

  const button = (
    <Button
      onClick={restore}
      disabled={checking}
      className="h-11 bg-red-600 hover:bg-red-500 text-white rounded-full px-6 shadow-lg shadow-red-900/30 active:scale-95"
    >
      <RefreshCw className={`w-4 h-4 mr-2 ${checking ? "animate-spin" : ""}`} />
      {checking ? t("nativeEnded.restoring") : t("nativeEnded.restore")}
    </Button>
  );

  const message = notFound ? (
    <p className="mt-3 text-xs text-amber-400">{t("nativeEnded.none")}</p>
  ) : null;

  if (compact) {
    return localize(
      <div className="text-center">
        {button}
        {message}
      </div>
    );
  }

  return localize(
    <div className="rounded-2xl p-8 bg-neutral-900 border border-neutral-800 shadow-xl shadow-black/20 text-center">
      <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center mx-auto mb-4">
        <Lock className="w-6 h-6 text-amber-400" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-white">
        {t(firstWeek ? "nativeEnded.startHeading" : "nativeEnded.heading")}
      </h2>
      <p className="mt-2 text-neutral-400 text-[15px] leading-relaxed max-w-md mx-auto">
        {t(firstWeek ? "nativeEnded.startBody" : "nativeEnded.body")}
      </p>
      {/* Inside the store build the ended trial is where a plan is bought: the
          store supplies its own prices, its own payment sheet and the restore
          action, so no restore button is duplicated beside it. The block sits
          on its own light surface because the store's controls are drawn for
          light backgrounds. */}
      {storePurchaseAvailable() ? (
        <div className="mt-6 rounded-2xl bg-white p-4 sm:p-5 text-left">
          <StorePlans onPurchased={refresh} />
        </div>
      ) : (
        <>
          <div className="mt-6">{button}</div>
          {message}
        </>
      )}
      <button
        onClick={() => base44.auth.logout()}
        className="mt-5 text-xs text-neutral-500 hover:text-amber-300 underline underline-offset-2"
      >
        {t("nativeEnded.signOut")}
      </button>
    </div>
  );
}