import { secrets } from "base44:runtime";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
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

export default async function(req) {
  try {
    // The app is public (no login), so there is no signed-in user to check.
    // Verify the caller is the app's own frontend: the SDK calls functions
    // same-origin, so a legitimate checkout always carries a matching
    // Origin/Referer. This blocks strangers hitting the public URL to trigger
    // Stripe API calls with the app's credentials.
    // The app frontend (builder preview iframe and the published site) runs
    // on a different base44.app subdomain than this function URL, so a strict
    // same-origin match would block legitimate checkout. Accept the app's
    // own origin plus any base44.app origin (preview + published), and rely on
    // the per-IP rate limiter below to cap strangers hitting the public URL.
    const appOrigin = new URL(req.url).origin;
    const isAllowedOrigin = (origin) => {
      if (!origin) return false;
      try {
        const host = new URL(origin).hostname;
        return host === new URL(req.url).hostname || host.endsWith(".base44.app");
      } catch {
        return false;
      }
    };
    const originHeader = req.headers.get("origin");
    let refererOrigin = null;
    const refererHeader = req.headers.get("referer");
    if (refererHeader) {
      try { refererOrigin = new URL(refererHeader).origin; } catch {}
    }
    if (!isAllowedOrigin(originHeader) && !isAllowedOrigin(refererOrigin)) {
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

    // The weekly plan offers a 7-day trial, one per signed-in user. The
    // trial is tracked on the admin-only Entitlement entity (trial_used) so a
    // user cannot reset it from the browser. No phone number is collected.
    let effectiveTrialDays = trialDays;
    if (trialDays > 0) {
      const base44 = createClientFromRequest(req);
      let user = null;
      try { user = await base44.auth.me(); } catch {}
      if (!user) {
        return Response.json({ error: "Sign in to start your free trial." }, { status: 401 });
      }
      const entRes = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
      const ent = entRes?.items?.[0];
      if (ent?.trial_used) {
        effectiveTrialDays = 0;
      } else {
        await base44.asServiceRole.entities.Entitlement.upsert(
          [{ user_id: user.id, trial_used: true }],
          { key: "user_id" }
        );
      }
    }

    const params = new URLSearchParams();
    params.append("mode", "subscription");
    params.append("line_items[0][price]", priceId);
    params.append("line_items[0][quantity]", "1");
    // Return URLs must point at the app frontend the user came from, not the
    // function's own host. The frontend origin is carried in the Origin/Referer
    // header; fall back to the function host only if neither is present.
    const frontendOrigin = originHeader || refererOrigin || appOrigin;
    params.append("success_url", `${frontendOrigin}/?success=true`);
    params.append("cancel_url", `${frontendOrigin}/`);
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