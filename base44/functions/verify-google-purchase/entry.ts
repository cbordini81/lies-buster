import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { requireUser } from '../../shared/auth.ts';
import { grantAccess } from '../../shared/entitlement.ts';
import { stampLedger } from '../../shared/trialLedger.ts';
import {
  getSubscription,
  acknowledgeSubscription,
  playConfigured,
  readSubscription,
} from '../../shared/googlePlay.ts';

// Turns one Play Store purchase into a membership — the Android counterpart of
// verify-apple-purchase.
//
// The Android build only holds an opaque purchase token, so the token is looked
// up with Google, who is the only authority on whether it is real. A token from
// another app, a plan we do not sell, an ended subscription or a refunded one
// all fail here. Only then is access written, through the same service-role
// path the Stripe, PayPal and App Store paths use.

// The plans, their states and the paid period's end all come from
// readSubscription in shared/googlePlay.ts, so the renewal notices that extend a
// membership read a subscription exactly the way this check does.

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
      // Google's own setup answer — the API is switched off in the project, or
      // this service account has not been given access in Play Console — is our
      // fault, not the buyer's. It is reported as "not set up yet" so the app
      // says so plainly, and the same purchase can be retried once it is.
      if (/has not been used in project|has not been granted access|is disabled|insufficient permissions/i.test(checked.error)) {
        console.error('Play purchase check: Google Play is not ready —', checked.error);
        return Response.json(
          { active: false, error: 'Google Play purchases are not set up yet' },
          { status: 503 }
        );
      }
      return Response.json({ active: false, error: 'That purchase could not be verified' }, { status: 400 });
    }
    const subscription = checked.subscription || {};

    // The subscription's line items name the plans on it. Only ours count, and
    // the latest expiry among them is the one that matters.
    const read = readSubscription(subscription);
    if (!read.allowedState) {
      return Response.json({ active: false, error: 'That subscription is no longer active' }, { status: 400 });
    }
    if (!read.plan) {
      return Response.json({ active: false, error: 'This purchase is not one of our plans' }, { status: 400 });
    }
    const plan = read.plan;
    const expiresAt = read.expiresAt;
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
      // Play's own free week is this account's one free week, marked for the
      // same reason as the App Store path: no second week on the website.
      trial_used: true,
    });

    // The store's free week belongs to the address as well, not only to this
    // account record: without this a store buyer could delete the account and
    // then claim the website's free week too. A ledger failure never takes the
    // purchase back — the membership is already written and paid for.
    try {
      await stampLedger(base44, user.email, { trial_used: true });
    } catch (e) {
      console.error('verify-google-purchase: trial ledger not stamped:', e.message);
    }

    // Play refunds a subscription that is left unacknowledged for three days,
    // so it is acknowledged here, once the membership is safe. A failure is
    // logged and never takes the membership back.
    if (String(subscription.acknowledgementState || '') !== 'ACKNOWLEDGEMENT_STATE_ACKNOWLEDGED') {
      const acked = await acknowledgeSubscription(read.productId, purchaseToken);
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