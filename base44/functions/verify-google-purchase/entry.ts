import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireUser } from '../../shared/auth.ts';
import { grantAccess } from '../../shared/entitlement.ts';
import {
  getSubscription,
  acknowledgeSubscription,
  playConfigured,
} from '../../shared/googlePlay.ts';

// Turns one Play Store purchase into a membership — the Android counterpart of
// verify-apple-purchase.
//
// The Android build only holds an opaque purchase token, so the token is looked
// up with Google, who is the only authority on whether it is real. A token from
// another app, a plan we do not sell, an ended subscription or a refunded one
// all fail here. Only then is access written, through the same service-role
// path the Stripe, PayPal and App Store paths use.

// Play product id -> plan. The same identifiers are used in Play Console and in
// STORE_PRODUCTS in src/lib/iap.js.
const PRODUCT_PLANS: Record<string, string> = {
  'com.liesbuster.premium.weekly': 'weekly',
  'com.liesbuster.premium.monthly': 'monthly',
  'com.liesbuster.premium.yearly': 'yearly',
};

// States in which the member is still entitled to what they paid for. CANCELED
// belongs here on purpose: Play reports it the moment auto-renew is switched
// off, and the subscription keeps running until its paid period ends — the
// expiry date decides access, not this state.
const ALLOWED_STATES = new Set([
  'SUBSCRIPTION_STATE_ACTIVE',
  'SUBSCRIPTION_STATE_IN_GRACE_PERIOD',
  'SUBSCRIPTION_STATE_CANCELED',
]);

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ active: false, error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const purchaseToken = typeof body.purchaseToken === 'string' ? body.purchaseToken.trim() : '';
    if (!purchaseToken) {
      return Response.json({ active: false, error: 'A Play purchase token is required' }, { status: 400 });
    }

    if (!playConfigured()) {
      console.error('Play purchase check: service account or package name is not set');
      return Response.json(
        { active: false, error: 'Google Play purchases are not configured yet' },
        { status: 503 }
      );
    }

    const checked = await getSubscription(purchaseToken);
    if (checked.error) {
      return Response.json({ active: false, error: 'That purchase could not be verified' }, { status: 400 });
    }
    const subscription = checked.subscription || {};

    const state = String(subscription.subscriptionState || '');
    if (!ALLOWED_STATES.has(state)) {
      return Response.json({ active: false, error: 'That subscription is no longer active' }, { status: 400 });
    }

    // The subscription's line items name the plans on it. Only ours count, and
    // the latest expiry among them is the one that matters.
    const lines = Array.isArray(subscription.lineItems) ? subscription.lineItems : [];
    const ours = lines.filter((item) => PRODUCT_PLANS[String(item?.productId || '')]);
    if (!ours.length) {
      return Response.json({ active: false, error: 'This purchase is not one of our plans' }, { status: 400 });
    }
    const plan = PRODUCT_PLANS[String(ours[0].productId)];
    const expiresAt = ours.reduce(
      (latest, item) => Math.max(latest, Date.parse(String(item?.expiryTime || '')) || 0),
      0
    );
    if (!expiresAt || expiresAt <= Date.now()) {
      return Response.json({ active: false, error: 'That subscription has expired' }, { status: 400 });
    }

    // One purchase belongs to one member. A token another account already
    // claimed is a copied one and opens nothing.
    const claimed = await base44.asServiceRole.entities.Entitlement.filter(
      { google_purchase_token: purchaseToken },
      { limit: 2 }
    );
    const claimedByOther = (claimed?.items || []).some(
      (row) => row.user_id && row.user_id !== user.id
    );
    if (claimedByOther) {
      console.error('Play purchase token already claimed by another account');
      return Response.json(
        { active: false, error: 'This purchase is already linked to another account' },
        { status: 400 }
      );
    }

    // The token and the paid period's end are recorded with the membership: the
    // expiry ends access if a cancellation or refund notice never arrives.
    await grantAccess(base44, user.id, {
      google_purchase_token: purchaseToken,
      google_expires_date: new Date(expiresAt).toISOString(),
    });

    // Play refunds a subscription that is left unacknowledged for three days,
    // so it is acknowledged here, once the membership is safe. A failure is
    // logged and never takes the membership back.
    if (String(subscription.acknowledgementState || '') !== 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED') {
      const acked = await acknowledgeSubscription(String(ours[0].productId), purchaseToken);
      if (acked.error) console.error('Play acknowledge failed:', acked.error);
    }

    return Response.json({
      active: true,
      access: 'subscription',
      plan,
      expires_date: new Date(expiresAt).toISOString(),
    });
  } catch (error) {
    console.error('verify-google-purchase failed:', error.message);
    return Response.json({ active: false, error: error.message }, { status: 500 });
  }
}