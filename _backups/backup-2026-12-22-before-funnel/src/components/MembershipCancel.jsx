import React, { useEffect, useState } from "react";
import localize from "@/lib/i18n/localize";
import { base44 } from "@/api/base44Client";
import { resetAccessCache } from "@/lib/accessCheck";
import { resetPremiumCache } from "@/lib/premiumCheck";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { storePlatform } from "@/lib/iap";
import { Loader2 } from "lucide-react";
import { useTranslation } from "@/lib/i18n/LanguageContext";

// In-app cancellation for a member who already has a subscription: the app
// asks its own backend to stop the billing, so nobody is sent to an outside
// site. Shown only when there is something to cancel.
export default function MembershipCancel() {
  const { t } = useTranslation();
  const [hasMembership, setHasMembership] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [canceled, setCanceled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // The store build's membership is Apple's to read, so the providers below
    // are never asked about it.
    if (isNativeMobileApp()) {
      setLoaded(true);
      return;
    }
    let alive = true;
    base44.functions
      .invoke("cancel-subscription", {})
      .then((res) => {
        if (!alive) return;
        const data = res?.data || {};
        // Offer cancellation only when a provider is actually billing. A member
        // on a 7-day pass has nothing to cancel — it ends by itself — and a
        // cancel button there would cut the days they paid for short.
        setHasMembership(Boolean(data.has_subscription));
        setLoaded(true);
      })
      .catch(() => alive && setLoaded(true));
    return () => {
      alive = false;
    };
  }, []);

  const cancelMembership = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await base44.functions.invoke("cancel-subscription", { confirm: true });
      if (res?.data?.canceled) {
        // Membership really ended on the server — make the app re-check access
        // instead of trusting the status it cached at sign-in.
        resetAccessCache();
        resetPremiumCache();
        setCanceled(true);
        setConfirming(false);
        setHasMembership(false);
      } else {
        setError(t("subDialog.cancelError"));
      }
    } catch (e) {
      setError(t("subDialog.cancelError"));
    }
    setBusy(false);
  };

  // An App Store membership is billed by Apple and only Apple can stop it: this
  // app can neither read nor cancel it. Offering a cancel button here would take
  // away access while Apple carried on charging, so the member is sent to the
  // App Store's own subscription settings instead.
  if (isNativeMobileApp()) {
    return localize(
      <div className="mx-auto mt-8 max-w-md rounded-2xl border border-neutral-800 bg-neutral-900/60 px-5 py-4 text-center">
        <p className="text-xs leading-relaxed text-neutral-400">
          {t(storePlatform() === "android" ? "subDialog.googleManage" : "subDialog.appleManage")}
        </p>
        <a
          href={
            storePlatform() === "android"
              ? "https://play.google.com/store/account/subscriptions"
              : "https://apps.apple.com/account/subscriptions"
          }
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-block rounded-full border border-neutral-700 px-4 py-2 text-xs font-medium text-neutral-300 transition hover:bg-neutral-800"
        >
          {t(storePlatform() === "android" ? "subDialog.googleOpen" : "subDialog.appleOpen")}
        </a>
      </div>
    );
  }

  if (!loaded || (!hasMembership && !canceled)) return null;

  return localize(
    <div className="mx-auto mt-8 max-w-md rounded-2xl border border-neutral-800 bg-neutral-900/60 px-5 py-4 text-center">
      {canceled ? (
        <p className="text-xs leading-relaxed text-emerald-400">{t("subDialog.cancelDone")}</p>
      ) : confirming ? (
        <>
          <p className="text-xs leading-relaxed text-neutral-400">{t("subDialog.cancelConfirmBody")}</p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={cancelMembership}
              disabled={busy}
              className="inline-flex items-center gap-1.5 rounded-full bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-rose-500 disabled:opacity-60"
            >
              {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {busy ? t("subDialog.cancelling") : t("subDialog.cancelConfirm")}
            </button>
            <button
              onClick={() => setConfirming(false)}
              disabled={busy}
              className="rounded-full border border-neutral-700 px-4 py-2 text-xs font-medium text-neutral-300 transition hover:bg-neutral-800 disabled:opacity-60"
            >
              {t("subDialog.cancelKeep")}
            </button>
          </div>
        </>
      ) : (
        <button
          onClick={() => setConfirming(true)}
          className="text-xs font-medium text-rose-600 underline-offset-4 transition hover:underline"
        >
          {t("subDialog.cancelMembership")}
        </button>
      )}
      {error && <p className="mt-2 text-xs text-rose-500">{error}</p>}
    </div>
  );
}