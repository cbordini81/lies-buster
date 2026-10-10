import React, { useState, useMemo } from "react";
import localize from "@/lib/i18n/localize";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, Sparkles, TrendingUp, Calendar } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { detectCurrency, getPrice, CURRENCY_LABELS, CURRENCIES, PAYPAL_PLAN_IDS } from "@/lib/pricing";
import { isNativeMobileApp } from "@/lib/nativeApp";
import PlansPaywall from "@/components/PlansPaywall";
import { useTranslation } from "@/lib/i18n/LanguageContext";
import PhoneVerify from "@/components/PhoneVerify";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

const PLANS = [
{
  id: "weekly",
  name: "Weekly",
  period: "/week",
  trial: "1 week free trial",
  description: "Most flexible",
  icon: Calendar,
  features: ["Unlimited next generation features usage", "Unlimited analyses", "Full 600+ parameters breakdown", "Save & compare history", "Unlimited interactive Tarot reading", "Full access to community board", "1 week free, then pay weekly", "Cancel anytime"],
  highlight: false
},
{
  id: "monthly",
  name: "Monthly",
  period: "/month",
  badge: "50% off",
  description: "Most popular — best balance",
  icon: TrendingUp,
  features: ["Unlimited next generation features usage", "Unlimited analyses", "Full 600+ parameters breakdown", "Save & compare history", "Unlimited interactive Tarot reading", "Full access to community board", "Save 50% vs weekly", "Cancel anytime"],
  highlight: true
},
{
  id: "yearly",
  name: "Yearly",
  period: "/year",
  description: "Best value — save 58%",
  icon: Sparkles,
  features: ["Unlimited next generation features usage", "Unlimited analyses", "Full 600+ parameters breakdown", "Save & compare history", "Unlimited interactive Tarot reading", "Full access to community board", "Save 58% vs weekly", "Priority support", "Cancel anytime"],
  highlight: false
}];


export default function PricingPlans() {
  const { t } = useTranslation();
  const [loadingId, setLoadingId] = useState(null);
  const [override, setOverride] = useState(null);
  const [promoCode, setPromoCode] = useState("");
  const [promoError, setPromoError] = useState("");
  const [verifiedPhone, setVerifiedPhone] = useState(null);
  const [trialPlan, setTrialPlan] = useState(null);
  const detected = useMemo(() => detectCurrency(), []);
  const currency = override || detected;
  const native = useMemo(() => isNativeMobileApp(), []);

  if (native) {
    return localize(
      <div>
        <div className="mb-7 text-center">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900">Choose your plan</h2>
          <p className="mt-2 text-slate-500 text-[15px]">Unlock unlimited deception and behaviour analysis. Cancel anytime.</p>
        </div>
        <PlansPaywall />
      </div>);

  }

  const handlePayPalSubscribe = async (plan) => {
    const paypalPlanId = PAYPAL_PLAN_IDS[plan.id];
    if (!paypalPlanId) {
      alert("PayPal is only available for USD payments.");
      return;
    }
    const isFramed = window.self !== window.top;
    const checkoutTab = isFramed ? window.open("", "_blank") : null;
    if (isFramed && !checkoutTab) {
      alert("Allow popups to continue to checkout.");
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
      setPromoError("Unable to open PayPal checkout. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  const runCheckout = async (plan, phone) => {
    const price = getPrice(plan.id, currency);
    if (!price?.priceId) {
      alert("This plan is temporarily unavailable. Please try again.");
      return;
    }
    const isFramed = window.self !== window.top;
    const checkoutTab = isFramed ? window.open("", "_blank") : null;
    if (isFramed && !checkoutTab) {
      alert("Allow popups to continue to checkout.");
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
      if (plan.id === "weekly") checkoutPayload.phone = phone;
      const response = await base44.functions.invoke("create-checkout", checkoutPayload);
      if (response.data?.promo_invalid) setPromoError("Invalid promo code");
      if (!response.data?.url) throw new Error("Missing checkout link");
      if (checkoutTab) {
        checkoutTab.location.replace(response.data.url);
      } else {
        window.location.assign(response.data.url);
      }
    } catch (e) {
      checkoutTab?.close();
      setPromoError("Unable to open checkout. Please try again.");
    } finally {
      setLoadingId(null);
    }
  };

  const handleSubscribe = (plan) => {
    // The weekly plan offers a 7-day trial gated by a verified phone number.
    // All other plans go straight to checkout.
    if (plan.id === "weekly" && !verifiedPhone) {
      setTrialPlan(plan);
      return;
    }
    runCheckout(plan, verifiedPhone);
  };

  const handlePhoneVerified = (phone) => {
    setVerifiedPhone(phone);
    const plan = trialPlan;
    setTrialPlan(null);
    if (plan) runCheckout(plan, phone);
  };

  return localize(
    <div>
      <div className="mb-7 text-center">
        <h2 className="text-3xl font-semibold tracking-tight text-slate-900">{t("plans.heading")}</h2>
        <p className="mt-2 text-slate-500 text-[15px]">{t("plans.subheading")}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const price = getPrice(plan.id, currency);
          return localize(
            <Card
              key={plan.id}
              className={`p-6 rounded-2xl shadow-sm flex flex-col relative ${plan.highlight ? "border-slate-900 ring-2 ring-slate-900" : "border-slate-200/80"}`}>
              
              {plan.badge &&
              <span className="absolute -top-3 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs font-semibold px-3 py-1 rounded-full whitespace-nowrap">
                  {plan.badge}
                </span>
              }
              <div className="flex items-center gap-2 mb-1">
                <Icon className="w-5 h-5 text-slate-700" />
                <h3 className="text-lg font-semibold text-slate-900">{plan.name}</h3>
              </div>
              <p className="text-xs text-slate-500 mb-4">{plan.description}</p>
              <div className="flex items-baseline gap-1.5 mb-1">
                {price?.originalDisplay && <span className="text-sm text-slate-400 line-through">{price.originalDisplay}</span>}
                <span className="text-3xl font-bold text-slate-900">{price?.display || ""}</span>
                <span className="text-sm text-slate-500">{plan.period}</span>
              </div>
              {plan.trial &&
              <p className="mb-4 text-xs text-emerald-600 font-medium">{plan.trial}</p>
              }
              {!plan.trial &&
              <div className="mb-4" />
              }
              <ul className="space-y-2 mb-6 flex-1">
                {plan.features.map((f, i) =>
                <li key={i} className="flex items-start gap-2 text-sm text-slate-600">
                    <Check className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" /> {f}
                  </li>
                )}
              </ul>
              <Button
                onClick={() => handleSubscribe(plan)}
                disabled={loadingId === plan.id || loadingId === `paypal-${plan.id}`}
                variant={plan.highlight ? "default" : "outline"}
                className={`w-full rounded-full ${plan.highlight ? "bg-slate-900 hover:bg-slate-800 text-white" : "border-slate-300 text-slate-900 hover:bg-slate-50"}`}>
                
                {loadingId === plan.id ? "…" : t("plans.subscribe")}
              </Button>
              {currency === "usd" &&
              <Button
                onClick={() => handlePayPalSubscribe(plan)}
                disabled={loadingId === plan.id || loadingId === `paypal-${plan.id}`}
                variant="outline"
                className="w-full rounded-full border-[#0070ba] text-[#0070ba] hover:bg-[#0070ba]/5">
                
                  {loadingId === `paypal-${plan.id}` ? "…" : "PayPal"}
                </Button>
              }
            </Card>);

        })}
      </div>

      <div className="flex items-center justify-center gap-2 mt-6">
        <span className="text-xs text-slate-400">{t("plans.currency")}:</span>
        {CURRENCIES.map((c) =>
        <button
          key={c}
          onClick={() => setOverride(c)}
          className={`text-xs px-2.5 py-1 rounded-full border transition ${currency === c ? "bg-slate-900 text-white border-slate-900" : "text-slate-500 border-slate-200 hover:bg-slate-50"}`}>
          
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
          className="text-sm px-3 py-1.5 rounded-full border border-slate-200 text-slate-700 text-center w-32 focus:outline-none focus:border-slate-400" />
        
      </div>
      {promoCode && !promoError &&
      <p className="text-center text-xs text-emerald-600 mt-1.5">Code "{promoCode}" will be applied at checkout →</p>
      }
      {promoError &&
      <p className="text-center text-xs text-rose-500 mt-1.5">{promoError}</p>
      }
      <p className="text-center text-xs text-slate-400 mt-3">All prices shown in {CURRENCY_LABELS[currency]}. Secure checkout powered by Stripe.</p>
      <p className="text-center text-[11px] text-slate-400/80 mt-4 max-w-2xl mx-auto leading-relaxed">
        Subscriptions auto-renew unless cancelled. Manage or cancel your subscription anytime from your account settings or via Stripe. Prices and availability are subject to change. Lies Buster is provided for informational purposes only and does not constitute legal, medical, or professional advice.
      </p>

      <Dialog open={!!trialPlan} onOpenChange={(open) => { if (!open) setTrialPlan(null); }}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Verify your phone for the free trial</DialogTitle>
            <DialogDescription>
              The 1-week free trial needs a quick phone check so it can only be used once per number.
            </DialogDescription>
          </DialogHeader>
          <PhoneVerify onVerified={handlePhoneVerified} />
        </DialogContent>
      </Dialog>
    </div>);

}