import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { secrets } from 'base44:runtime';
import { revokeAccess } from '../../shared/entitlement.ts';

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

  return expectedHex === signature ? parseInt(timestamp, 10) : null;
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

// Finds a user by email and sets their premium_unlocked flag.
async function updateUserPremium(base44, email, premiumValue) {
  if (!email) {
    console.log('No email to match user — skipping premium update');
    return;
  }
  try {
    const result = await base44.asServiceRole.entities.User.filter(
      { email },
      { limit: 1 }
    );
    const user = result.items && result.items[0];
    if (!user) {
      console.log(`No registered user found for ${email} — premium not set`);
      return;
    }
    if (premiumValue === false) {
      // Cancellation or expiry: cut access and close the one-time trial
      // window too, so a former subscriber never gets another free week.
      await revokeAccess(base44, user.id);
      console.log(`Access revoked for user ${user.id} (${email})`);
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
    console.log(`premium_unlocked=true updated for user ${user.id} (${email})`);
  } catch (e) {
    console.error('Error updating user premium:', e.message);
  }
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
    let premiumValue = null;

    switch (event.type) {
      case 'checkout.session.completed':
      case 'checkout.session.async_payment_succeeded': {
        const session = event.data.object;
        // Skip the merchant's Base44 self-test charge — not a customer order.
        if (session.metadata?.base44_test_checkout === 'true') {
          console.log('Skipping Base44 test checkout event');
          return Response.json({ received: true });
        }
        customerEmail = session.customer_email || session.customer_details?.email;
        premiumValue = true;
        break;
      }
      case 'invoice.paid': {
        const invoice = event.data.object;
        // Only act on subscription renewal invoices (not one-off payments)
        if (invoice.subscription) {
          // Fall back to the customer record when the invoice carries no email,
          // so a renewal can still re-grant premium to the right account.
          customerEmail = invoice.customer_email
            || invoice.customer_details?.email
            || await getCustomerEmail(invoice.customer);
          premiumValue = true;
        }
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        customerEmail = await getCustomerEmail(subscription.customer);
        premiumValue = false;
        break;
      }
      default:
        // Unhandled event — acknowledge so Stripe doesn't retry
        console.log(`Unhandled event type: ${event.type}`);
        return Response.json({ received: true });
    }

    if (premiumValue !== null) {
      await updateUserPremium(base44, customerEmail, premiumValue);
    }

    return Response.json({ received: true });
  } catch (error) {
    console.error('Webhook error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}