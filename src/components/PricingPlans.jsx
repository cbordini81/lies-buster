import React, { useState, useMemo, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, TrendingUp, Calendar } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { detectCurrency, getPrice, CURRENCY_LABELS, CURRENCIES, PAYPAL_PLAN_IDS } from "@/lib/pricing";
import { isNativeMobileApp } from "@/lib/nativeApp";
import { storePurchaseAvailable } from "@/lib/iap";
import { getAccessStatus } from "@/lib/accessCheck";
import PlansPaywall from "@/components/PlansPaywall";
import NativeTrialEnded from "@/components/NativeTrialEnded";
import TrialStatusNote from "@/components/TrialStatusNote";
import BillingGuide from "@/components/plans/BillingGuide";
import PlansOffers from "@/components/seo/PlansOffers";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import { useAuth } from "@/lib/AuthContext";


// The 7-day pass replaced the auto-renewing weekly plan: one payment, one week,
// then it simply ends. It is the plan for the 2am moment. The monthly and yearly
// memberships are for people who keep coming back, and they auto-renew.
const PLANS = [
{
  id: "pass",
  nameKey: "plans.name.pass",
  periodKey: "plans.perPass",
  descKey: "plans.desc.pass",
  icon: Calendar,
  featureKeys: ["plans.feature.unlimitedFeatures", "plans.feature.unlimited", "plans.feature.breakdown", "plans.feature.history", "plans.feature.tarot", "plans.feature.community", "plans.feature.passNoRenewal"],
  highlight: false,
  buyKey: "plans.buyPass",
  paypal: false
},
{
  id: "monthly",
  nameKey: "plans.name.monthly",
  periodKey: "plans.perMonth",
  badgeKey: "plans.badge.popular",
  descKey: "plans.desc.monthly",
  icon: TrendingUp,
  featureKeys: ["plans.feature.unlimitedFeatures", "plans.feature.unlimited", "plans.feature.breakdown", "plans.feature.history", "plans.feature.tarot", "plans.feature.community", "plans.feature.save50", "plans.feature.cancel"],
  highlight: true,
  paypal: true
},
{
  id: "yearly",
  nameKey: "plans.name.yearly",
  periodKey: "plans.perYear",
  descKey: "plans.desc.yearly",
  icon: Sparkles,
  featureKeys: ["plans.feature.unlimitedFeatures", "plans.feature.unlimited", "plans.feature.breakdown", "plans.feature.history", "plans.feature.tarot", "plans.feature.community", "plans.feature.save58", "plans.feature.priority", "plans.feature.cancel"],
  highlight: false,
  paypal: true
}];


export default function PricingPlans({ headingAs: Heading = "h2" }) {
  const { t, lang } = useTranslation();
  const { isAuthenticated } = useAuth();
  const [loadingId, setLoadingId] = useState(null);
  const [override, setOverride] = useState(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const detected = useMemo(() => detectCurrency(), []);
  const currency = override || detected;
  const native = useMemo(() => isNativeMobileApp(), []);
  // The member's own access state, used only by the store build to decide
  // whether to offer the restore action.
  const [accessKind, setAccessKind] = useState(null);
  // The day this member's free week ends. A membership started now is not
  // charged until then, so the card has to say so instead of showing a price
  // that looks payable today.
  const [trialEnd, setTrialEnd] = useState(null);

  useEffect(() => {
    let active = true;
    getAccessStatus().then((status) => {
      if (!active) return;
      setAccessKind(status?.access || null);
      // Inside a week: the day it ends. Before one has started: the day a card
      // saved today would be charged, so the date is named before the tap.
      setTrialEnd(
        status?.access === "trial"
          ? status.trial_end_date || null
          : status?.access === "trial_required"
            ? status.first_charge_date || null
            : null
      );
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  // Inside the native build there is no checkout at all: the plans tab reports
  // the member's trial and what Premium includes, and nothing more.
  if (native) {
    return localize(
      <div>
        <TrialStatusNote />
        <PlansPaywall />
        {/* When the wrapper cannot run a store purchase, an ended trial offers
            the restore action and nothing else — never an outside checkout. */}
        {accessKind === "expired" && !storePurchaseAvailable() && <NativeTrialEnded compact />}
      </div>);
  }

  // Apple's sheet is the only way Premium may be sold inside the store build, so
  // no other gateway is ever allowed to open from it. The screen below already
  // renders the store paywall instead of these cards, but the answer is read
  // again at the moment of the tap: if the wrapper announced itself after this
  // screen mounted, the card is still on screen, and this is the last chance to
  // refuse. Reloading re-renders the app as the store paywall.
  const refuseOnNative = () => {
    if (!isNativeMobileApp()) return false;
    window.location.reload();
    return true;
  };

  const handlePayPalSubscribe = async (plan) => {
    if (refuseOnNative()) return;
    if (!isAuthenticated) { base44.auth.redirectToLogin(window.location.pathname); return; }
    const paypalPlanId = PAYPAL_PLAN_IDS[plan.id];
    if (!paypalPlanId) {
      alert(t("plans.paypalOnly"));
      return;
    }
    const isFramed = window.self !== window.top;
    const checkoutTab = isFramed ? window.open("", "_blank") : null;
    if (isFramed && !checkoutTab) {
      alert(t("plans.allowPopups"));
      return;
    }
    if (checkoutTab) checkoutTab.opener = null;

    setPromoError("");
    setLoadingId(`paypal-${plan.id}`);
    try {
      const response = await base44.functions.invoke("create-paypal-checkout", {
        plan: plan.id
      });
      if (!response.data?.url) throw new Error("Missing checkout link");
      // Entering the checkout flow, for Google Ads.
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "conversion", { send_to: "AW-18594958662/BsBzCKWBkr8dEMaa4qJF" });
      }
      if (checkoutTab) {
        checkoutTab.location.replace(response.data.url);
      } else {
        window.location.assign(response.data.url);
      }
    } catch (e) {
      checkoutTab?.close();
      const status = e?.status || e?.response?.status;
      if (status === 401) {
        base44.auth.redirectToLogin(window.location.pathname);
        return;
      }
      if (status === 409) {
        setPromoError(t("plans.alreadySubscribed"));
        return;
      }
      setPromoError(t("plans.paypalError"));
    } finally {
      setLoadingId(null);
    }
  };

  const runCheckout = async (plan) => {
    if (refuseOnNative()) return;
    const price = getPrice(plan.id, currency);
    if (!price?.priceId) {
      alert(t("plans.planUnavailable"));
      return;
    }
    const isFramed = window.self !== window.top;
    const checkoutTab = isFramed ? window.open("", "_blank") : null;
    if (isFramed && !checkoutTab) {
      alert(t("plans.allowPopups"));
      return;
    }
    if (checkoutTab) checkoutTab.opener = null;

    setPromoError("");
    setLoadingId(plan.id);
    try {
      const checkoutPayload = {
        plan: plan.id,
        currency,
        promotion_code: promoCode.trim() || undefined
      };
      const response = await base44.functions.invoke("create-checkout", checkoutPayload);
      if (response.data?.promo_invalid) setPromoError(t("plans.invalidPromo"));
      if (!response.data?.url) throw new Error("Missing checkout link");
      // Entering the checkout flow, for Google Ads.
      if (typeof window !== "undefined" && window.gtag) {
        window.gtag("event", "conversion", { send_to: "AW-18594958662/BsBzCKWBkr8dEMaa4qJF" });
      }
      if (checkoutTab) {
        checkoutTab.location.replace(response.data.url);
      } else {
        window.location.assign(response.data.url);
      }
    } catch (e) {
      checkoutTab?.close();
      const status = e?.status || e?.response?.status;
      if (status === 401) {
        base44.auth.redirectToLogin(window.location.pathname);
        return;
      }
      if (status === 409) {
        setPromoError(t("plans.alreadySubscribed"));
        return;
      }
      setPromoError(t("plans.checkoutError"));
    } finally {
      setLoadingId(null);
    }
  };

  const handleSubscribe = (plan) => {
    if (!isAuthenticated) { base44.auth.redirectToLogin(window.location.pathname); return; }
    runCheckout(plan);
  };

  return localize(
    <div>
      {/* The plans and their prices, declared for search engines and AI. */}
      <PlansOffers />
      <div className="mb-7 text-center">
        <Heading className="text-3xl font-semibold tracking-tight text-neutral-100">{t("plans.heading")}</Heading>
        <p className="mt-2 text-neutral-400 text-[15px]">{t("plans.subheading")}</p>
      </div>

      <TrialStatusNote />

      {/* The free week is started here, with a card, and nothing is taken
          today. Said plainly, above the prices, before anything is entered. */}
      {accessKind === "trial_required" &&
      <div className="mb-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3.5 text-center">
          <p className="text-sm font-semibold text-emerald-200">
            {lang === "it" ? "Oggi non paghi nulla" : lang === "es" ? "Hoy no pagas nada" : "You pay nothing today"}
          </p>
          <p className="mt-1 text-[13px] leading-relaxed text-emerald-100/80">
            {lang === "it"
              ? "Salviamo i tuoi dati di pagamento e parte la tua settimana gratis. Il primo addebito arriva solo alla fine dei 7 giorni."
              : lang === "es"
                ? "Guardamos tus datos de pago y empieza tu semana gratis. El primer cobro solo llega al terminar los 7 días."
                : "We save your payment details and your free week starts. The first charge only lands when the 7 days end."}
          </p>
        </div>
      }

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const price = getPrice(plan.id, currency);
          return localize(
            <Card
              key={plan.id}
              className={`p-6 rounded-2xl shadow-sm flex flex-col relative bg-neutral-900 ${plan.highlight ? "border-amber-500/40 ring-2 ring-amber-500/25" : "border-neutral-800"}`}>
              
              {plan.badgeKey &&
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-400 text-black text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                   {t(plan.badgeKey)}
                 </span>
               }
               <div className="flex items-center gap-2 mb-1">
                 <Icon className="w-5 h-5 text-neutral-400" />
                <h3 className="text-lg font-semibold text-neutral-100">{t(plan.nameKey)}</h3>
               </div>
              <p className="text-xs text-neutral-400 mb-4">{t(plan.descKey)}</p>
               <div className="flex items-baseline gap-1.5 mb-1">
                 <span className="text-3xl font-bold text-neutral-100">{price?.display || ""}</span>
                <span className="text-sm text-neutral-400">{t(plan.periodKey)}</span>
               </div>
              <div className="mb-4">
                {/* The membership plans carry the free week into a real charge:
                    nothing is taken now, and the first payment lands when the
                    week ends. */}
                {plan.id !== "pass" && trialEnd &&
                <p className="text-[11px] font-medium text-emerald-300 bg-emerald-500/10 rounded-lg px-2 py-1.5 leading-snug">
                    {t("plans.trialConverts", {
                    date: new Date(trialEnd).toLocaleDateString(lang === "it" ? "it-IT" : lang === "es" ? "es-ES" : "en-GB", { day: "numeric", month: "short" }),
                    price: price?.display || "",
                    period: t(plan.periodKey)
                  })}
                  </p>
                }
              </div>
              <ul className="space-y-2 mb-6 flex-1">
                {plan.featureKeys.map((f, i) =>
                <li key={i} className="flex items-start gap-2 text-sm text-neutral-300">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {t(f)}
                  </li>
                )}
              </ul>
              <Button
                onClick={() => handleSubscribe(plan)}
                disabled={loadingId === plan.id || loadingId === `paypal-${plan.id}`}
                variant={plan.highlight ? "default" : "outline"}
                className={`w-full rounded-full ${plan.highlight ? "bg-amber-400 hover:bg-amber-300 text-black border-amber-400" : "border-neutral-700 text-neutral-200 hover:bg-neutral-800 hover:text-white"}`}>
                
                {loadingId === plan.id ? "…" : t(plan.buyKey || "plans.subscribe")}
              </Button>
              {/* PayPal bills a repeating subscription, so the one-off pass is
                  not offered there — it would quietly renew a payment sold as
                  single. Only the memberships carry it, and they carry the free
                  week too: the server sends a member who still has one to the
                  plan that opens with seven $0 days, and everyone else to the
                  plan that bills today. It is hidden only while a week is
                  already running, so no one is billed for a week they hold. */}
              {currency === "usd" && plan.paypal && accessKind !== "trial" &&
              <Button
                onClick={() => handlePayPalSubscribe(plan)}
                disabled={loadingId === plan.id || loadingId === `paypal-${plan.id}`}
                variant="outline"
                className="w-full rounded-full mt-2 border-[#0070ba] text-[#0070ba] hover:bg-[#0070ba]/5">

                  {loadingId === `paypal-${plan.id}` ? "…" : t("plans.paypal")}
                </Button>
              }
            </Card>);

        })}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mt-6 px-2">
        <span className="text-xs text-slate-400">{t("plans.currency")}:</span>
        {CURRENCIES.map((c) =>
        <button
          key={c}
          onClick={() => setOverride(c)}
          className={`text-xs px-2.5 py-1 rounded-full border transition ${currency === c ? "bg-amber-400 text-black border-amber-400" : "text-neutral-400 border-neutral-700 hover:bg-neutral-800"}`}>
          
            {CURRENCY_LABELS[c]}
          </button>
        )}
      </div>

      <div className="flex items-center justify-center gap-2 mt-3">
        <input
          type="text"
          value={promoCode}
          onChange={(e) => {setPromoCode(e.target.value.toUpperCase());setPromoError("");}}
          placeholder={t("plans.promo")}
          className="text-sm px-3 py-1.5 rounded-full border border-neutral-700 bg-neutral-900 text-neutral-200 placeholder:text-neutral-500 text-center w-32 focus:outline-none focus:border-neutral-500" />
        
      </div>
      {promoCode && !promoError &&
      <p className="text-center text-xs text-emerald-600 mt-1.5">{t("plans.codeApplied", { code: promoCode })}</p>
      }
      {promoError &&
      <p className="text-center text-xs text-rose-500 mt-1.5">{promoError}</p>
      }
      <p className="text-center text-xs text-slate-400 mt-3">{t("plans.allPrices", { currency: CURRENCY_LABELS[currency] })}</p>
      <p className="text-center text-[11px] text-slate-400/80 mt-4 max-w-2xl mx-auto leading-relaxed">
        {t("plans.autoRenew")}
      </p>

      <BillingGuide />

    </div>);

}