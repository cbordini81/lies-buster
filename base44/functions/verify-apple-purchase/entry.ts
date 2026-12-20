import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { requireUser } from '../../shared/auth.ts';
import { grantAccess } from '../../shared/entitlement.ts';
import { stampLedger } from '../../shared/trialLedger.ts';
import { verifyAppleJws, appleAccountToken } from '../../shared/appleReceipt.ts';

// Turns one App Store purchase into a membership.
//
// The store build hands over the receipt Apple itself signed for the purchase.
// That receipt is checked in shared/appleReceipt.ts against Apple's own
// certificate chain: the signature must come from Apple's App Store leaf key,
// every certificate in the chain must be signed by the next one, and the chain
// must end at Apple Root CA - G3. A made-up or edited receipt fails the
// signature, a receipt from another app fails the bundle check, and an expired
// subscription grants nothing. Only then is access written, through the same
// service-role path the Stripe and PayPal webhooks use.
//
// No App Store Server API key is involved, so nothing has to be configured in
// App Store Connect for this check to work.

// App Store product id -> plan. Must match the auto-renewable subscriptions in
// App Store Connect and STORE_PRODUCTS in src/lib/iap.js.
const PRODUCT_PLANS: Record<string, string> = {
  'com.liesbuster.premium.weekly': 'weekly',
  'com.liesbuster.premium.monthly': 'monthly',
  'com.liesbuster.premium.yearly': 'yearly',
};

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ active: false, error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const jws = typeof body.jws === 'string' ? body.jws : '';
    if (!jws) {
      return Response.json({ active: false, error: 'A store transaction is required' }, { status: 400 });
    }

    const checked = await verifyAppleJws(jws);
    if (checked.error) {
      return Response.json({ active: false, error: 'That purchase could not be verified' }, { status: 400 });
    }
    const transaction = checked.payload || {};

    const bundleId = String(secrets.get('APPLE_BUNDLE_ID') || '').trim();
    // Without the configured identifier the receipt cannot be tied to this app,
    // and another developer may register the very same product ids in their own
    // app — so an unset secret refuses the purchase instead of skipping the
    // check.
    if (!bundleId) {
      console.error('APPLE_BUNDLE_ID is not set: App Store purchases cannot be tied to this app');
      return Response.json(
        { active: false, error: 'App Store purchases are not available yet' },
        { status: 503 }
      );
    }
    if (String(transaction.bundleId || '') !== bundleId) {
      console.error('App Store receipt bundle mismatch:', {
        receipt: String(transaction.bundleId || '').length,
        configured: bundleId.length,
      });
      return Response.json({ active: false, error: 'This purchase belongs to another app' }, { status: 400 });
    }

    const plan = PRODUCT_PLANS[String(transaction.productId || '')];
    if (!plan) {
      return Response.json({ active: false, error: 'This purchase is not one of our plans' }, { status: 400 });
    }

    const expiresAt = Number(transaction.expiresDate || 0);
    if (!expiresAt || expiresAt <= Date.now()) {
      return Response.json({ active: false, error: 'That subscription has expired' }, { status: 400 });
    }

    // Apple stamps a refunded or revoked purchase with a revocation date. The
    // receipt's own signature still verifies and its expiry can still be in the
    // future, so without this check a refunded transaction could be posted again
    // to reopen a membership that was already taken back.
    if (Number(transaction.revocationDate || 0) > 0) {
      return Response.json({ active: false, error: 'That purchase was refunded' }, { status: 400 });
    }

    const originalId = String(transaction.originalTransactionId || transaction.transactionId || '');

    // The token the app stamped on the purchase as the App Store sheet opened.
    // Apple signed it into the receipt, so it cannot be swapped out afterwards:
    // a receipt copied from somebody else's phone carries their token and opens
    // nothing here, whether or not they ever claimed it themselves. A purchase
    // made by a build that predates the token carries none, and falls back to
    // the claim check below.
    const receiptToken = String(transaction.appAccountToken || '').toLowerCase();
    if (receiptToken && receiptToken !== appleAccountToken(user.id)) {
      console.error('App Store purchase was made under another account');
      return Response.json(
        { active: false, error: 'This purchase belongs to another account' },
        { status: 400 }
      );
    }

    // One purchase belongs to one member. The original transaction id is what
    // identifies it, so when another account already claimed it this receipt is
    // a shared or copied one and opens nothing.
    if (originalId) {
      const claimed = await base44.asServiceRole.entities.Entitlement.filter(
        { apple_original_transaction_id: originalId },
        { limit: 2 }
      );
      const claimedByOther = (claimed?.items || []).some(
        (row) => row.user_id && row.user_id !== user.id
      );
      if (claimedByOther) {
        console.error('App Store transaction already claimed by another account');
        return Response.json(
          { active: false, error: 'This purchase is already linked to another account' },
          { status: 400 }
        );
      }
    }

    // The store's original transaction id and expiry are recorded with the
    // membership: Apple's later renewal and cancellation notices name that id,
    // and the expiry stops access even if a notice never arrives.
    await grantAccess(base44, user.id, {
      apple_original_transaction_id: originalId,
      apple_expires_date: new Date(expiresAt).toISOString(),
      // The App Store's own free week is this account's one free week. Marked
      // here so the website cannot hand out a second one afterwards, which
      // would make fourteen free days out of a seven-day rule.
      trial_used: true,
    });

    // The store's free week belongs to the address as well, not only to this
    // account record: without this a store buyer could delete the account and
    // then claim the website's free week too. A ledger failure never takes the
    // purchase back — the membership is already written and paid for.
    try {
      await stampLedger(base44, user.email, { trial_used: true });
    } catch (e) {
      console.error('verify-apple-purchase: trial ledger not stamped:', e.message);
    }

    return Response.json({
      active: true,
      access: 'subscription',
      plan,
      expires_date: new Date(expiresAt).toISOString(),
    });
  } catch (error) {
    console.error('verify-apple-purchase failed:', error.message);
    return Response.json({ active: false, error: error.message }, { status: 500 });
  }
}