import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { revokeAccess, grantAccess, resolvePayingUser, sendWelcomeOnce, sendThankYouOnce } from '../../shared/entitlement.ts';
import { stampLedger } from '../../shared/trialLedger.ts';

// The 7-day pass is one payment for seven days of access, then it ends.
const PASS_DAYS = 7;

// Verifies the Stripe-Signature header using HMAC-SHA256 (Web Crypto).
// Returns the timestamp if valid, null otherwise.
async function verifyStripeSignature(payload, signatureHeader, secret) {
  const parts = signatureHeader.split(',');
  const timestamp = parts.find((p) => p.startsWith('t='))?.slice(2);
  const signature = parts.find((p) => p.startsWith('v1='))?.slice(3);

  if (!timestamp || !signature) return null;

  // Reject replays older than 5 minutes
  const age = Math.floor(Date.now() / 1000) - parseInt(timestamp, 10);
  if (age > 300 || age < -300) return null;

  const signedPayload = `${timestamp}.${payload}`;
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    encoder.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );
  const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(signedPayload));
  const expectedHex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');

  // Constant-time comparison: this signature is the only trust gate on the
  // path that skips the platform's own pre-verification, so the check must not
  // leak how many leading characters matched.
  return sameKey(expectedHex, signature) ? parseInt(timestamp, 10) : null;
}

function sameKey(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

// Fetches a customer's email from Stripe (used for subscription.deleted events
// where the event object only has the customer ID, not the email).
async function getCustomerEmail(customerId) {
  const key = secrets.get('STRIPE_SECRET_KEY');
  const res = await fetch(`https://api.stripe.com/v1/customers/${customerId}`, {
    headers: {
      Authorization: `Bearer ${key}`,
      'Stripe-Version': '2025-10-29.clover',
    },
  });
  if (!res.ok) return null;
  const customer = await res.json();
  return customer.email || null;
}

// The subscription behind a checkout, so the free week's real end date comes
// from Stripe rather than from a guess at how many days were granted.
async function getSubscription(subscriptionId) {
  const key = secrets.get('STRIPE_SECRET_KEY');
  const res = await fetch(`https://api.stripe.com/v1/subscriptions/${subscriptionId}`, {
    headers: {
      Authorization: `Bearer ${key}`,
      'Stripe-Version': '2025-10-29.clover',
    },
  });
  if (!res.ok) return null;
  return await res.json();
}

// Stripe now reports the billing period on the subscription's own item rather
// than on the subscription, so both are read. A paid grant must carry the date
// its period ends: without it nothing ever closes access for a card that stops
// being charged.
function periodEnd(sub) {
  const seconds = sub?.current_period_end ?? sub?.items?.data?.[0]?.current_period_end;
  return seconds ? new Date(seconds * 1000).toISOString() : null;
}

// Applies the paid/unpaid state to the paying member, and returns that member so
// the caller can record anything else about the purchase. Returns null when no
// account matched, so the caller can answer 5xx and let Stripe retry — a payment
// that granted nothing must never be acknowledged as delivered.
async function updateUserPremium(base44, { userId, email }, premiumValue, extra = {}) {
  const user = await resolvePayingUser(base44, { userId, email });
  if (!user) {
    console.error(`No app user matched the payment (user id: ${userId || '-'}, email: ${email || '-'})`);
    return null;
  }
  if (premiumValue === false) {
    await revokeAccess(base44, user.id);
    console.log(`Access revoked for user ${user.id}`);
    return user;
  }
  await grantAccess(base44, user.id, extra);
  console.log(`Access granted for user ${user.id}`);
  return user;
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const payload = await req.text();
    const signature = req.headers.get('stripe-signature');
    const webhookSecret = secrets.get('STRIPE_WEBHOOK_SECRET');

    if (!signature || !webhookSecret) {
      return Response.json({ error: 'Missing signature or webhook secret' }, { status: 400 });
    }

    const verified = await verifyStripeSignature(payload, signature, webhookSecret);
    if (!verified) {
      return Response.json({ error: 'Invalid signature' }, { status: 400 });
    }

    const event = JSON.parse(payload);
    console.log(`Stripe webhook received: ${event.type}`);

    let customerEmail = null;
    let customerUserId = null;
    let premiumValue = null;
    // Set only for a one-time pass payment: the moment the seven days end.
    let passExpiry = null;
    // Set when a membership starts its free week: the card is saved and nothing
    // is taken, so the week is recorded instead of a paid grant.
    let trialRecord = null;
    // Set when Stripe confirms a paid period: the date that period ends, so a
    // card that stops being charged ends access instead of leaving it open.
    let paidExpiry = null;
    // The subscription a paid grant belongs to, recorded on the member so the
    // purchase can be traced back from the app.
    let paidSubscriptionId = null;

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object;
        // Skip the merchant's Base44 self-test charge — not a customer order.
        if (session.metadata?.base44_test_checkout === 'true') {
          console.log('Skipping Base44 test checkout event');
          return Response.json({ received: true });
        }
        // A completed checkout is not necessarily a paid one: slow methods
        // (bank debits) report "unpaid" here and confirm afterwards through
        // async_payment_succeeded. Access is granted only on a paid session,
        // or on a free one (a trial or a fully discounted price).
        const paymentStatus = session.payment_status;
        if (paymentStatus !== 'paid' && paymentStatus !== 'no_payment_required') {
          console.log(`Checkout ${session.id} is not paid yet (${paymentStatus}) — waiting for confirmation`);
          return Response.json({ received: true });
        }
        customerEmail = session.customer_email || session.customer_details?.email;
        customerUserId = session.metadata?.base44_user_id || null;
        // A one-time payment is the 7-day pass: seven days and then it simply
        // ends. Nothing recurs, so nothing is ever charged again, and the pass
        // date is what refuses access afterwards.
        if (session.mode === 'payment') {
          passExpiry = new Date(Date.now() + PASS_DAYS * 24 * 60 * 60 * 1000).toISOString();
          console.log(`7-day pass paid on ${session.id}, good until ${passExpiry}`);
          premiumValue = true;
        } else {
          // A membership carries the free week as a Stripe trial on the card
          // just saved: nothing was taken, so nothing is granted as paid. The
          // week's real end date comes from Stripe, and Stripe charges that card
          // by itself the moment it passes.
          const sub = session.subscription ? await getSubscription(session.subscription) : null;
          if (sub?.status === 'trialing' && sub.trial_end) {
            trialRecord = {
              subscriptionId: sub.id,
              trialEnd: new Date(sub.trial_end * 1000).toISOString(),
              paidThrough: periodEnd(sub),
            };
            console.log(`Free week started on ${sub.id}, first charge ${trialRecord.trialEnd}`);
          } else {
            // No free week left on this account: the card was charged now.
            premiumValue = true;
            paidExpiry = periodEnd(sub);
            paidSubscriptionId = sub?.id || session.subscription || null;
          }
        }
        break;
      }
      case 'invoice.paid': {
        const invoice = event.data.object;
        // Only act on subscription renewal invoices (not one-off payments), and
        // never on a $0 one. Stripe raises a $0 invoice the moment a free week
        // starts: counting it as a payment would mark the member "subscribed" on
        // day one and hide the free week they are actually inside. The week is
        // recorded by the checkout and subscription branches instead.
        if (invoice.subscription && Number(invoice.amount_paid || 0) > 0) {
          // Fall back to the customer record when the invoice carries no email,
          // so a renewal can still re-grant premium to the right account.
          customerEmail = invoice.customer_email
            || invoice.customer_details?.email
            || await getCustomerEmail(invoice.customer);
          // Both are written onto the subscription at checkout, so a renewal
          // re-grants to the same account even without a usable email.
          customerUserId = invoice.subscription_details?.metadata?.base44_user_id
            || invoice.metadata?.base44_user_id
            || null;
          premiumValue = true;
          // Access lasts exactly as long as the period just paid for.
          paidExpiry = invoice.period_end
            ? new Date(invoice.period_end * 1000).toISOString()
            : null;
        }
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        // Stripe reports every billing-state change here. A card that keeps
        // failing moves the subscription through past_due (still retrying) to
        // unpaid, cancelled, paused or incomplete_expired (billing has stopped).
        // Only those terminal states revoke access — a member inside Stripe's
        // retry window keeps it, and an "incomplete" checkout that was never
        // completed must never strip access from an account's other
        // subscription.
        const billingStopped = ['unpaid', 'canceled', 'incomplete_expired', 'paused'];
        if (billingStopped.includes(subscription.status)) {
          customerEmail = await getCustomerEmail(subscription.customer);
          customerUserId = subscription.metadata?.base44_user_id || null;
          premiumValue = false;
          console.log(`Subscription ${subscription.id} is ${subscription.status} — revoking access`);
          break;
        }
        if (subscription.status === 'trialing' && subscription.trial_end) {
          // The free week is running: the card is saved, nothing is charged yet.
          customerEmail = await getCustomerEmail(subscription.customer);
          customerUserId = subscription.metadata?.base44_user_id || null;
          trialRecord = {
            subscriptionId: subscription.id,
            trialEnd: new Date(subscription.trial_end * 1000).toISOString(),
            paidThrough: periodEnd(subscription),
          };
          break;
        }
        if (subscription.status === 'active') {
          // The first payment went through when the week ended, or a renewal did.
          customerEmail = await getCustomerEmail(subscription.customer);
          customerUserId = subscription.metadata?.base44_user_id || null;
          premiumValue = true;
          paidExpiry = periodEnd(subscription);
          paidSubscriptionId = subscription.id;
          break;
        }
        console.log(`Subscription ${subscription.id} status ${subscription.status} — access unchanged`);
        return Response.json({ received: true });
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        customerEmail = await getCustomerEmail(subscription.customer);
        customerUserId = subscription.metadata?.base44_user_id || null;
        premiumValue = false;
        break;
      }
      default:
        // Unhandled event — acknowledge so Stripe doesn't retry
        console.log(`Unhandled event type: ${event.type}`);
        return Response.json({ received: true });
    }

    // A notice carrying neither a member id nor a customer address is a test
    // delivery (the dashboard's sample event, or a synthetic one): there is
    // nothing to match and nothing a retry could fix, so it is logged and
    // acknowledged instead of failing forever. A notice that does carry an
    // identifier goes on, and keeps its error when no member matches — a real
    // payer must never be stranded.
    if (!customerUserId && !customerEmail) {
      console.log(`Stripe ${event.type}: no member id or customer address — nothing to apply`);
      return Response.json({ received: true, applied: false });
    }

    // A free week is not a payment: the card is saved and the week is recorded,
    // with no paid grant until Stripe reports the first charge.
    if (trialRecord) {
      const member = await resolvePayingUser(base44, { userId: customerUserId, email: customerEmail });
      if (!member) {
        console.error(`No app user matched the free week (user id: ${customerUserId || '-'})`);
        return Response.json({ error: 'Access could not be applied' }, { status: 500 });
      }
      await base44.asServiceRole.entities.Entitlement.upsert(
        [
          {
            user_id: member.id,
            premium_unlocked: false,
            // The free week is a membership, so the welcome gift travels with
            // it: Astro opens today, which is what the letter promises.
            astro_gift: true,
            trial_used: true,
            trial_end_date: trialRecord.trialEnd,
            stripe_subscription_id: trialRecord.subscriptionId,
            stripe_expires_date: trialRecord.paidThrough || trialRecord.trialEnd,
          },
        ],
        { key: 'user_id' }
      );
      // The week belongs to the address, so deleting the account cannot earn
      // another one.
      await stampLedger(base44, member.email, {
        trial_used: true,
        trial_start_date: new Date().toISOString(),
        trial_end_date: trialRecord.trialEnd,
      });
      // The letter goes out when the membership starts, not at the first
      // charge: a member inside the free week is already a subscriber, and the
      // welcome must never promise a door that is still shut. It is sent once
      // per member, so a later charge or renewal finds it already stamped.
      await sendWelcomeOnce(base44, member.id);
      console.log(`Free week recorded for user ${member.id}, first charge ${trialRecord.trialEnd}`);
      return Response.json({ received: true });
    }

    if (premiumValue !== null) {
      const applied = await updateUserPremium(
        base44,
        { userId: customerUserId, email: customerEmail },
        premiumValue,
        {
          ...(passExpiry ? { pass_expires_date: passExpiry } : {}),
          ...(paidExpiry ? { stripe_expires_date: paidExpiry } : {}),
          ...(paidSubscriptionId ? { stripe_subscription_id: paidSubscriptionId } : {}),
        }
      );
      if (!applied) {
        // Never acknowledge an access change we could not apply: a 5xx makes
        // Stripe retry the event instead of stranding a paying member.
        return Response.json({ error: 'Access could not be applied' }, { status: 500 });
      }
      // Money actually taken, so the thank you follows it. A free week never
      // reaches here, so nobody is thanked for a payment they did not make.
      if (premiumValue === true) await sendThankYouOnce(base44, applied.id);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}