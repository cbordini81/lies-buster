import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { secrets } from "base44:runtime";
import { revokeAccess } from "../../shared/entitlement.ts";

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

// Resolves the app user a PayPal subscription belongs to. The subscription id
// recorded at checkout is the dependable link; the PayPal payer email is only a
// fallback, since it need not match the email on the app account.
async function resolveUser(base44, { email, subscriptionId }) {
  if (subscriptionId) {
    try {
      const entRes = await base44.asServiceRole.entities.Entitlement.filter(
        { paypal_subscription_id: subscriptionId },
        { limit: 1 }
      );
      const ent = entRes?.items?.[0];
      if (ent?.user_id) return await base44.asServiceRole.entities.User.get(ent.user_id);
    } catch (e) {
      console.error("Subscription lookup failed — falling back to email:", e.message);
    }
  }
  if (email) {
    const userRes = await base44.asServiceRole.entities.User.filter({ email }, { limit: 1 });
    return userRes?.items?.[0] || null;
  }
  return null;
}

async function updateUserPremium(base44, { email, subscriptionId }, premiumValue) {
  try {
    const user = await resolveUser(base44, { email, subscriptionId });
    if (!user) {
      console.log(`No registered user found for subscription ${subscriptionId || "-"} / ${email || "-"}`);
      return;
    }
    if (premiumValue === false) {
      // Cancellation or expiry: cut access and close the one-time trial
      // window too, so a former subscriber never gets another free week.
      await revokeAccess(base44, user.id);
      console.log(`Access revoked for user ${user.id} (${email || subscriptionId || "-"})`);
      return;
    }
    await base44.asServiceRole.entities.User.update(user.id, { premium_unlocked: true });
    // Mirror the authoritative entitlement into the locked Entitlement entity
    // (admin-only writes) so backend functions can gate on a value the user
    // cannot self-set via base44.auth.updateMe.
    await base44.asServiceRole.entities.Entitlement.upsert(
      [{ user_id: user.id, premium_unlocked: true }],
      { key: 'user_id' }
    );
    console.log(`premium_unlocked=true updated for ${user.id} (${email || subscriptionId || "-"})`);
  } catch (e) {
    console.error("Error updating user premium:", e.message);
  }
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.text();
    const accessToken = await getAccessToken();
    if (!accessToken) {
      return Response.json({ error: "PayPal auth failed" }, { status: 502 });
    }

    const event = JSON.parse(payload);
    const verified = await verifyWebhook(accessToken, req, event);
    if (!verified) {
      console.error("PayPal webhook signature verification failed");
      return Response.json({ error: "Invalid signature" }, { status: 400 });
    }

    console.log(`PayPal webhook received: ${event.event_type}`);

    let customerEmail = null;
    let subscriptionId = null;
    let premiumValue = null;

    switch (event.event_type) {
      case "BILLING.SUBSCRIPTION.ACTIVATED":
        subscriptionId = event.resource?.id || null;
        customerEmail = event.resource?.subscriber?.email_address;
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
      await updateUserPremium(base44, { email: customerEmail, subscriptionId }, premiumValue);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("PayPal webhook error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}