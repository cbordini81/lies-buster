import { createClientFromRequest } from "npm:@base44/sdk@0.8.52";
import { secrets } from "base44:runtime";
import { revokeAccess, grantAccess, resolvePayingUser, sendThankYouOnce, sendWelcomeOnce } from "../../shared/entitlement.ts";
import { PAYPAL_TRIAL_PLAN_IDS } from "../../shared/paypalPlans.ts";
import { stampLedger } from "../../shared/trialLedger.ts";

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
async function updateUserPremium(base44, { email, subscriptionId, userId }, premiumValue) {
  const user = await resolvePayingUser(base44, { userId, subscriptionId, email });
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
    // The member's id, stamped on the subscription by the checkout that created
    // it. The record lookup below finds the subscription anyway; this is the
    // second thread back to the buyer if that write ever failed. Subscriptions
    // created before it carried the app id instead, which matches no member and
    // is simply skipped.
    const stampedUserId = event.resource?.custom_id || null;

    switch (event.event_type) {
      case "BILLING.SUBSCRIPTION.ACTIVATED": {
        subscriptionId = event.resource?.id || null;
        customerEmail = event.resource?.subscriber?.email_address;
        // A plan that opens with the $0 trial week is not a payment: the
        // agreement is signed, the week is recorded, and access comes from the
        // trial window until PayPal reports the first real charge. Granting
        // premium here instead would hand out a membership nobody has paid for,
        // with no end date to stop it.
        if (PAYPAL_TRIAL_PLAN_IDS.includes(event.resource?.plan_id)) {
          const member = await resolvePayingUser(base44, {
            userId: stampedUserId,
            subscriptionId,
            email: customerEmail,
          });
          if (!member) {
            console.error(`No app user matched the PayPal free week (${subscriptionId || "-"})`);
            return Response.json({ error: "Access could not be applied" }, { status: 500 });
          }
          // The week is measured from the subscription's own start, not from
          // when this notice happened to arrive: PayPal redelivers events, and
          // a duplicate handled on day six used to restart the clock and hand
          // out a second week. A window that is already running is kept as it
          // is, so handling the same event twice changes nothing.
          const existing = await base44.asServiceRole.entities.Entitlement.filter(
            { user_id: member.id },
            { limit: 1 }
          );
          const running = existing?.items?.[0]?.trial_end_date;
          const runningEnd =
            running && new Date(running).getTime() > Date.now()
              ? new Date(running).toISOString()
              : null;
          const startMs = event.resource?.start_time
            ? new Date(event.resource.start_time).getTime()
            : Date.now();
          const startedAt =
            existing?.items?.[0]?.trial_start_date ||
            new Date(Number.isFinite(startMs) ? startMs : Date.now()).toISOString();
          const weekEnd =
            runningEnd ||
            new Date((Number.isFinite(startMs) ? startMs : Date.now()) + 7 * 86400000).toISOString();
          await base44.asServiceRole.entities.Entitlement.upsert(
            [
              {
                user_id: member.id,
                // No paid grant: the week is the access.
                premium_unlocked: false,
                // The free week is a membership, so the welcome gift travels
                // with it, exactly as it does on the Stripe path.
                astro_gift: true,
                trial_used: true,
                trial_start_date: startedAt,
                trial_end_date: weekEnd,
                paypal_subscription_id: subscriptionId,
              },
            ],
            { key: "user_id" }
          );
          // The week belongs to the address, so deleting the account cannot
          // earn another one.
          await stampLedger(base44, member.email, {
            trial_used: true,
            trial_start_date: startedAt,
            trial_end_date: weekEnd,
          });
          await sendWelcomeOnce(base44, member.id);
          console.log(`PayPal free week recorded for user ${member.id}, first charge ${weekEnd}`);
          return Response.json({ received: true });
        }
        premiumValue = true;
        break;
      }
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
      case "BILLING.SUBSCRIPTION.RE-ACTIVATED": {
        // Billing resumed after a suspension — restore access. The recorded
        // subscription id is still on the record (a suspension does not clear
        // it), so the member resolves exactly as on activation.
        subscriptionId = event.resource?.id || null;
        customerEmail = event.resource?.subscriber?.email_address;
        // A trial plan that resumes while its free week is still running must
        // not become a paid membership: nothing has been charged yet, and a
        // premium grant here has no end date to stop it. The week it already
        // holds stays exactly as it was.
        if (PAYPAL_TRIAL_PLAN_IDS.includes(event.resource?.plan_id)) {
          const member = await resolvePayingUser(base44, {
            userId: stampedUserId,
            subscriptionId,
            email: customerEmail,
          });
          const record = member
            ? (await base44.asServiceRole.entities.Entitlement.filter({ user_id: member.id }, { limit: 1 }))?.items?.[0]
            : null;
          const weekEnd = record?.trial_end_date ? new Date(record.trial_end_date).getTime() : 0;
          if (weekEnd > Date.now()) {
            console.log(`PayPal re-activated inside the free week for user ${member.id} — nothing granted`);
            return Response.json({ received: true });
          }
        }
        premiumValue = true;
        break;
      }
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
      const applied = await updateUserPremium(
        base44,
        { email: customerEmail, subscriptionId, userId: stampedUserId },
        premiumValue
      );
      if (!applied) {
        // 5xx asks PayPal to redeliver, rather than acknowledging an event that
        // changed nothing.
        return Response.json({ error: "Access could not be applied" }, { status: 500 });
      }
      // Money actually taken, so the thank you follows it.
      if (premiumValue === true) await sendThankYouOnce(base44, applied.id);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error("PayPal webhook error:", error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}