import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { verifyAppleJws } from '../../shared/appleReceipt.ts';
import { grantAccess, revokeAccess } from '../../shared/entitlement.ts';

// Apple's App Store Server Notifications (version 2).
//
// This is the other half of the App Store membership: the purchase function
// opens access when someone buys, and these notices close it again when the
// subscription lapses, is refunded or is revoked — and keep it open on every
// renewal. Point App Store Connect > App Information > App Store Server
// Notifications at this endpoint (production and sandbox).
//
// Anyone can POST here, so nothing is believed until the payload's signature,
// certificate chain and Apple Root CA - G3 pin all check out. The notice names
// the store's original transaction id, which the purchase function recorded on
// the member's entitlement, so the member is found from that — never from
// anything the caller supplies.
const REVOKING = new Set(['EXPIRED', 'REFUND', 'REVOKE']);

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    const signedPayload = typeof body?.signedPayload === 'string' ? body.signedPayload : '';
    if (!signedPayload) {
      return Response.json({ ok: false, error: 'A signed payload is required' }, { status: 400 });
    }

    const notice = await verifyAppleJws(signedPayload);
    if (notice.error) {
      console.error('App Store notification failed verification:', notice.error);
      return Response.json({ ok: false, error: notice.error }, { status: 400 });
    }

    const signedTransaction = String(notice.payload?.data?.signedTransactionInfo || '');
    if (!signedTransaction) {
      // Apple sends a few notices without a transaction; nothing to act on.
      return Response.json({ ok: true, ignored: 'no transaction' });
    }
    const decoded = await verifyAppleJws(signedTransaction);
    if (decoded.error) {
      console.error('App Store notification transaction failed verification:', decoded.error);
      return Response.json({ ok: false, error: decoded.error }, { status: 400 });
    }
    const transaction = decoded.payload || {};

    const bundleId = String(secrets.get('APPLE_BUNDLE_ID') || '').trim();
    if (bundleId && String(transaction.bundleId || '') !== bundleId) {
      console.error('App Store notification is for another bundle');
      return Response.json({ ok: true, ignored: 'other bundle' });
    }

    const originalId = String(transaction.originalTransactionId || transaction.transactionId || '');
    const base44 = createClientFromRequest(req);
    const found = await base44.asServiceRole.entities.Entitlement.filter(
      { apple_original_transaction_id: originalId },
      { limit: 1 }
    );
    const memberId = found?.items?.[0]?.user_id;
    if (!memberId) {
      // A purchase made before this notice existed, or another app's. Nothing
      // to change; answering 200 stops Apple retrying it for three days.
      console.log('App Store notification for an untracked transaction');
      return Response.json({ ok: true, ignored: 'unknown transaction' });
    }

    const type = String(notice.payload?.notificationType || '');
    const subtype = String(notice.payload?.subtype || '');
    const expiresAt = Number(transaction.expiresDate || 0);
    const lapsed = expiresAt > 0 && expiresAt <= Date.now();
    const revoke = REVOKING.has(type) ||
      (type === 'DID_FAIL_TO_RENEW' && subtype === 'GRACE_PERIOD_EXPIRED') ||
      lapsed;

    if (revoke) {
      await revokeAccess(base44, memberId);
      console.log('App Store membership ended:', { type, subtype });
      return Response.json({ ok: true, handled: 'revoked', type, subtype });
    }

    // A notice that carries no expiry must never blank the date an earlier one
    // recorded: an empty date reads as "no limit" and would hold the membership
    // open indefinitely.
    const granted: Record<string, unknown> = { apple_original_transaction_id: originalId };
    if (expiresAt > 0) granted.apple_expires_date = new Date(expiresAt).toISOString();
    await grantAccess(base44, memberId, granted);
    return Response.json({ ok: true, handled: 'granted', type, subtype });
  } catch (error) {
    console.error('apple-server-notifications failed:', error.message);
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
}