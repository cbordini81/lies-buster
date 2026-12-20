import { secrets } from 'base44:runtime';

// Google Play — the Play side of in-app purchase.
//
// Apple hands the app a receipt it signed itself, so the purchase check can
// verify it without asking anyone. Play works the other way round: the Android
// build only holds an opaque purchase token, and Google is the only authority
// on whether that token is real, paid for and still running. So the token is
// exchanged here for Google's own record of the subscription, using a service
// account that has been given read access to this app in Play Console.
//
// Nothing in this file decides access. It reads Google's answer and hands it
// back; the purchase check makes the decision and writes the membership.

const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API_BASE = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher';

// The app's Play package name. This is a public identifier — the one the Android
// build itself declares — not a credential, so it is kept here rather than in a
// secret that would have to be filled in before a purchase could be checked.
export const PLAY_PACKAGE = 'com.liesbuster.app';

// The service account is the only credential Play needs: with it nothing can be
// looked up at Google, so a purchase check refuses rather than guessing.
// The key may be stored under either name — the original secret, or the one
// added later on the Secrets page — so both are read. The first one that is
// actually a service account file wins; a value that is not the key file never
// counts as configured, because with a stub in place the purchase check would
// report a failed verification instead of saying Play is not set up yet.
function serviceAccount(): Record<string, any> | null {
  const candidates = [
    String(secrets.get('google-play-billing') || '').trim(),
    String(secrets.get('GOOGLE_PLAY_SERVICE_ACCOUNT_JSON') || '').trim(),
    String(secrets.get('GOOGLE_PLAY_SERVICE_ACCOUNT') || '').trim(),
  ];
  for (const raw of candidates) {
    if (!raw) continue;
    try {
      const account = JSON.parse(raw);
      if (account && account.client_email && account.private_key) return account;
    } catch (e) {
      // Not the key file under this name; the next name is tried.
    }
  }
  return null;
}

export function playConfigured() {
  return !!serviceAccount();
}

function packageName() {
  return PLAY_PACKAGE;
}

// The plans this app sells on Play. The same identifiers are used in Play
// Console and in STORE_PRODUCTS in src/lib/iap.js.
export const PLAY_PRODUCTS: Record<string, string> = {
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

// Reads Google's record of a subscription into the facts access depends on:
// which of our plans it carries, whether it is still allowed to run, and when
// the paid period ends. Shared by the purchase check and the renewal notices,
// so the two can never disagree about the same subscription.
export function readSubscription(subscription: Record<string, unknown>) {
  const state = String((subscription as any)?.subscriptionState || '');
  const lines = Array.isArray((subscription as any)?.lineItems)
    ? (subscription as any).lineItems
    : [];
  const ours = lines.filter((item: any) => PLAY_PRODUCTS[String(item?.productId || '')]);
  const expiresAt = ours.reduce(
    (latest: number, item: any) => Math.max(latest, Date.parse(String(item?.expiryTime || '')) || 0),
    0
  );
  return {
    state,
    allowedState: ALLOWED_STATES.has(state),
    // Play reports a purchase that is still being paid for — a slow card, a
    // bank confirmation, cash in some countries — as PENDING. It is not a
    // failed purchase and must not be reported as one.
    pending: state === 'SUBSCRIPTION_STATE_PENDING',
    // A licence-tester purchase is not money: it must never open a membership
    // to anybody but the owner checking the shop.
    purchaseType: String((subscription as any)?.purchaseType || ''),
    orderId: String((subscription as any)?.latestOrderId || ''),
    // The account the purchase was made under, as Play recorded it. This is the
    // only thing that ties a token to the person who paid for it.
    obfuscatedAccountId: String(
      (subscription as any)?.externalAccountIdentifiers?.obfuscatedExternalAccountId || ''
    ),
    productId: ours.length ? String(ours[0].productId) : '',
    plan: ours.length ? PLAY_PRODUCTS[String(ours[0].productId)] : '',
    expiresAt,
  };
}

// The value the Android shell writes onto a purchase, so the token can be tied
// to the member who paid for it. It is a one-way hash of the account id: Play
// requires the id to be obfuscated and forbids anything personal in it, and a
// hash can be checked without the account id ever leaving this app. The same
// hash is computed in src/lib/iap.js — the two must stay identical, or every
// purchase would look like somebody else's.
export async function playAccountId(userId) {
  const digest = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(String(userId))
  );
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

function base64Url(input) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToBytes(pem) {
  const body = String(pem).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

// Google's access tokens last an hour and this runtime may reuse a warm worker,
// so the token is kept between calls until it is nearly spent.
let tokenCache = { value: '', expiresAt: 0, scope: '' };

async function accessToken(scope = SCOPE) {
  if (tokenCache.value && tokenCache.scope === scope && tokenCache.expiresAt > Date.now() + 60000) {
    return { token: tokenCache.value };
  }

  const account = serviceAccount();
  if (!account) {
    console.error('Play service account is missing or unreadable');
    return { error: 'Google Play service account is unreadable' };
  }

  const email = String(account.client_email || '');
  const privateKey = String(account.private_key || '');

  try {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claims = base64Url(
      JSON.stringify({ iss: email, scope, aud: TOKEN_URL, iat: issuedAt, exp: issuedAt + 3600 })
    );
    const unsigned = `${header}.${claims}`;
    const key = await crypto.subtle.importKey(
      'pkcs8',
      pemToBytes(privateKey),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      key,
      new TextEncoder().encode(unsigned)
    );
    const assertion = `${unsigned}.${base64Url(new Uint8Array(signature))}`;

    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || !(data as any)?.access_token) {
      console.error('Play token request failed:', response.status, (data as any)?.error || '');
      return { error: 'Google Play sign-in failed' };
    }
    const seconds = Number((data as any).expires_in || 3600);
    tokenCache = {
      value: String((data as any).access_token),
      expiresAt: Date.now() + seconds * 1000,
      scope,
    };
    return { token: tokenCache.value };
  } catch (e) {
    console.error('Play token error:', e.message);
    return { error: 'Google Play sign-in failed' };
  }
}

// The same service-account sign-in, for the one-off call that has to reach a
// different Google API than the Play one.
export async function googleAccessToken(scope) {
  return accessToken(scope);
}

// Google's record of one subscription: its state, the plans on it, when each
// line's paid period ends, and whether it has been acknowledged yet.
export async function getSubscription(purchaseToken) {
  const access = await accessToken();
  if (access.error) return { error: access.error };

  const url = `${API_BASE}/${encodeURIComponent(packageName())}/purchases/subscriptionsv2/tokens/${encodeURIComponent(purchaseToken)}`;
  try {
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${access.token}` },
      signal: AbortSignal.timeout(15000),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      console.error('Play subscription lookup failed:', response.status, (data as any)?.error?.message || '');
      return { error: (data as any)?.error?.message || 'Google Play refused the purchase' };
    }
    return { subscription: data };
  } catch (e) {
    console.error('Play subscription lookup error:', e.message);
    return { error: 'Google Play could not be reached' };
  }
}

// Asks Google whether a purchase has really been voided — refunded, charged
// back or cancelled. A Play notice is not proof on its own: anyone can post to
// the notice endpoint, so a refund is only acted on when Google's own
// voided-purchase log carries this token. Returns { voided: true|false }, or
// { error } when Google could not be asked at all — which is never treated as a
// void, because a member must not lose their account on a guess.
const DAY_MS = 24 * 60 * 60 * 1000;

export async function findVoidedPurchase(purchaseToken, days = 30) {
  const access = await accessToken();
  if (access.error) return { error: access.error };

  const startTime = String(Date.now() - days * DAY_MS);
  let page = '';
  // A month of voids is a handful of rows for this app; the page cap only stops
  // a runaway loop if Google keeps handing back a next page.
  for (let pageCount = 0; pageCount < 5; pageCount += 1) {
    const params = new URLSearchParams({ startTime, maxResults: '100' });
    if (page) params.set('token', page);
    const url = `${API_BASE}/${encodeURIComponent(packageName())}/purchases/voidedpurchases?${params.toString()}`;
    try {
      const response = await fetch(url, {
        headers: { Authorization: `Bearer ${access.token}` },
        signal: AbortSignal.timeout(15000),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        console.error('Play voided-purchase lookup failed:', response.status, (data as any)?.error?.message || '');
        return { error: 'Google Play refused the voided-purchase lookup' };
      }
      const rows = Array.isArray((data as any)?.voidedPurchases) ? (data as any).voidedPurchases : [];
      if (rows.some((row: any) => String(row?.purchaseToken || '') === purchaseToken)) {
        return { voided: true };
      }
      page = String((data as any)?.tokenPagination?.nextPageToken || '');
      if (!page) break;
    } catch (e) {
      console.error('Play voided-purchase lookup error:', e.message);
      return { error: 'Google Play could not be reached' };
    }
  }
  return { voided: false };
}

// Play refunds any subscription left unacknowledged for three days, so the
// purchase check acknowledges it once the membership is safely written.
export async function acknowledgeSubscription(productId, purchaseToken) {
  const access = await accessToken();
  if (access.error) return { error: access.error };

  const url = `${API_BASE}/${encodeURIComponent(packageName())}/purchases/subscriptions/${encodeURIComponent(productId)}/tokens/${encodeURIComponent(purchaseToken)}:acknowledge`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${access.token}`,
        'Content-Type': 'application/json',
      },
      body: '{}',
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) {
      const data = await response.json().catch(() => ({}));
      return { error: (data as any)?.error?.message || `acknowledge failed (${response.status})` };
    }
    return { ok: true };
  } catch (e) {
    return { error: e.message };
  }
}