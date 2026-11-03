import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { secrets } from "base44:runtime";
import { revokeAccess, grantAccess, resolvePayingUser, markPlanTrialUsed } from "../../shared/entitlement.ts";
import { PAYPAL_TRIAL_PLAN_IDS } from "../../shared/paypalPlans.ts";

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
  if (!tokenRes.ok) return null;
  const token = await tokenRes.json();
  return token.access_token;
}

async function verifyWebhook(accessToken, req, event) {
  const webhookId = secrets.get("PAYPAL_WEBHOOK_ID");
  if (!webhookId) return false;
  const verifyRes = await fetch(
    "https://api-m.paypal.com/v1/notifications/verify-webhook-signature",
    {
      method: "POST",
      headers: {
        Authorization: "Bearer " + accessToken,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        auth_algo: req.headers.get("paypal-auth-algo"),
        cert_url: req.headers.get("paypal-cert-url"),
        transmission_id: req.headers.get("paypal-transmission-id"),
        transmission_sig: req.headers.get("paypal-transmission-sig"),
        transmission_time: req.headers.get("paypal-transmission-time"),
        webhook_id: webhookId,
        webhook_event: event,
      }),
    }
  );
  if (!verifyRes.ok) return false;
  const result = await verifyRes.json();
  return result.verification_status === "SUCCESS";
}

async function getSubscriptionEmail(accessToken, subscriptionId) {
  const res = await fetch(
    `https://api-m.paypal.com/v1/billing/subscriptions/${subscriptionId}`,
    { headers: { Authorization: "Bearer " + accessToken } }
  );
  if (!res.ok) return null;
  const sub = await res.json();
  return sub.subscriber?.email_address || null;
}

// Applies the paid/unpaid state to the member the subscription belongs to, and
// returns that member so the caller can record anything else about the purchase.
// Returns null when no account matched, so the handler can answer 5xx and let
// PayPal retry — a payment that granted nothing must not be acknowledged.
async function updateUserPremium(base44, { email, subscriptionId }, premiumValue) {
  const user = await resolvePayingUser(base44, { subscriptionId, email });
  if (!user) {
    console.error(`No app user matched subscription ${subscriptionId || "-"} / ${email || "-"}`);
    return null;
  }
  if (premiumValue === false) {
    await revokeAccess(base44, user.id);
    console.log(`Access revoked for user ${user.id} (${subscriptionId || email || "-"})`);
    return user;
  }
  await grantAccess(base44, user.id);
  console.log(`Access granted for user ${user.id} (${subscriptionId || email || "-"})`);
  return user;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.text();
    // Anyone can POST here: a payload that is not JSON is a plain "no", refused
    // before PayPal is called at all, so a stranger cannot raise a parser error
    // or spend the app's PayPal token requests.
    let event = null;
    try { event = JSON.parse(payload); } catch { event = null; }
    if (!event) return Response.json({ error: "Invalid signature" }, { status: 400 });

    const accessToken = await getAccessToken();
    if (!accessToken) {
      return Response.json({ error: "PayPal auth failed" }, { status: 502 });
    }
    const verified = await verifyWebhook(accessToken, req, event);
    if (!verified) {
      console.error("PayPal webhook signature verification failed");
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }

    console.log(`PayPal webhook received: ${event.event_type}`);

    let customerEmail = null;
    let subscriptionId = null;
    let premiumValue = null;
    // True when the subscription that just started carries the one-time free
    // first week, which is recorded as spent here — on a real activation, not
    // when an approval link was merely opened.
    let planTrialApplied = false;

    switch (event.event_type) {
      case "BILLING.SUBSCRIPTION.ACTIVATED":
        subscriptionId = event.resource?.id || null;
        customerEmail = event.resource?.subscriber?.email_address;
        planTrialApplied = PAYPAL_TRIAL_PLAN_IDS.includes(event.resource?.plan_id);
        premiumValue = true;
        break;
      case "BILLING.SUBSCRIPTION.CANCELLED":
      case "BILLING.SUBSCRIPTION.EXPIRED":
      // PayPal suspends a subscription once it stops collecting the payment.
      // Billing has stopped, so access must stop with it — otherwise a member
      // whose card keeps failing keeps full access for free.
      case "BILLING.SUBSCRIPTION.SUSPENDED":
        subscriptionId = event.resource?.id || null;
        customerEmail = event.resource?.subscriber?.email_address;
        premiumValue = false;
        break;
      case "BILLING.SUBSCRIPTION.RE-ACTIVATED":
        // Billing resumed after a suspension — restore access. The recorded
        // subscription id is still on the record (a suspension does not clear
        // it), so the member resolves exactly as on activation.
        subscriptionId = event.resource?.id || null;
        customerEmail = event.resource?.subscriber?.email_address;
        premiumValue = true;
        break;
      case "PAYMENT.SALE.COMPLETED": {
        subscriptionId = event.resource?.billing_agreement_id || null;
        if (subscriptionId) {
          customerEmail = await getSubscriptionEmail(accessToken, subscriptionId);
        }
        premiumValue = true;
        break;
      }
      default:
        console.log(`Unhandled PayPal event: ${event.event_type}`);
        return Response.json({ received: true });
    }

    if (premiumValue !== null) {
      const applied = await updateUserPremium(base44, { email: customerEmail, subscriptionId }, premiumValue);
      if (!applied) {
        // 5xx asks PayPal to redeliver, rather than acknowledging an event that
        // changed nothing.
        return Response.json({ error: "Access could not be applied" }, { status: 500 });
      }
      // The free first week is spent only once PayPal confirms the subscription
      // started, so an abandoned checkout never consumes it.
      if (planTrialApplied && premiumValue === true) {
        await markPlanTrialUsed(base44, applied.id);
        console.log(`Free first week recorded as used for ${applied.id}`);
      }
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("PayPal webhook error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}