import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { importPKCS8, SignJWT } from 'npm:jose@5.9.6';
import { secrets } from 'base44:runtime';
import { requireUser } from '../../shared/auth.ts';
import { grantAccess } from '../../shared/entitlement.ts';

// Turns one App Store purchase into a membership.
//
// The store build hands over the Apple-signed transaction of a purchase. This
// function looks that transaction up through Apple's App Store Server API with
// the app's own In-App Purchase key, so the answer comes from Apple and never
// from the caller: a made-up or edited transaction id finds nothing, a
// transaction from another app fails the bundle check, and an expired
// subscription grants nothing. Only then is access written, through the same
// service-role path the Stripe and PayPal webhooks use.
//
// Without the four Apple secrets set, the endpoint answers 503 and every
// purchase button stays inert rather than granting anything.

// App Store product id -> plan. Must match the auto-renewable subscriptions in
// App Store Connect and STORE_PRODUCTS in src/lib/iap.js.
const PRODUCT_PLANS: Record<string, string> = {
  'com.liesbuster.premium.weekly': 'weekly',
  'com.liesbuster.premium.monthly': 'monthly',
  'com.liesbuster.premium.yearly': 'yearly',
};

// The JWS payload is read only to learn which transaction to ask Apple about.
// It is never trusted: Apple's answer to the lookup is the authority.
function readPayload(jws: string): Record<string, unknown> {
  const part = String(jws || '').split('.')[1] || '';
  const padded = part.replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

// The .p8 arrives through a secrets field, and a pasted key can carry the
// quotation marks of the surrounding config, literal "\n" sequences, or the
// bare base64 body without its PEM header. Rebuild it into the one form the
// signer accepts so a correctly copied key never fails on formatting.
function normalizePrivateKey(raw: string): string {
  let value = String(raw || '').trim().replace(/^["']|["']$/g, '').trim();
  value = value.replace(/\\n/g, '\n');
  if (!value.includes('-----BEGIN')) {
    const body = value.replace(/\s+/g, '').replace(/-----(BEGIN|END) PRIVATE KEY-----/g, '');
    const wrapped = body.match(/.{1,64}/g)?.join('\n') || body;
    value = '-----BEGIN PRIVATE KEY-----\n' + wrapped + '\n-----END PRIVATE KEY-----';
  }
  return value;
}

// Returns the transaction Apple reports for that id, 'not-found', or null when
// the function is not configured yet.
async function lookUpTransaction(transactionId: string): Promise<any> {
  const issuerId = secrets.get('APPLE_ISSUER_ID');
  const keyId = secrets.get('APPLE_KEY_ID');
  const privateKey = secrets.get('APPLE_PRIVATE_KEY');
  const bundleId = secrets.get('APPLE_BUNDLE_ID');
  if (!issuerId || !keyId || !privateKey || !bundleId) return null;

  // A key that cannot be read means the setup is incomplete, not that the
  // purchase is bad: say so plainly instead of failing like a payment error.
  const normalized = normalizePrivateKey(privateKey);
  const key = await importPKCS8(normalized, 'ES256').catch(() => null);
  if (!key) {
    // Shape only — never the value itself — so a misconfigured key can be
    // diagnosed from the logs without exposing the secret.
    console.error('Apple setup shape:', {
      issuerLength: issuerId.length,
      issuerUuid: /^[0-9a-f-]{36}$/i.test(issuerId.trim()),
      keyIdLength: keyId.trim().length,
      bundleLength: bundleId.trim().length,
      bundleHasDot: bundleId.includes('.'),
    });
    console.error('Apple private key shape:', {
      rawLength: privateKey.length,
      normalizedLength: normalized.length,
      hasBegin: privateKey.includes('BEGIN'),
      hadEscapedNewlines: privateKey.includes('\\n'),
      bodyLength: normalized.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '').length,
      bodyCharset: /^[A-Za-z0-9+/=]+$/.test(normalized.replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '')),
    });
    return 'bad-key';
  }
  const token = await new SignJWT({ bid: bundleId })
    .setProtectedHeader({ alg: 'ES256', kid: keyId, typ: 'JWT' })
    .setIssuer(issuerId)
    .setAudience('appstoreconnect-v1')
    .setIssuedAt()
    .setExpirationTime('5m')
    .sign(key);

  const url = 'https://api.storekit.itunes.apple.com/inApps/v1/transactions/' + encodeURIComponent(transactionId);
  const response = await fetch(url, {
    headers: { Authorization: 'Bearer ' + token },
    signal: AbortSignal.timeout(15000),
  });
  if (response.status === 404) return 'not-found';
  if (!response.ok) throw new Error('App Store answered ' + response.status);
  const data = await response.json().catch(() => ({}));
  if (!data?.signedTransactionInfo) return 'not-found';
  return readPayload(data.signedTransactionInfo);
}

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

    let transactionId = '';
    try {
      transactionId = String(readPayload(jws).transactionId || '');
    } catch (e) {
      transactionId = '';
    }
    if (!transactionId) {
      return Response.json({ active: false, error: 'That purchase could not be read' }, { status: 400 });
    }

    const transaction = await lookUpTransaction(transactionId);
    if (transaction === null) {
      return Response.json({ active: false, error: 'In-app purchase is not set up yet' }, { status: 503 });
    }
    if (transaction === 'bad-key') {
      console.error('Apple private key is not a readable .p8 key');
      return Response.json({ active: false, error: 'The Apple private key saved is not a valid .p8 file' }, { status: 503 });
    }
    if (transaction === 'not-found') {
      return Response.json({ active: false, error: 'Apple does not recognise this purchase' }, { status: 404 });
    }

    if (String(transaction.bundleId || '') !== String(secrets.get('APPLE_BUNDLE_ID') || '')) {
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

    await grantAccess(base44, user.id);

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