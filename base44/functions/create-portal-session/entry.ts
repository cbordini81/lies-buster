import { secrets } from "base44:runtime";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";

// Bound portal-session creation per IP per hour.
const portalLimiter = createRateLimiter(20);

// Live billing-portal configuration: invoice history, card update, and cancel
// at period end. Held server-side so the client cannot point the portal at a
// different configuration.
const PORTAL_CONFIGURATION_ID = "bpc_1USZj0DLjAzi7rf7jXAYnpy4";

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
    if (!portalLimiter(getClientIP(req))) {
      return Response.json({ error: "Too many attempts. Please try again later." }, { status: 429 });
    }

    // Which provider holds this account's subscription? The subscription id is
    // recorded on the Entitlement at checkout time. Older PayPal subscriptions
    // predate that record, so an unlocked account with no Stripe customer is
    // also treated as PayPal.
    const entRes = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
    const ent = entRes?.items?.[0];
    if (ent?.paypal_subscription_id) return Response.json({ provider: "paypal" });

    const key = secrets.get("STRIPE_SECRET_KEY");
    const headers = { Authorization: `Bearer ${key}`, "Stripe-Version": "2025-10-29.clover" };

    // Checkout creates the customer with the account email, so the newest
    // match is this user's billing customer.
    const custRes = await fetch(`https://api.stripe.com/v1/customers?email=${encodeURIComponent(user.email)}&limit=1`, { headers });
    const custData = await custRes.json();
    if (!custRes.ok) {
      console.error("Stripe customer lookup failed:", custData.error?.message);
      return Response.json({ error: "Could not open subscription settings" }, { status: 502 });
    }
    const customerId = custData.data?.[0]?.id;
    if (!customerId) {
      return Response.json({ provider: ent?.premium_unlocked ? "paypal" : "none" });
    }

    // Return URLs must point at the app frontend, derived from the server-set
    // X-Base44-App-Url header — never from req.url, Host, or request Origin.
    const appUrl = req.headers.get("X-Base44-App-Url");
    if (!appUrl) return Response.json({ error: "Missing app URL header" }, { status: 500 });

    const params = new URLSearchParams();
    params.append("customer", customerId);
    params.append("return_url", `${appUrl}/`);
    params.append("configuration", PORTAL_CONFIGURATION_ID);

    const sesRes = await fetch("https://api.stripe.com/v1/billing_portal/sessions", {
      method: "POST",
      headers: { ...headers, "Content-Type": "application/x-www-form-urlencoded", "Idempotency-Key": crypto.randomUUID() },
      body: params,
    });
    const session = await sesRes.json();
    if (!sesRes.ok) {
      console.error("Stripe portal session failed:", session.error?.message);
      return Response.json({ error: "Could not open subscription settings" }, { status: 502 });
    }

    return Response.json({ url: session.url });
  } catch (error) {
    console.error("Portal session error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}