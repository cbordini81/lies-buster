// Reading anything Apple signed.
//
// Both halves of the App Store membership check consume an Apple-signed JWS:
// the purchase itself, handed over by the store build, and the server
// notifications Apple POSTs when a subscription renews, lapses or is refunded.
// The same three checks prove either one is genuinely Apple's:
//
//   1. The signature verifies against the leaf certificate in the JWS header.
//   2. Every certificate in the header chains to the next one.
//   3. The chain ends on Apple Root CA - G3, pinned by fingerprint below.
//
// A made-up or edited payload fails at step 1, and a chain anyone could build
// fails at step 3. No App Store Server API key is involved.
import { compactVerify, importX509 } from 'npm:jose@5.9.6';
import { createHash, X509Certificate } from 'node:crypto';

// Apple Root CA - G3, the certificate every App Store receipt and notification
// chains to. The chain is only trusted when it ends on exactly this certificate.
export const APPLE_ROOT_G3_SHA256 =
  '63343abfb89a6a03ebb57e9b3f5fa7be7c4f5c756f3017b3a8c488c3653e9179';

// The token that ties an App Store purchase to the member who made it.
//
// StoreKit stamps `appAccountToken` onto a transaction when the app passes one
// as the sheet opens, and Apple signs it into the receipt that comes back. The
// value is derived from the member's own id — the same way the Play path
// derives its hash — so nothing has to be stored and it is identical on every
// device that member signs in on. src/lib/iap.js builds the very same value
// from the very same id.
export function appleAccountToken(userId: string): string {
  const chars = createHash('sha256')
    .update(String(userId))
    .digest('hex')
    .slice(0, 32)
    .split('');
  // A UUID, which is what StoreKit accepts: version 4 and the RFC 4122 variant.
  chars[12] = '4';
  chars[16] = '8';
  const joined = chars.join('');
  return `${joined.slice(0, 8)}-${joined.slice(8, 12)}-${joined.slice(12, 16)}-${joined.slice(16, 20)}-${joined.slice(20, 32)}`;
}

function decodeSegment(segment: string): any {
  const padded = String(segment || '').replace(/-/g, '+').replace(/_/g, '/');
  const binary = atob(padded + '='.repeat((4 - (padded.length % 4)) % 4));
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export type AppleJws = { payload?: Record<string, any>; error?: string };

// Returns the payload only when the whole chain proves Apple signed it.
export async function verifyAppleJws(jws: string): Promise<AppleJws> {
  const segments = String(jws || '').split('.');
  if (segments.length !== 3) return { error: 'That could not be read' };

  let header: any;
  try {
    header = decodeSegment(segments[0]);
  } catch (e) {
    return { error: 'That could not be read' };
  }

  const x5c: string[] = Array.isArray(header?.x5c) ? header.x5c : [];
  if (x5c.length < 2) return { error: 'That could not be read' };

  // Apple signs App Store payloads with an ES256 key; anything else is not one.
  if (header.alg !== 'ES256') return { error: 'That could not be read' };

  let certs: X509Certificate[];
  try {
    certs = x5c.map((entry) => new X509Certificate(Buffer.from(String(entry), 'base64')));
  } catch (e) {
    console.error('Apple payload carried an unreadable certificate:', e.message);
    return { error: 'That could not be read' };
  }

  const key = await importX509(certs[0].toString(), 'ES256').catch(() => null);
  if (!key) return { error: 'That could not be read' };

  let payload: Record<string, any>;
  try {
    const { payload: raw } = await compactVerify(jws, key);
    payload = JSON.parse(new TextDecoder().decode(raw));
  } catch (e) {
    console.error('Apple signature did not verify:', e.message);
    return { error: 'The signature on this payload is not Apple’s' };
  }

  // Each certificate must be signed by the next one, and the last must be
  // Apple's root — a chain anyone could build fails on that last step.
  for (let i = 0; i < certs.length - 1; i += 1) {
    if (!certs[i].verify(certs[i + 1].publicKey)) {
      console.error('Apple payload chain is broken at', i);
      return { error: 'The signature on this payload is not Apple’s' };
    }
  }
  const root = certs[certs.length - 1];
  const fingerprint = createHash('sha256').update(root.raw).digest('hex');
  if (fingerprint !== APPLE_ROOT_G3_SHA256) {
    console.error('Apple payload does not chain to Apple Root CA - G3');
    return { error: 'The signature on this payload is not Apple’s' };
  }

  return { payload };
}