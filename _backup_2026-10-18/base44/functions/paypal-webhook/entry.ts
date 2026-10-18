import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { secrets } from "base44:runtime";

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

async function updateUserPremium(base44, email, premiumValue) {
  if (!email) {
    console.log("No email to match user — skipping premium update");
    return;
  }
  try {
    const result = await base44.asServiceRole.entities.User.filter(
      { email },
      { limit: 1 }
    );
    const user = result.items && result.items[0];
    if (!user) {
      console.log(`No registered user found for ${email}`);
      return;
    }
    await base44.asServiceRole.entities.User.update(user.id, {
      premium_unlocked: premiumValue,
    });
    // Mirror the authoritative entitlement into the locked Entitlement entity
    // (admin-only writes) so backend functions can gate on a value the user
    // cannot self-set via base44.auth.updateMe.
    await base44.asServiceRole.entities.Entitlement.upsert(
      [{ user_id: user.id, premium_unlocked: premiumValue }],
      { key: 'user_id' }
    );
    console.log(`premium_unlocked=${premiumValue} updated for ${email}`);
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
    let premiumValue = null;

    switch (event.event_type) {
      case "BILLING.SUBSCRIPTION.ACTIVATED":
        customerEmail = event.resource?.subscriber?.email_address;
        premiumValue = true;
        break;
      case "BILLING.SUBSCRIPTION.CANCELLED":
      case "BILLING.SUBSCRIPTION.EXPIRED":
        customerEmail = event.resource?.subscriber?.email_address;
        premiumValue = false;
        break;
      case "PAYMENT.SALE.COMPLETED": {
        const subId = event.resource?.billing_agreement_id;
        if (subId) {
          customerEmail = await getSubscriptionEmail(accessToken, subId);
        }
        premiumValue = true;
        break;
      }
      default:
        console.log(`Unhandled PayPal event: ${event.event_type}`);
        return Response.json({ received: true });
    }

    if (premiumValue !== null) {
      await updateUserPremium(base44, customerEmail, premiumValue);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("PayPal webhook error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}