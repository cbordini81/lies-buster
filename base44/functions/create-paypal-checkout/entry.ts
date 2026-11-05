import { secrets } from "base44:runtime";
import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { getClientIP, createRateLimiter } from "../../shared/rateLimit.ts";
import { requireUser } from "../../shared/auth.ts";
import { PAYPAL_PLAN_IDS, PAYPAL_NO_TRIAL_PLAN_IDS } from "../../shared/paypalPlans.ts";
import { findLedger } from "../../shared/trialLedger.ts";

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

// Plan ids come from shared/paypalPlans.ts — the one place this checkout and the
// PayPal webhook both read them from, so the two can never disagree. The IDs
// mirror src/lib/pricing.js, and the client can never substitute its own.
//
// The weekly plan in PAYPAL_PLAN_IDS carries a one-week trial cycle ($0 for the
// first week, then $5.99 weekly) — the free first week offered on the weekly
// plan — so it may only be used once per user. Repeat buyers use the identical
// plan stripped of the trial cycle, so they are charged from week one, the same
// one-free-week rule the Stripe path enforces.

export default async function (req) {
  try {
    // Require a signed-in app user before using the app's PayPal credentials.
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

    // Return URLs must point at the app frontend, derived from the server-set
    // X-Base44-App-Url header — never from req.url, Host, or request Origin.
    const appUrl = req.headers.get("X-Base44-App-Url");
    if (!appUrl) {
      return Response.json({ error: "Missing app URL header" }, { status: 500 });
    }
    if (!checkoutLimiter(getClientIP(req))) {
      return Response.json({ error: "Too many checkout attempts. Please try again later." }, { status: 429 });
    }

    // The same guard as the Stripe path: a member whose membership is already
    // live — through PayPal, Stripe or the App Store — must not be sold a second
    // subscription. Only a live one blocks; a lapsed App Store one may buy again.
    const entRes = await base44.asServiceRole.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 });
    const ent = entRes?.items?.[0];
    const appleExpiry = ent?.apple_expires_date ? new Date(ent.apple_expires_date).getTime() : 0;
    if (ent?.premium_unlocked && (!appleExpiry || appleExpiry > Date.now())) {
      console.log("PayPal checkout refused: member already has an active subscription");
      return Response.json({ error: "Already subscribed", error_code: "already_subscribed" }, { status: 409 });
    }

    const body = await req.json();
    const { plan } = body;
    const planSlug = String(plan || "").toLowerCase();
    let planId = PAYPAL_PLAN_IDS[planSlug];
    if (!planId) return Response.json({ error: "Invalid plan" }, { status: 400 });

    // The free first week lives in the billing plan, so it has to be selected
    // here: give it only to a user who has not already had the weekly-plan
    // trial. Eligibility is plan_trial_used on the admin-only Entitlement
    // entity (which the browser cannot write), kept separate from trial_used —
    // the app's own first-use 7-day trial — so neither one consumes the other.
    // Repeat buyers get the no-trial plan and are charged from week one,
    // exactly as on the Stripe path.
    // The address ledger covers a member who deleted their account and signed up
    // again: their Entitlement is gone, but the free week stays spent.
    const trialLedger = await findLedger(base44, user.email);

    if (planSlug === "weekly" && (ent?.plan_trial_used || trialLedger?.plan_trial_used || trialLedger?.ledgerUnavailable)) {
      planId = PAYPAL_NO_TRIAL_PLAN_IDS[planSlug] || planId;
    }

    const appId = secrets.get("BASE44_APP_ID");
    const accessToken = await getAccessToken();
    if (!accessToken) return Response.json({ error: "PayPal authentication failed" }, { status: 502 });

    // A member may already hold a PayPal subscription from an earlier visit.
    // Creating a second one would move the single recorded subscription id onto
    // the new checkout and leave the old one billing with nothing in the app
    // pointing at it — impossible to cancel from here and a double charge for
    // them. So the subscription already on the record is asked first, before
    // anything new is created:
    //   ACTIVE           → stop: they are already subscribed.
    //   APPROVAL_PENDING → same plan: hand back that subscription's own approval
    //                      link, so a repeated click continues the same checkout
    //                      instead of starting a second one (and the free first
    //                      week is not spent on an abandoned duplicate).
    //   anything else    → expired, cancelled or unknown: nothing to keep, so a
    //                      fresh checkout is created as normal.
    const existingSubId = ent?.paypal_subscription_id;
    if (existingSubId) {
      const existingRes = await fetch(
        `https://api-m.paypal.com/v1/billing/subscriptions/${existingSubId}`,
        { headers: { Authorization: "Bearer " + accessToken } }
      );
      if (existingRes.ok) {
        const existing = await existingRes.json().catch(() => null);
        if (existing?.status === "ACTIVE") {
          console.log("PayPal checkout refused: member already has an active subscription");
          return Response.json({ error: "Already subscribed", error_code: "already_subscribed" }, { status: 409 });
        }
        if (existing?.status === "APPROVAL_PENDING" && existing?.plan_id === planId) {
          const pendingLink = existing?.links?.find((l) => l.rel === "approve");
          if (pendingLink) {
            return Response.json({ url: pendingLink.href });
          }
        }
      }
    }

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
          return_url: `${appUrl}/?success=true`,
          cancel_url: `${appUrl}/`,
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

    // Record which app user this PayPal subscription belongs to, so the webhook
    // can grant premium from the subscription id. The payer's PayPal email need
    // not match their app account email, so email matching alone can silently
    // fail to unlock a subscription that was actually paid for. A failure here
    // must not block the checkout link — the email fallback still applies.
    // The free week is NOT recorded as spent here: this subscription is only
    // pending approval, and the webhook records the week once PayPal reports it
    // activated, so an abandoned checkout costs the member nothing.
    try {
      const record: Record<string, unknown> = { user_id: user.id, paypal_subscription_id: sub.id };
      await base44.asServiceRole.entities.Entitlement.upsert([record], { key: "user_id" });
    } catch (e) {
      console.error("Could not record PayPal subscription for user:", e.message);
    }

    return Response.json({ url: approveLink.href });
  } catch (error) {
    console.error("PayPal checkout error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}