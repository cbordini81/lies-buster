import { secrets } from "base44:runtime";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";
import { revokeAccess } from "../../shared/entitlement.ts";
import { requireUser } from "../../shared/auth.ts";

// Bound cancellation attempts per IP per hour.
const cancelLimiter = createRateLimiter(10);

const STRIPE_HEADERS = () => ({
  Authorization: `Bearer ${secrets.get("STRIPE_SECRET_KEY")}`,
  "Stripe-Version": "2025-10-29.clover",
});

// PayPal access token, same credentials the checkout function uses.
async function getPayPalToken() {
  const clientId = secrets.get("PAYPAL_CLIENT_ID");
  const clientSecret = secrets.get("PAYPAL_CLIENT_SECRET");
  const res = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(`${clientId}:${clientSecret}`),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!res.ok) {
    console.error("PayPal token request failed");
    return null;
  }
  const token = await res.json();
  return token.access_token;
}

// True only while PayPal reports the subscription as ACTIVE. A subscription id
// is written to the record as soon as the approval link is created (so the
// webhook can resolve the member), so CREATED / APPROVAL_PENDING — a checkout
// the buyer never approved — SUSPENDED, CANCELLED, EXPIRED, or a missing
// subscription must all count as "not billing": an abandoned PayPal checkout
// must never look like an active membership.
async function isPayPalSubscriptionLive(subscriptionId) {
  const token = await getPayPalToken();
  if (!token) return false;
  const res = await fetch(
    `https://api-m.paypal.com/v1/billing/subscriptions/${subscriptionId}`,
    { headers: { Authorization: "Bearer " + token } }
  );
  if (!res.ok) return false;
  const sub = await res.json().catch(() => null);
  return sub?.status === "ACTIVE";
}

// Checkout creates the Stripe customer with the account email, so the newest
// match is this user's billing customer.
async function findStripeCustomer(email) {
  const res = await fetch(
    `https://api.stripe.com/v1/customers?email=${encodeURIComponent(email)}&limit=1`,
    { headers: STRIPE_HEADERS() }
  );
  const data = await res.json();
  if (!res.ok) {
    console.error("Stripe customer lookup failed:", data.error?.message);
    return null;
  }
  return data.data?.[0]?.id || null;
}

async function findOpenStripeSubscriptions(customerId) {
  const res = await fetch(
    `https://api.stripe.com/v1/subscriptions?customer=${customerId}&status=all&limit=100`,
    { headers: STRIPE_HEADERS() }
  );
  const data = await res.json();
  if (!res.ok) {
    console.error("Stripe subscription lookup failed:", data.error?.message);
    return [];
  }
  return (data.data || [])
    .filter((s) => ["active", "trialing", "past_due", "unpaid"].includes(s.status))
    .map((s) => s.id);
}

// Cancels the member's subscription at whichever provider bills them, from
// inside the app. Called with `{}` it only reports the current state; called
// with `{ confirm: true }` it cancels and revokes premium access.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (!cancelLimiter(getClientIP(req))) {
      return Response.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const entRes = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
    const ent = entRes?.items?.[0];
    const premium = Boolean(ent?.premium_unlocked);

    // The PayPal subscription id on the record is only a pointer — it does not
    // mean the buyer ever approved that checkout. Both providers are therefore
    // always checked, and neither field alone decides who is billing.
    const paypalSubId = ent?.paypal_subscription_id || "";

    // Status check only — the membership window asks this when it opens. A
    // recorded PayPal subscription counts as a membership only while PayPal
    // reports it ACTIVE; an abandoned checkout must not look like one.
    if (!body.confirm) {
      // has_subscription answers the only question the app asks: is something
      // actually billing? A 7-day pass is a paid membership with nothing to
      // cancel, so it must not offer a cancel button that would end it early.
      if (paypalSubId && await isPayPalSubscriptionLive(paypalSubId)) {
        return Response.json({ active: premium, provider: "paypal", has_subscription: true });
      }
      const customerId = await findStripeCustomer(user.email);
      const openIds = customerId ? await findOpenStripeSubscriptions(customerId) : [];
      return Response.json({
        active: premium,
        provider: openIds.length ? "stripe" : "none",
        has_subscription: openIds.length > 0,
      });
    }

    if (!ent) return Response.json({ canceled: true, provider: "none" });

    let provider = "none";

    if (paypalSubId) {
      const token = await getPayPalToken();
      if (!token) return Response.json({ error: "PayPal authentication failed" }, { status: 502 });
      const res = await fetch(
        `https://api-m.paypal.com/v1/billing/subscriptions/${paypalSubId}/cancel`,
        {
          method: "POST",
          headers: {
            Authorization: "Bearer " + token,
            "Content-Type": "application/json",
            "PayPal-Request-Id": crypto.randomUUID(),
          },
          body: JSON.stringify({ reason: "Member cancelled from the app" }),
        }
      );
      // PayPal answers 204 on success; 422/404 mean it is already gone.
      if (!res.ok && res.status !== 422 && res.status !== 404) {
        const err = await res.json().catch(() => null);
        console.error("PayPal subscription cancel failed:", err?.message || res.status);
        return Response.json({ error: "PayPal cancellation failed" }, { status: 502 });
      }
      provider = "paypal";
    }

    // Stripe is always checked and cancelled as well: a member whose record
    // points at PayPal can still have a live Stripe subscription, and stopping
    // only one provider would leave the other one charging them.
    const customerId = await findStripeCustomer(user.email);
    const stripeSubIds = customerId ? await findOpenStripeSubscriptions(customerId) : [];
    for (const id of stripeSubIds) {
      const res = await fetch(`https://api.stripe.com/v1/subscriptions/${id}`, {
        method: "DELETE",
        headers: STRIPE_HEADERS(),
      });
      if (!res.ok && res.status !== 404) {
        const err = await res.json().catch(() => null);
        console.error("Stripe subscription cancel failed:", err?.error?.message || res.status);
        return Response.json({ error: "Stripe cancellation failed" }, { status: 502 });
      }
    }
    if (stripeSubIds.length) provider = provider === "paypal" ? "both" : "stripe";

    await revokeAccess(base44, user.id, { clearPaypalSubscriptionId: true });
    console.log(`Membership cancelled for user ${user.id} (provider: ${provider})`);
    return Response.json({ canceled: true, provider });
  } catch (error) {
    console.error("Cancel subscription error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}