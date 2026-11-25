import { secrets } from 'base44:runtime';

// Temporary diagnostic: asks Google, in one call, exactly why a Play purchase
// cannot be looked up. Removed once the answer is known.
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

export default async function () {
  const names = ['google-play-billing', 'GOOGLE_PLAY_SERVICE_ACCOUNT_JSON', 'GOOGLE_PLAY_SERVICE_ACCOUNT'];
  const found: any[] = [];
  let account: any = null;
  let used = '';

  for (const name of names) {
    const raw = String(secrets.get(name) || '').trim();
    if (!raw) {
      found.push({ name, present: false });
      continue;
    }
    try {
      const parsed = JSON.parse(raw);
      const ok = !!(parsed.client_email && parsed.private_key);
      found.push({
        name,
        present: true,
        parses: true,
        is_service_account: ok,
        project_id: parsed.project_id || null,
        chars: raw.length,
      });
      if (ok && !account) {
        account = parsed;
        used = name;
      }
    } catch (e) {
      found.push({ name, present: true, parses: false, chars: raw.length });
    }
  }

  if (!account) return Response.json({ found, error: 'No usable service-account key is stored' });

  const result: any = { found, used, project_id: account.project_id || null };

  // 1. Can this key sign in at all?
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
    else result.token_error = { status: response.status, error: data?.error || null, description: data?.error_description || null };
  } catch (e) {
    result.token_error = { message: e.message };
  }
  result.token_ok = !!token;

  if (token) {
    // 2. Is the Play API reachable with this key? A rejected dummy token means
    // the API answered; the disabled-API message means it never got that far.
    const r = await fetch(`${API}/${PKG}/purchases/subscriptionsv2/tokens/diagnostic-dummy-token`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const body = await r.json().catch(() => ({}));
    result.play_api_status = r.status;
    result.play_api_message = body?.error?.message || null;
    result.play_api_reason = body?.error?.errors?.[0]?.reason || null;

    // 3. Is the Android Publisher API switched on for the key's own project?
    const su = await fetch(
      `https://serviceusage.googleapis.com/v1/projects/${account.project_id}/services/androidpublisher.googleapis.com`,
      { headers: { Authorization: `Bearer ${token}` } }
    );
    const sub = await su.json().catch(() => ({}));
    result.serviceusage_status = su.status;
    result.api_state = sub?.state || null;
    result.serviceusage_message = sub?.error?.message || null;
  }

  return Response.json(result);
}