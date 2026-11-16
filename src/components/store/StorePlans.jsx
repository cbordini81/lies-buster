import React, { useEffect, useState } from "react";
import localize from "@/lib/i18n/localize";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import {
  introOfferEligible,
  loadStorePrices,
  purchasePlan,
  restoreStorePurchases,
  storePlatform,
} from "@/lib/iap";
import { clearPromoPlan, onPromoIntent, readPromoPlan } from "@/lib/promoPurchase";

const PLANS = [
  { id: "weekly", nameKey: "plans.name.weekly", periodKey: "plans.perWeek" },
  { id: "monthly", nameKey: "plans.name.monthly", periodKey: "plans.perMonth" },
  { id: "yearly", nameKey: "plans.name.yearly", periodKey: "plans.perYear" },
];

/**
 * The App Store purchase block: the store's own local prices, one button per
 * plan, Restore Purchases, and the renewal line with the legal links Apple
 * expects on a subscription screen. A purchase only opens the membership once
 * the server has checked it with Apple.
 */
export default function StorePlans({ onPurchased }) {
  const { t } = useTranslation();
  const { isAuthenticated, user } = useAuth();
  // Only for the wording: Apple and Google name themselves differently, and a
  // Play build must never send the member to their App Store settings.
  const android = storePlatform() === "android";
  const [prices, setPrices] = useState({});
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState("");
  const [failed, setFailed] = useState(false);
  // The store's own answer on whether the free first week is available: Apple
  // answers per Apple ID, Play answers per plan.
  const [freeWeekEligible, setFreeWeekEligible] = useState(null);
  // The store cannot say per account whether a first-time offer is still open on
  // Play, so the member's own record answers it: anyone who has bought through a
  // store before has already had its free week.
  const [storeTrialSpent, setStoreTrialSpent] = useState(false);

  useEffect(() => {
    loadStorePrices().then(setPrices).catch(() => {});
    introOfferEligible("weekly").then(setFreeWeekEligible).catch(() => {});
  }, []);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;
    base44.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 })
      .then((page) => {
        const record = page?.items?.[0];
        setStoreTrialSpent(!!(record?.google_purchase_token || record?.apple_original_transaction_id));
      })
      .catch(() => {});
  }, [isAuthenticated, user?.id]);

  // Never promise a free week the store would not give: only an explicit yes
  // from the store, with no earlier store purchase behind it, shows it.
  const showTrial = freeWeekEligible === true && !storeTrialSpent;

  const finish = () => (onPurchased ? onPurchased() : window.location.reload());

  // A store purchase is checked against a signed-in member, so a guest is sent
  // to sign in first: paying before an account exists takes the money and
  // leaves nothing to attach the membership to.
  const needsAccount = () => {
    if (isAuthenticated) return false;
    base44.auth.redirectToLogin(window.location.pathname);
    return true;
  };

  const buy = async (plan) => {
    if (needsAccount()) return;
    setBusy(plan);
    setFailed(false);
    setMessage("");
    try {
      const outcome = await purchasePlan(plan);
      // Closing the store's own sheet changes nothing, so nothing is said.
      if (outcome?.cancelled) {
        setBusy(null);
        return;
      }
      // A payment the store has not confirmed yet leaves the member to wait,
      // not to pay a second time.
      if (outcome?.pending) {
        setMessage(t("store.pending"));
        setBusy(null);
        return;
      }
      setMessage(t("store.verified"));
      setTimeout(finish, 1200);
    } catch (e) {
      setFailed(true);
      setMessage(t("store.failed"));
    }
    setBusy(null);
  };

  // A subscription tapped on the App Store's product page names its plan before
  // this screen opens, so it is bought straight away: the member already chose
  // it there. A tap that arrives while this screen is open does the same.
  useEffect(() => {
    const start = (plan) => {
      // The intent stays stored while a guest signs in, so the purchase they
      // tapped in the App Store resumes on the way back.
      if (needsAccount()) return;
      clearPromoPlan();
      buy(plan);
    };
    const pending = readPromoPlan();
    if (pending) start(pending);
    return onPromoIntent(start);
  }, []);

  const restore = async () => {
    if (needsAccount()) return;
    setBusy("restore");
    setFailed(false);
    setMessage("");
    try {
      const { active } = await restoreStorePurchases();
      if (active) {
        setMessage(t("store.verified"));
        setTimeout(finish, 1200);
      } else {
        setFailed(true);
        setMessage(t(android ? "store.none.google" : "store.none"));
      }
    } catch (e) {
      setFailed(true);
      setMessage(t("store.failed"));
    }
    setBusy(null);
  };

  return localize(
    <div className="mt-6">
      <div className="space-y-2">
        {PLANS.map((plan) => (
          <button
            key={plan.id}
            onClick={() => buy(plan.id)}
            disabled={!!busy}
            className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200 px-4 py-2.5 text-left transition hover:border-slate-400 disabled:opacity-60"
          >
            <span>
              <span className="block text-sm font-semibold text-slate-900">
                {t(plan.nameKey)}
              </span>
              <span className="block text-xs text-slate-500">
                {prices[plan.id] ? prices[plan.id] + t(plan.periodKey) : t(plan.periodKey)}
              </span>
              {plan.id === "weekly" && showTrial && (
                <>
                  <span className="block text-xs font-medium text-emerald-600">
                    {t("plans.trial.weekly")}
                  </span>
                  {prices.weekly && (
                    <span className="block text-[11px] text-slate-500">
                      {t("plans.trial.billingStart", { price: prices.weekly })}
                    </span>
                  )}
                </>
              )}
            </span>
            <span className="shrink-0 text-sm font-medium text-slate-900">
              {busy === plan.id
                ? t("store.working")
                : t("store.subscribe")}
            </span>
          </button>
        ))}
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={restore}
        disabled={!!busy}
        className="mt-3 text-slate-600"
      >
        {busy === "restore" ? t("store.restoring") : t("store.restore")}
      </Button>

      {message && (
        <p className={"mt-2 text-xs " + (failed ? "text-rose-500" : "text-emerald-600")}>{message}</p>
      )}

      <p className="mt-4 text-[11px] text-slate-500 leading-relaxed">
        {t(android ? "store.renewal.google" : "store.renewal")}
      </p>
      <p className="mt-2 text-[11px] text-slate-500">
        <Link to="/terms" className="underline underline-offset-2">{t("store.terms")}</Link>
        {" · "}
        <Link to="/privacy" className="underline underline-offset-2">{t("store.privacy")}</Link>
      </p>
    </div>
  );
}