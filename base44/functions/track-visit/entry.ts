// Records who comes to the site and what they do while they are here.
//
// Every screen a browser opens is one PageView row, and the browser itself is
// one Visitor row that grows with each visit. The visitor is recognised by a
// random id it keeps in its own storage — never by an account, because most
// people here never make one. The connection's address is only ever kept as a
// one-way hash, so two browsers on one network can be read together without the
// address itself being stored.
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { locate } from '../../shared/geo.ts';

// Analytics, so a ceiling that clips a very busy shared network costs a missing
// row and nothing else — while the old 900 an hour let one script bury the real
// numbers under a flood of invented visits.
const allow = createRateLimiter(180);
const KINDS = new Set(['page_view', 'analysis', 'signup', 'signin', 'checkout']);

// One screen, reported once. A retried request, a re-render or a script
// replaying the same body used to file another row and bump the counter, so the
// numbers could be inflated without a single real visit.
const DUPLICATE_WINDOW_MS = 60 * 1000;

function deviceOf(ua: string): string {
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua))) return 'tablet';
  if (/Mobi|iPhone|iPod|Android|Windows Phone/i.test(ua)) return 'mobile';
  return 'desktop';
}

function browserOf(ua: string): string {
  if (/Edg\//.test(ua)) return 'Edge';
  if (/OPR\/|Opera/.test(ua)) return 'Opera';
  if (/SamsungBrowser/.test(ua)) return 'Samsung Internet';
  if (/Firefox\//.test(ua)) return 'Firefox';
  if (/Chrome\//.test(ua)) return 'Chrome';
  if (/Safari\//.test(ua)) return 'Safari';
  return 'Other';
}

function osOf(ua: string): string {
  if (/iPhone|iPad|iPod/.test(ua)) return 'iOS';
  if (/Android/.test(ua)) return 'Android';
  if (/Mac OS X/.test(ua)) return 'macOS';
  if (/Windows/.test(ua)) return 'Windows';
  if (/Linux/.test(ua)) return 'Linux';
  return 'Other';
}

async function hashIp(ip: string): Promise<string> {
  // The same recipe the analyser uses to file a visitor's free analyses, so the
  // message a visitor typed attaches to the visit it belongs to.
  const bytes = new TextEncoder().encode(`guest-analysis:${ip}`);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default async function (req: Request): Promise<Response> {
  try {
    const ip = getClientIP(req);
    if (!allow(ip)) return Response.json({ ok: false, error: 'Too many requests' }, { status: 429 });

    const body = await req.json().catch(() => ({}));
    const key = typeof body.key === 'string' ? body.key.trim() : '';
    if (!/^[a-z0-9]{8,64}$/i.test(key)) {
      return Response.json({ error: 'key is required' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));

    const kindRaw = typeof body.kind === 'string' ? body.kind : 'page_view';
    const kind = KINDS.has(kindRaw) ? kindRaw : 'page_view';
    // The screen alone: an ad's query string is kept in its own campaign fields.
    const rawPath = typeof body.path === 'string' && body.path.trim() ? body.path.trim() : '/';
    const path = rawPath.split('?')[0].split('#')[0].slice(0, 300) || '/';
    const title = typeof body.title === 'string' ? body.title.slice(0, 200) : '';
    const referrer = typeof body.referrer === 'string' ? body.referrer.slice(0, 500) : '';
    const sessionKey = typeof body.session === 'string' ? body.session.slice(0, 64) : '';
    const preview = body.preview === true;
    const email = user?.email || '';
    const now = new Date().toISOString();

    // The runtime strips the user-agent header, so the browser names itself.
    const ua = ((typeof body.ua === 'string' && body.ua) || req.headers.get('user-agent') || '').slice(0, 300);
    const device = deviceOf(ua);
    const browser = browserOf(ua);
    const os = osOf(ua);
    // Where the visitor really is, read from the address the request came from.
    // The edge's own country header describes the hop that reached the platform
    // rather than the person, which is why everyone used to be filed in the US.
    const geo = await locate(ip);
    const country = geo?.country || '';
    const region = geo?.region || '';
    const city = geo?.city || '';

    const service = base44.asServiceRole.entities;
    // The same screen inside a minute is the same view, not a second one. Read
    // from the records themselves rather than kept in memory: each request can be
    // answered by a different instance, and a map held in one of them never sees
    // what another has already written — which is why a replayed body filed a
    // second row.
    const since = new Date(Date.now() - DUPLICATE_WINDOW_MS).toISOString();
    const earlier = await service.PageView.filter(
      { visitor_key: key, session_key: sessionKey, kind, path, created_date: { $gte: since } },
      { limit: 1 },
    ).catch(() => null);
    const duplicate = (earlier?.items?.length || 0) > 0;
    const page = await service.Visitor.filter({ key }, { limit: 1 });
    const seen = page?.items?.[0] || null;

    if (seen) {
      const patch: Record<string, unknown> = {
        last_seen: now,
        last_path: path,
        pageviews: (seen.pageviews || 0) + (kind === 'page_view' && !duplicate ? 1 : 0),
        sessions: (seen.sessions || 0) + (body.newSession === true ? 1 : 0),
        preview,
      };
      if (email && seen.user_email !== email) patch.user_email = email;
      // Kept current rather than filled once: a visitor filed in the wrong place
      // before the address lookup existed is put right on their next visit.
      if (country && seen.country !== country) patch.country = country;
      if (region && seen.region !== region) patch.region = region;
      if (city && seen.city !== city) patch.city = city;
      await service.Visitor.update(seen.id, patch);
    } else {
      await service.Visitor.create({
        key,
        ip_hash: await hashIp(ip),
        first_seen: now,
        last_seen: now,
        pageviews: kind === 'page_view' ? 1 : 0,
        sessions: 1,
        country,
        region,
        city,
        device,
        browser,
        os,
        landing_path: path,
        last_path: path,
        referrer,
        source: typeof body.source === 'string' ? body.source.slice(0, 120) : '',
        medium: typeof body.medium === 'string' ? body.medium.slice(0, 120) : '',
        campaign: typeof body.campaign === 'string' ? body.campaign.slice(0, 120) : '',
        user_email: email,
        preview,
      });
    }

    if (!duplicate) {
      await service.PageView.create({
        visitor_key: key,
        session_key: sessionKey,
        kind,
        path,
        title,
        referrer,
        country,
        city,
        device,
        browser,
        os,
        user_email: email,
        preview,
      });
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error('track-visit failed', error?.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}