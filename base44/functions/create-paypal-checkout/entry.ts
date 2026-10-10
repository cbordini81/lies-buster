import { secrets } from "base44:runtime";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";

// Bound PayPal subscription creation per IP per hour.
const checkoutLimiter = createRateLimiter(10);

async function getAccessToken() {
  const clientId = secrets.get("PAYPAL_CLIENT_ID");
  const clientSecret = secrets.get("PAYPAL_CLIENT_SECRET");
  const tokenRes = await fetch("https://api-m.paypal.com/v1/oauth2/token", {
    method: "POST",
    headers: {
      Authorization: "Basic " + btoa(`${clientId}:${clientSecret}`),
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: "grant_type=client_credentials",
  });
  if (!tokenRes.ok) {
    console.error("PayPal token request failed");
    return null;
  }
  const token = await tokenRes.json();
  return token.access_token;
}

// Server-side source of truth for plan → PayPal billing plan ID. Mirrors
// src/lib/pricing.js so the client can never substitute an arbitrary plan ID.
const PAYPAL_PLAN_IDS = {
  weekly: "P-7HJ36372AA0039025NK7G7YQ",
  monthly: "P-22W272307P302004VNK7G7YQ",
  yearly: "P-92906676MB695900YNK7G7YY"
};

export default async function (req) {
  try {
    // Require a signed-in app user before using the app's PayPal credentials.
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    const appOrigin = new URL(req.url).origin;
    // Return URLs must point at the app frontend the user came from, not the
    // function's own host. The frontend origin is carried in the Origin/Referer
    // header; fall back to the function host only if neither is present.
    const originHeader = req.headers.get("origin");
    let refererOrigin = null;
    const refererHeader = req.headers.get("referer");
    if (refererHeader) {
      try { refererOrigin = new URL(refererHeader).origin; } catch {}
    }
    const frontendOrigin = originHeader || refererOrigin || appOrigin;
    if (!checkoutLimiter(getClientIP(req))) {
      return Response.json({ error: "Too many checkout attempts. Please try again later." }, { status: 429 });
    }

    const body = await req.json();
    const { plan } = body;
    const planSlug = String(plan || "").toLowerCase();
    const planId = PAYPAL_PLAN_IDS[planSlug];
    if (!planId) return Response.json({ error: "Invalid plan" }, { status: 400 });

    const appId = secrets.get("BASE44_APP_ID");
    const accessToken = await getAccessToken();
    if (!accessToken) return Response.json({ error: "PayPal authentication failed" }, { status: 502 });

    const subRes = await fetch("https://api-m.paypal.com/v1/billing/subscriptions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + accessToken,
        "Content-Type": "application/json",
        "PayPal-Request-Id": crypto.randomUUID(),
      },
      body: JSON.stringify({
        plan_id: planId,
        application_context: {
          brand_name: "Lies Buster",
          return_url: `${frontendOrigin}/?success=true`,
          cancel_url: `${frontendOrigin}/`,
          user_action: "SUBSCRIBE_NOW",
        },
        custom_id: appId || "",
      }),
    });

    const sub = await subRes.json();
    if (!subRes.ok) {
      console.error("PayPal subscription error:", sub.message || "unknown");
      return Response.json({ error: sub.message || "PayPal subscription failed" }, { status: 502 });
    }

    const approveLink = sub.links?.find((l) => l.rel === "approve");
    if (!approveLink) return Response.json({ error: "No approval link returned" }, { status: 502 });

    return Response.json({ url: approveLink.href });
  } catch (error) {
    console.error("PayPal checkout error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}