import { secrets } from "base44:runtime";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";
import { findLedger } from "../../shared/trialLedger.ts";

// Bound checkout-session creation per IP per hour so a public caller cannot
// spam Stripe API calls with the app's credentials.
const checkoutLimiter = createRateLimiter(10);

// Server-side source of truth for plan → Stripe Price ID. Mirrors src/lib/pricing.js
// so the client can never substitute an arbitrary price ID or trial length.
const STRIPE_PRICE_MAP = {
  weekly: {
    aud: "price_1ULk8ADLjAzi7rf7sQXrbzPJ",
    usd: "price_1ULk8BDLjAzi7rf7KU9xgXkr",
    eur: "price_1ULk8BDLjAzi7rf7TXBbzfnI",
    gbp: "price_1ULk8BDLjAzi7rf7LhSEqEW7"
  },
  monthly: {
    aud: "price_1ULk8BDLjAzi7rf7Y2YZTPaK",
    usd: "price_1ULk8CDLjAzi7rf7A1mGci44",
    eur: "price_1ULk8CDLjAzi7rf7tLkNPpYu",
    gbp: "price_1ULk8CDLjAzi7rf7KTBVNQC0"
  },
  yearly: {
    aud: "price_1ULk8CDLjAzi7rf7bbTDiVDj",
    usd: "price_1ULk8DDLjAzi7rf721BS2IOy",
    eur: "price_1ULk8DDLjAzi7rf731HlPM4d",
    gbp: "price_1ULk8DDLjAzi7rf7lvJvSdH7"
  }
};

const VALID_CURRENCIES = ["aud", "usd", "eur", "gbp"];
// Only the weekly plan offers a free trial, and only for 7 days.
const TRIAL_DAYS = { weekly: 7 };

export default async function(req) {
  try {
    // Require a signed-in app user before creating a Stripe checkout session.
    // The function URL is public, so without this check any stranger could
    // trigger paid Stripe API calls with the app's secret key. Auth also
    // guarantees the checkout email matches a real account, so the webhook
    // can reliably grant premium to the right user.
    const base44 = createClientFromRequest(req);
    let user = null;
    try { user = await base44.auth.me(); } catch {}
    if (!user) {
      return Response.json({ error: "Sign in to subscribe." }, { status: 401 });
    }
    if (!checkoutLimiter(getClientIP(req))) {
      return Response.json({ error: "Too many checkout attempts. Please try again later." }, { status: 429 });
    }

    // A member who is already paying must never be sold a second subscription:
    // Stripe would bill both, and the app would only ever see one of them. Only
    // a live membership blocks — a lapsed App Store one is free to buy again.
    const accessRes = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
    const accessEnt = accessRes?.items?.[0];
    const appleExpiry = accessEnt?.apple_expires_date ? new Date(accessEnt.apple_expires_date).getTime() : 0;
    if (accessEnt?.premium_unlocked && (!appleExpiry || appleExpiry > Date.now())) {
      console.log("Stripe checkout refused: member already has an active subscription");
      return Response.json({ error: "Already subscribed", error_code: "already_subscribed" }, { status: 409 });
    }

    const body = await req.json();
    const { plan, currency, promotion_code } = body;
    // Use the authenticated user's email so the webhook can match the
    // checkout back to this account — never trust a client-supplied email.
    const email = user.email;

    const planSlug = String(plan || "").toLowerCase();
    const cur = String(currency || "usd").toLowerCase();
    const priceId = STRIPE_PRICE_MAP[planSlug]?.[VALID_CURRENCIES.includes(cur) ? cur : "usd"];
    if (!priceId) {
      return Response.json({ error: "Invalid plan" }, { status: 400 });
    }
    const trialDays = TRIAL_DAYS[planSlug] || 0;

    const key = secrets.get("STRIPE_SECRET_KEY");
    // The app id is what ties a Stripe session back to Base44's transaction
    // tracking, so read it from either place the platform exposes it.
    const appId = secrets.get("BASE44_APP_ID") || Deno.env.get("BASE44_APP_ID") || "";

    // The weekly plan opens with a free first week (7 days), one per signed-in
    // user. Eligibility lives on the admin-only Entitlement entity as
    // plan_trial_used, deliberately separate from trial_used (the app's own
    // first-use 7-day trial): using one must never consume the other, and the
    // browser cannot write either flag. No phone number is collected.
    // Eligibility is read here, but the free week is only recorded as spent by
    // the webhook, once Stripe confirms the subscription actually started. An
    // abandoned checkout must never cost a member the week they were promised.
    let effectiveTrialDays = trialDays;
    if (trialDays > 0) {
      const entRes = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
      const ent = entRes?.items?.[0];
      // The address ledger covers a member who deleted their account and signed
      // up again: their Entitlement is gone, but the free week stays spent.
      if (ent?.plan_trial_used) effectiveTrialDays = 0;
      else {
        const ledger = await findLedger(base44, user.email);
        if (ledger?.plan_trial_used || ledger?.ledgerUnavailable) effectiveTrialDays = 0;
      }
    }

    const params = new URLSearchParams();
    params.append("mode", "subscription");
    // Restrict to card-only. Klarna collects a phone number in its own hosted
    // flow, which the phone_number_collection=false setting does not suppress.
    // Link asks the customer for a phone number while enrolling, and it rides
    // along with card even on a card-only session — so it is switched off here
    // for the session, and also in the account's payment method configuration.
    params.append("payment_method_types[]", "card");
    params.append("wallet_options[link][display]", "never");
    params.append("line_items[0][price]", priceId);
    params.append("line_items[0][quantity]", "1");
    // Return URLs must point at the app frontend, derived from the server-set
    // X-Base44-App-Url header — never from req.url, Host, or request Origin.
    const appUrl = req.headers.get("X-Base44-App-Url");
    if (!appUrl) {
      return Response.json({ error: "Missing app URL header" }, { status: 500 });
    }
    params.append("success_url", `${appUrl}/?success=true`);
    params.append("cancel_url", `${appUrl}/`);
    params.append("metadata[base44_app_id]", appId || "");
    params.append("subscription_data[metadata][base44_app_id]", appId || "");
    // The paying app user's id, taken from the authenticated session (never from
    // the client body). The webhook resolves the member from this id, so a
    // completed payment always unlocks the right account — email matching alone
    // silently failed, because the User entity cannot be filtered by email.
    params.append("metadata[base44_user_id]", user.id);
    params.append("subscription_data[metadata][base44_user_id]", user.id);
    if (email) params.append("customer_email", email);
    // Explicitly disable phone-number collection on the Stripe Checkout page,
    // overriding any account-level Dashboard default that would prompt for it.
    params.append("phone_number_collection[enabled]", "false");
    if (effectiveTrialDays > 0) {
      params.append("subscription_data[trial_period_days]", String(effectiveTrialDays));
      // Marks the session that granted the free week, so the webhook knows to
      // record it as spent once the payment is confirmed.
      params.append("metadata[plan_trial_applied]", "1");
    }

    let promoInvalid = false;
    let promotionId = null;
    if (promotion_code) {
      const promoRes = await fetch(`https://api.stripe.com/v1/promotion_codes?code=${encodeURIComponent(promotion_code.trim())}&active=true&limit=1`, {
        headers: { "Authorization": `Bearer ${key}`, "Stripe-Version": "2025-10-29.clover" }
      });
      const promoData = await promoRes.json();
      if (!promoRes.ok) {
        console.error("Promo lookup error:", promoData);
        return Response.json({ error: "Could not start checkout" }, { status: 502 });
      }
      promotionId = promoData.data?.[0]?.id || null;
      promoInvalid = !promotionId;
    }
    if (promotionId) {
      params.append("discounts[0][promotion_code]", promotionId);
    } else {
      params.append("allow_promotion_codes", "true");
    }

    const createSession = () => fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${key}`,
        "Stripe-Version": "2025-10-29.clover",
        "Content-Type": "application/x-www-form-urlencoded",
        "Idempotency-Key": crypto.randomUUID()
      },
      body: params
    });
    let res = await createSession();
    let session = await res.json();

    // A real code can still be expired or ineligible for this purchase.
    if (!res.ok && promotionId && (
      session.error?.param?.startsWith("discounts") ||
      session.error?.code?.startsWith("promotion_code") ||
      session.error?.code === "coupon_expired"
    )) {
      console.error("Promo rejected by Stripe:", session.error);
      promoInvalid = true;
      params.delete("discounts[0][promotion_code]");
      params.set("allow_promotion_codes", "true");
      res = await createSession();
      session = await res.json();
    }
    if (!res.ok) {
      console.error("Stripe checkout error:", session);
      return Response.json({ error: session.error?.message || "Checkout failed" }, { status: 500 });
    }

    return Response.json({ url: session.url, promo_invalid: promoInvalid });
  } catch (error) {
    console.error("Checkout error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}