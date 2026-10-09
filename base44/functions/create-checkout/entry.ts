import { secrets } from "base44:runtime";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";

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

// Returns true if a Stripe customer with this email has already started a
// free trial on any weekly price. Used to stop the same person redeeming the
// 7-day trial more than once (the app is public, so there is no app user to
// gate on — email is the only stable key available before checkout).
async function customerAlreadyTrialed(email, key, weeklyPriceIds) {
  const stripeHeaders = { "Authorization": `Bearer ${key}`, "Stripe-Version": "2025-10-29.clover" };
  let custUrl = `https://api.stripe.com/v1/customers?email=${encodeURIComponent(email)}&limit=100`;
  while (custUrl) {
    const custRes = await fetch(custUrl, { headers: stripeHeaders, signal: AbortSignal.timeout(10000) });
    const custData = await custRes.json();
    if (!custRes.ok) {
      console.error("Trial eligibility customer lookup error:", custData);
      return false; // never block checkout on a lookup failure
    }
    for (const cust of custData.data) {
      let subUrl = `https://api.stripe.com/v1/subscriptions?customer=${cust.id}&status=all&limit=100`;
      while (subUrl) {
        const subRes = await fetch(subUrl, { headers: stripeHeaders, signal: AbortSignal.timeout(10000) });
        const subData = await subRes.json();
        if (!subRes.ok) break;
        for (const sub of subData.data) {
          if (sub.trial_end && sub.trial_end > 0) {
            const usedWeekly = (sub.items?.data || []).some((it) => weeklyPriceIds.includes(it.price?.id));
            if (usedWeekly) return true;
          }
        }
        subUrl = subData.has_more
          ? `https://api.stripe.com/v1/subscriptions?customer=${cust.id}&status=all&limit=100&starting_after=${subData.data[subData.data.length - 1].id}`
          : null;
      }
    }
    custUrl = custData.has_more
      ? `https://api.stripe.com/v1/customers?email=${encodeURIComponent(email)}&limit=100&starting_after=${custData.data[custData.data.length - 1].id}`
      : null;
  }
  return false;
}

export default async function(req) {
  try {
    // The app is public (no login), so there is no signed-in user to check.
    // Verify the caller is the app's own frontend: the SDK calls functions
    // same-origin, so a legitimate checkout always carries a matching
    // Origin/Referer. This blocks strangers hitting the public URL to trigger
    // Stripe API calls with the app's credentials.
    const appOrigin = new URL(req.url).origin;
    const originHeader = req.headers.get("origin");
    let refererOrigin = null;
    const refererHeader = req.headers.get("referer");
    if (refererHeader) {
      try { refererOrigin = new URL(refererHeader).origin; } catch {}
    }
    if (originHeader !== appOrigin && refererOrigin !== appOrigin) {
      return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    if (!checkoutLimiter(getClientIP(req))) {
      return Response.json({ error: "Too many checkout attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json();
    const { plan, currency, email, promotion_code } = body;

    const planSlug = String(plan || "").toLowerCase();
    const cur = String(currency || "usd").toLowerCase();
    const priceId = STRIPE_PRICE_MAP[planSlug]?.[VALID_CURRENCIES.includes(cur) ? cur : "usd"];
    if (!priceId) {
      return Response.json({ error: "Invalid plan" }, { status: 400 });
    }
    const trialDays = TRIAL_DAYS[planSlug] || 0;

    const key = secrets.get("STRIPE_SECRET_KEY");
    const appId = secrets.get("BASE44_APP_ID");

    // For the trial plan, check Stripe for a prior trial on this email and
    // strip the free week if they already used one.
    let effectiveTrialDays = trialDays;
    if (trialDays > 0 && email) {
      const weeklyPriceIds = Object.values(STRIPE_PRICE_MAP.weekly);
      if (await customerAlreadyTrialed(email, key, weeklyPriceIds)) {
        effectiveTrialDays = 0;
      }
    }

    const params = new URLSearchParams();
    params.append("mode", "subscription");
    params.append("line_items[0][price]", priceId);
    params.append("line_items[0][quantity]", "1");
    params.append("success_url", `${appOrigin}/?success=true`);
    params.append("cancel_url", `${appOrigin}/`);
    params.append("metadata[base44_app_id]", appId || "");
    params.append("subscription_data[metadata][base44_app_id]", appId || "");
    if (email) params.append("customer_email", email);
    if (effectiveTrialDays > 0) {
      params.append("subscription_data[trial_period_days]", String(effectiveTrialDays));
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