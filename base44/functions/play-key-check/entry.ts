import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';
import { requireUser } from '../../shared/auth.ts';

// Owner-only diagnostic: asks Google, in one call, exactly why a Play purchase
// cannot be looked up. It reports which secret holds the key, the cloud project
// and Google's own error text, so it is gated like the app's other owner tools:
// the caller must be a signed-in admin, checked before any secret is read.
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const API = 'https://androidpublisher.googleapis.com/androidpublisher/v3/applications';
const SCOPE = 'https://www.googleapis.com/auth/androidpublisher https://www.googleapis.com/auth/cloud-platform';
const PKG = 'com.liesbuster.app';

function base64Url(input: Uint8Array | string) {
  const bytes = typeof input === 'string' ? new TextEncoder().encode(input) : input;
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function pemToBytes(pem: string) {
  const body = String(pem).replace(/-----[^-]+-----/g, '').replace(/\s+/g, '');
  const binary = atob(body);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export default async function (req) {
  const base44 = createClientFromRequest(req);
  const user = await requireUser(base44);
  if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
  if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

  const names = ['google-play-billing', 'GOOGLE_PLAY_SERVICE_ACCOUNT_JSON', 'GOOGLE_PLAY_SERVICE_ACCOUNT'];
  let account: any = null;
  let used = '';

  for (const name of names) {
    const raw = String(secrets.get(name) || '').trim();
    if (!raw) continue;
    try {
      const parsed = JSON.parse(raw);
      if (parsed.client_email && parsed.private_key && !account) {
        account = parsed;
        used = name;
      }
    } catch (e) {
      // not a key file under this name
    }
  }

  if (!account) return Response.json({ error: 'No usable service-account key is stored' });

  const result: any = { used, project_id: account.project_id || null };

  let token = '';
  try {
    const issuedAt = Math.floor(Date.now() / 1000);
    const header = base64Url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
    const claims = base64Url(JSON.stringify({
      iss: account.client_email,
      scope: SCOPE,
      aud: TOKEN_URL,
      iat: issuedAt,
      exp: issuedAt + 3600,
    }));
    const unsigned = `${header}.${claims}`;
    const key = await crypto.subtle.importKey(
      'pkcs8',
      pemToBytes(account.private_key),
      { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const signature = await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, new TextEncoder().encode(unsigned));
    const assertion = `${unsigned}.${base64Url(new Uint8Array(signature))}`;
    const response = await fetch(TOKEN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
        assertion,
      }).toString(),
    });
    const data = await response.json().catch(() => ({}));
    if (data?.access_token) token = data.access_token;
    else result.token_error = data?.error || 'sign-in refused';
  } catch (e) {
    result.token_error = e.message;
  }
  result.token_ok = !!token;

  if (token) {
    // A rejected dummy token means the API answered: the gate is open.
    const r = await fetch(`${API}/${PKG}/purchases/subscriptionsv2/tokens/diagnostic-dummy-token`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await r.json().catch(() => ({}));
    result.play_api_status = r.status;
    result.play_api_message = body?.error?.message || null;
    result.play_api_reason = body?.error?.errors?.[0]?.reason || null;

    // Can this key switch the API on for its own project? Almost certainly not
    // — but trying answers the question instead of assuming it.
    const projectNumber = String(result.project_id || '');
    const enable = await fetch(
      `https://serviceusage.googleapis.com/v1/projects/${projectNumber}/services/androidpublisher.googleapis.com:enable`,
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({}),
      }
    );
    const enableBody = await enable.json().catch(() => ({}));
    result.enable_attempt_status = enable.status;
    result.enable_attempt_message = enableBody?.error?.message || null;
  }

  return Response.json(result);
}