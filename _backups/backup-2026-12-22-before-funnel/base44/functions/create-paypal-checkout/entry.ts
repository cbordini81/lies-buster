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
// Only the monthly and yearly memberships are sold here: the 7-day pass is a
// single payment, and every PayPal plan is a repeating subscription.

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
    // Every dated purchase counts, so a pass that has run out never blocks a
    // new purchase and a live one always does.
    const accessEnd = Math.max(
      ent?.apple_expires_date ? new Date(ent.apple_expires_date).getTime() : 0,
      ent?.google_expires_date ? new Date(ent.google_expires_date).getTime() : 0,
      ent?.pass_expires_date ? new Date(ent.pass_expires_date).getTime() : 0,
      // The period Stripe last reported paying for. Without it, a card that
      // stopped being charged kept the member reading as "already subscribed"
      // and refused them a purchase they were entitled to make.
      ent?.stripe_expires_date ? new Date(ent.stripe_expires_date).getTime() : 0
    );
    if (ent?.premium_unlocked && (!accessEnd || accessEnd > Date.now())) {
      console.log("PayPal checkout refused: member already has an active subscription");
      return Response.json({ error: "Already subscribed", error_code: "already_subscribed" }, { status: 409 });
    }
    // A free week already running has an agreement behind it that will be
    // charged when it ends, on either provider. A second subscription started
    // now would be charged as well, so the member would pay twice for the same
    // week.
    if (
      (ent?.stripe_subscription_id || ent?.paypal_subscription_id) &&
      ent?.trial_end_date &&
      new Date(ent.trial_end_date).getTime() > Date.now()
    ) {
      console.log("PayPal checkout refused: the free week is already running");
      return Response.json({ error: "Already subscribed", error_code: "already_subscribed" }, { status: 409 });
    }

    const body = await req.json();
    const { plan } = body;
    const planSlug = String(plan || "").toLowerCase();
    // Only the two memberships the app actually sells. The shared map also
    // carries a weekly id, so without this a crafted request could put someone
    // on a plan the app never offers and never shows a price for.
    if (!["monthly", "yearly"].includes(planSlug)) {
      return Response.json({ error: "Invalid plan" }, { status: 400 });
    }

    // The free week lives inside the plan on PayPal, so which plan the buyer is
    // sent to has to be decided before anything is created. The same two rules
    // the Stripe path uses decide it: the member's own record, and the ledger
    // that outlives a deleted account — so an address can never collect the
    // week twice by closing the account and opening another.
    const runningTrialEnd = ent?.trial_end_date ? new Date(ent.trial_end_date).getTime() : 0;
    let trialOwed = false;
    if (runningTrialEnd <= Date.now()) {
      const ledger = await findLedger(base44, user.email);
      const trialSpentBefore = !!ledger?.trial_used || !!ledger?.ledgerUnavailable;
      trialOwed = !ent?.trial_start_date && !ent?.trial_used && !trialSpentBefore;
    }
    // Exactly one map, never a fall back to the other: falling back to the
    // trial plan when the direct one is missing would hand a second free week
    // to an address that has already spent it.
    const planIds = trialOwed ? PAYPAL_PLAN_IDS : PAYPAL_NO_TRIAL_PLAN_IDS;
    const planId = planIds[planSlug];
    if (!planId) return Response.json({ error: "Invalid plan" }, { status: 400 });
    console.log(`PayPal checkout: user ${user.id} plan=${planSlug} trial=${trialOwed}`);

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
          // The buyer lands on the thank-you page, with the plan named on it.
          return_url: `${appUrl}/thank-you?success=true&plan=${encodeURIComponent(planSlug)}`,
          cancel_url: `${appUrl}/`,
          user_action: "SUBSCRIBE_NOW",
        },
        // The member's own id, carried on the subscription itself. The record
        // written below is what the webhook resolves first, but this is the
        // second thread back to the buyer if that write ever failed.
        custom_id: user.id,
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
    // Nothing is granted here: this subscription is only pending approval, and
    // the webhook opens access once PayPal reports it activated.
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