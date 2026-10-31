import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { compactVerify, importX509 } from 'npm:jose@5.9.6';
import { createHash, X509Certificate } from 'node:crypto';
import { secrets } from 'base44:runtime';
import { requireUser } from '../../shared/auth.ts';
import { grantAccess } from '../../shared/entitlement.ts';

// Turns one App Store purchase into a membership.
//
// The store build hands over the receipt Apple itself signed for the purchase.
// That receipt is checked here, in this function, against Apple's own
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

// Apple Root CA - G3, the certificate every App Store receipt chains to. The
// chain is only trusted when it ends on exactly this certificate.
const APPLE_ROOT_G3_SHA256 = '63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179';

function decodeSegment(segment: string): any {
  const padded = String(segment || '').replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

type Verified = { payload?: Record<string, any>; error?: string; status?: number };

// Reads the receipt the way Apple describes: signature, then chain, then the
// claims it carries.
async function verifyReceipt(jws: string): Promise<Verified> {
  const segments = jws.split('.');
  if (segments.length !== 3) return { error: 'That purchase could not be read', status: 400 };

  let header: any;
  try {
    header = decodeSegment(segments[0]);
  } catch (e) {
    return { error: 'That purchase could not be read', status: 400 };
  }

  const x5c: string[] = Array.isArray(header?.x5c) ? header.x5c : [];
  if (x5c.length < 2) return { error: 'That purchase could not be read', status: 400 };

  let certs: X509Certificate[];
  try {
    certs = x5c.map((entry) => new X509Certificate(Buffer.from(String(entry), 'base64')));
  } catch (e) {
    console.error('App Store receipt carried an unreadable certificate:', e.message);
    return { error: 'That purchase could not be read', status: 400 };
  }

  // Apple signs every store receipt with an ES256 key; anything else is not one.
  if (header.alg !== 'ES256') {
    return { error: 'That purchase could not be read', status: 400 };
  }

  const key = await importX509(certs[0].toString(), 'ES256').catch(() => null);
  if (!key) return { error: 'That purchase could not be read', status: 400 };

  let payload: Record<string, any>;
  try {
    const { payload: raw } = await compactVerify(jws, key);
    payload = JSON.parse(new TextDecoder().decode(raw));
  } catch (e) {
    console.error('App Store receipt signature did not verify:', e.message);
    return { error: 'The signature on this purchase is not Apple’s', status: 400 };
  }

  // Each certificate must be signed by the next one, and the last must be
  // Apple's root — a chain anyone could build fails on that last step.
  for (let i = 0; i < certs.length - 1; i += 1) {
    const signed = certs[i].verify(certs[i + 1].publicKey);
    if (!signed) {
      console.error('App Store receipt chain is broken at', i);
      return { error: 'The signature on this purchase is not Apple’s', status: 400 };
    }
  }
  const root = certs[certs.length - 1];
  const fingerprint = createHash('sha256').update(root.raw).digest('hex');
  if (fingerprint !== APPLE_ROOT_G3_SHA256) {
    console.error('App Store receipt does not chain to Apple Root CA - G3');
    return { error: 'The signature on this purchase is not Apple’s', status: 400 };
  }

  return { payload };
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

    const verified = await verifyReceipt(jws);
    if (verified.error) {
      return Response.json({ active: false, error: verified.error }, { status: verified.status || 400 });
    }
    const transaction = verified.payload || {};

    const bundleId = String(secrets.get('APPLE_BUNDLE_ID') || '').trim();
    if (bundleId && String(transaction.bundleId || '') !== bundleId) {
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