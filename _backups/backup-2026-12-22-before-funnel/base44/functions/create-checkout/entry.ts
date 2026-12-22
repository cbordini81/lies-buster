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
  // One-time price: seven days of access, paid once.
  pass: {
    aud: "price_1UcHwQDLjAzi7rf7Mk7l5PaC",
    usd: "price_1UcHwQDLjAzi7rf7Tusu936j",
    eur: "price_1UcHwQDLjAzi7rf7tqehT9Ed",
    gbp: "price_1UcHwQDLjAzi7rf7WQHe07g9"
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
// The pass is one payment for seven days; the memberships recur.
const ONE_TIME_PLANS = new Set(["pass"]);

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
    // Every dated purchase counts, so a pass that has run out never blocks a
    // new purchase and a live one always does.
    const accessEnd = Math.max(
      accessEnt?.apple_expires_date ? new Date(accessEnt.apple_expires_date).getTime() : 0,
      accessEnt?.google_expires_date ? new Date(accessEnt.google_expires_date).getTime() : 0,
      accessEnt?.pass_expires_date ? new Date(accessEnt.pass_expires_date).getTime() : 0
    );
    if (accessEnt?.premium_unlocked && (!accessEnd || accessEnd > Date.now())) {
      console.log("Stripe checkout refused: member already has an active subscription");
      return Response.json({ error: "Already subscribed", error_code: "already_subscribed" }, { status: 409 });
    }
    // A free week that is already running is a live subscription on either
    // provider: the agreement is signed and it will be charged when the week
    // ends. Selling a second one would bill twice on the same day — a member
    // inside a PayPal week starting a card subscription is exactly that case.
    if (
      (accessEnt?.stripe_subscription_id || accessEnt?.paypal_subscription_id) &&
      accessEnt?.trial_end_date &&
      new Date(accessEnt.trial_end_date).getTime() > Date.now()
    ) {
      console.log("Stripe checkout refused: the free week is already running");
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
    const oneTime = ONE_TIME_PLANS.has(planSlug);

    // The free week has to end in a charge, not a wall. A recurring membership
    // is therefore started as a Stripe trial: the card is collected at checkout,
    // nothing is billed for those days, and the first charge happens on its own
    // the moment they run out. Days are granted only for a week this member has
    // not already had, so nobody collects two free weeks.
    let trialDays = 0;
    if (!oneTime) {
      const trialEnd = accessEnt?.trial_end_date ? new Date(accessEnt.trial_end_date).getTime() : 0;
      if (trialEnd > Date.now()) {
        // Already inside their free week: carry exactly the days that remain, so
        // the week still ends on its original date and the charge lands then.
        trialDays = Math.min(7, Math.max(1, Math.ceil((trialEnd - Date.now()) / 86400000)));
      } else {
        // The free week belongs to the address, not to the account record: the
        // ledger outlives a deleted account, so deleting it and signing up
        // again cannot earn a second free week. An unreadable ledger counts as
        // already spent — the same rule get-access applies.
        const ledger = await findLedger(base44, user.email);
        const trialSpentBefore = !!ledger?.trial_used || !!ledger?.ledgerUnavailable;
        if (!accessEnt?.trial_start_date && !accessEnt?.trial_used && !trialSpentBefore) {
          trialDays = 7;
        }
      }
    }

    // Recorded on every checkout so the Logs page shows why a free week was or
    // was not attached to a session.
    console.log(`Checkout: user ${user.id} plan=${planSlug} trialDays=${trialDays}`);

    const key = secrets.get("STRIPE_SECRET_KEY");
    // The app id is what ties a Stripe session back to Base44's transaction
    // tracking, so read it from either place the platform exposes it.
    const appId = secrets.get("BASE44_APP_ID") || Deno.env.get("BASE44_APP_ID") || "";

    const params = new URLSearchParams();
    // A pass is a single payment. Everything else is a recurring membership, so
    // only a membership carries subscription details at all.
    params.append("mode", oneTime ? "payment" : "subscription");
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
    // The buyer lands on the thank-you page, with the plan named on it. The
    // success flag stays on the URL so anything older still recognises the
    // return from a checkout.
    params.append(
      "success_url",
      `${appUrl}/thank-you?success=true&plan=${encodeURIComponent(planSlug)}`
    );
    params.append("cancel_url", `${appUrl}/`);
    params.append("metadata[base44_app_id]", appId || "");
    if (!oneTime) params.append("subscription_data[metadata][base44_app_id]", appId || "");
    // Nothing is taken today; Stripe takes the first payment automatically when
    // the trial days end, using the card saved at checkout.
    if (trialDays > 0) params.append("subscription_data[trial_period_days]", String(trialDays));
    // The card is always collected, even for a free week: it is saved at
    // checkout, nothing is taken that day, and Stripe charges it by itself when
    // the trial days end. Without this a trial could be granted with no card.
    if (!oneTime) params.append("payment_method_collection", "always");
    // The paying app user's id, taken from the authenticated session (never from
    // the client body). The webhook resolves the member from this id, so a
    // completed payment always unlocks the right account — email matching alone
    // silently failed, because the User entity cannot be filtered by email.
    params.append("metadata[base44_user_id]", user.id);
    // The plan is written on the session too, so the webhook can tell a pass
    // from a membership without re-reading the price.
    params.append("metadata[plan]", planSlug);
    if (!oneTime) params.append("subscription_data[metadata][base44_user_id]", user.id);
    if (email) params.append("customer_email", email);
    // Explicitly disable phone-number collection on the Stripe Checkout page,
    // overriding any account-level Dashboard default that would prompt for it.
    params.append("phone_number_collection[enabled]", "false");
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