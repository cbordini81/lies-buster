import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { getSubscription, readSubscription, playConfigured } from '../../shared/googlePlay.ts';
import { grantAccess, revokeAccess } from '../../shared/entitlement.ts';

// Google Play real-time developer notifications — the Android counterpart of
// apple-server-notifications.
//
// Play renews a subscription itself and tells the app nothing, so without this
// the membership written at purchase would simply run out at the end of the
// first paid period: the member keeps being charged by Google and loses access
// here. Play publishes renewals, cancellations, pauses, expiries and refunds to
// a Pub/Sub topic, which pushes each one at this endpoint.
//
// Nothing in the notice is believed. A notice only says which purchase token to
// look at; the subscription is then re-read from Google, and the membership is
// written from Google's own answer. A forged POST can therefore do no more than
// re-sync a purchase this app already holds: it can never grant access, and it
// cannot name a member, because the member is found from the token on file.

const decodeNotice = (message: Record<string, unknown>) => {
  const data = String((message as any)?.data || '');
  if (!data) return null;
  const binary = atob(data.replace(/-/g, '+').replace(/_/g, '/'));
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return JSON.parse(new TextDecoder().decode(bytes));
};

export default async function (req) {
  try {
    const body = await req.json().catch(() => ({}));
    if (!body?.message) {
      return Response.json({ ok: false, error: 'A Pub/Sub message is required' }, { status: 400 });
    }

    let notice: any;
    try {
      notice = decodeNotice(body.message);
    } catch (e) {
      console.error('Play notice could not be decoded:', e.message);
      return Response.json({ ok: false, error: 'The notice could not be read' }, { status: 400 });
    }
    if (!notice) {
      return Response.json({ ok: false, error: 'The notice was empty' }, { status: 400 });
    }

    // The topic carries notices for every app in the Cloud project; ours is the
    // only one this endpoint acts on.
    const configuredPackage = String(secrets.get('GOOGLE_PLAY_PACKAGE_NAME') || '').trim();
    if (configuredPackage && notice.packageName && String(notice.packageName) !== configuredPackage) {
      return Response.json({ ok: true, ignored: 'other package' });
    }

    // The check Play sends when the endpoint is first connected. Nothing to do.
    if (notice.testNotification) {
      return Response.json({ ok: true, handled: 'test' });
    }

    const subscriptionNotice = notice.subscriptionNotification || null;
    const voided = notice.voidedPurchaseNotification || null;
    const purchaseToken = String(
      subscriptionNotice?.purchaseToken || voided?.purchaseToken || ''
    ).trim();
    if (!purchaseToken) {
      return Response.json({ ok: true, ignored: 'no purchase token' });
    }

    if (!playConfigured()) {
      console.error('Play notice received, but Play is not configured');
      return Response.json({ ok: false, error: 'Google Play is not configured' }, { status: 503 });
    }

    const base44 = createClientFromRequest(req);

    // The member is found from the token recorded at purchase, never from
    // anything the notice carries.
    const found = await base44.asServiceRole.entities.Entitlement.filter(
      { google_purchase_token: purchaseToken },
      { limit: 1 }
    );
    const memberId = found?.items?.[0]?.user_id;
    if (!memberId) {
      // A purchase made before this endpoint existed, or another app's. A 200
      // stops Pub/Sub retrying it for days.
      console.log('Play notice for an untracked purchase');
      return Response.json({ ok: true, ignored: 'unknown purchase' });
    }

    // A refund is taken back at once: Google's subscription record can still
    // read as running for a while after the money has been returned.
    if (voided) {
      await revokeAccess(base44, memberId);
      console.log('Play membership revoked: purchase refunded');
      return Response.json({ ok: true, handled: 'refunded' });
    }

    const checked = await getSubscription(purchaseToken);
    if (checked.error) {
      // Google could not be asked, which is not the same as the subscription
      // ending. Access is left alone and the notice retried: revoking a paying
      // member because of an outage would be far worse than a late update.
      console.error('Play notice could not be checked with Google:', checked.error);
      return Response.json({ ok: false, error: 'Google Play could not be reached' }, { status: 500 });
    }

    const read = readSubscription(checked.subscription || {});
    const type = String(subscriptionNotice?.notificationType ?? '');
    const running = read.allowedState && read.expiresAt > Date.now();

    if (!running) {
      await revokeAccess(base44, memberId);
      console.log('Play membership ended:', { type, state: read.state });
      return Response.json({ ok: true, handled: 'revoked', state: read.state });
    }

    // Every renewal lands here: Google's new expiry is written straight through,
    // which is what keeps the member in after the first paid period ends. A
    // cancellation also lands here while its paid period is still running, and
    // correctly changes nothing.
    await grantAccess(base44, memberId, {
      google_purchase_token: purchaseToken,
      google_expires_date: new Date(read.expiresAt).toISOString(),
    });
    return Response.json({
      ok: true,
      handled: 'granted',
      type,
      state: read.state,
      expires_date: new Date(read.expiresAt).toISOString(),
    });
  } catch (error) {
    console.error('google-play-notifications failed:', error.message);
    return Response.json({ ok: false, error: error.message }, { status: 500 });
  }
}