import { secrets } from "base44:runtime";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";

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

// Turn premium off everywhere it is read: the locked Entitlement entity that
// gates every backend feature, and the mirror flag on the User record.
async function revokePremium(base44, user, entitlement) {
  await base44.asServiceRole.entities.Entitlement.update(entitlement.id, {
    premium_unlocked: false,
    paypal_subscription_id: "",
  });
  await base44.asServiceRole.entities.User.update(user.id, { premium_unlocked: false });
}

// Cancels the member's subscription at whichever provider bills them, from
// inside the app. Called with `{}` it only reports the current state; called
// with `{ confirm: true }` it cancels and revokes premium access.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (!cancelLimiter(getClientIP(req))) {
      return Response.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const entRes = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
    const ent = entRes?.items?.[0];
    const premium = Boolean(ent?.premium_unlocked);

    let provider = ent?.paypal_subscription_id ? "paypal" : "none";
    let stripeSubIds = [];
    if (provider === "none") {
      const customerId = await findStripeCustomer(user.email);
      if (customerId) {
        stripeSubIds = await findOpenStripeSubscriptions(customerId);
        if (stripeSubIds.length) provider = "stripe";
      }
    }

    // Status check only — the membership window asks this when it opens.
    if (!body.confirm) return Response.json({ active: premium, provider });
    if (!ent) return Response.json({ canceled: true, provider: "none" });

    if (provider === "paypal") {
      const token = await getPayPalToken();
      if (!token) return Response.json({ error: "PayPal authentication failed" }, { status: 502 });
      const res = await fetch(
        `https://api-m.paypal.com/v1/billing/subscriptions/${ent.paypal_subscription_id}/cancel`,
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
      // PayPal answers 204 on success; 422 usually means it is already cancelled.
      if (!res.ok && res.status !== 422 && res.status !== 404) {
        const err = await res.json().catch(() => null);
        console.error("PayPal subscription cancel failed:", err?.message || res.status);
        return Response.json({ error: "PayPal cancellation failed" }, { status: 502 });
      }
    } else if (provider === "stripe") {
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
    }

    await revokePremium(base44, user, ent);
    console.log(`Membership cancelled for user ${user.id} (provider: ${provider})`);
    return Response.json({ canceled: true, provider });
  } catch (error) {
    console.error("Cancel subscription error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}