import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

// Hands the owner's own device back its visitor allowance, so the visitor
// experience — the three free analyses, the expert opinion on a visitor's
// result, and the three free daily briefs — can be tested from the start
// whenever it is needed.
//
// The allowance belongs to the device, not to the browser: the free analyses a
// phone has spent are filed under a hash of that phone's own facts, which is why
// clearing the browser, signing out, or deleting and reinstalling the app never
// earns a fresh one. This is the one door back, and it is the owner's alone —
// admin only, and it only ever touches the records of the keys the calling
// browser sends for itself.
async function hashKey(seed: string): Promise<string> {
  const bytes = new TextEncoder().encode(seed);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const clean = (value: any) =>
      typeof value === 'string' && /^[a-z0-9]{8,64}$/i.test(value.trim()) ? value.trim() : '';

    const deviceKey = clean(body?.device_key);
    const legacyKey = clean(body?.device_key_legacy);
    const visitorKey = clean(body?.visitor_key);
    if (!deviceKey && !visitorKey) {
      return Response.json({ error: 'This browser could not be identified' }, { status: 400 });
    }

    // Every key this device is counted under, exactly as the analyser and the
    // daily brief file it: the device as it is recognised now, the device as it
    // was recognised before, and the browser's own id as the last fallback.
    const seeds: string[] = [];
    if (deviceKey) seeds.push(`guest-device:${deviceKey}`);
    if (legacyKey) seeds.push(`guest-device:${legacyKey}`);
    if (visitorKey) seeds.push(`guest-browser:${visitorKey}`);
    const keys = [...new Set(await Promise.all(seeds.map((seed) => hashKey(seed))))];

    let analyses = 0;
    let briefs = 0;
    for (const key of keys) {
      const [usedAnalyses, usedBriefs] = await Promise.all([
        base44.asServiceRole.entities.GuestUsage.count({ key }),
        base44.asServiceRole.entities.GuestDaily.count({ key }),
      ]);
      analyses += usedAnalyses || 0;
      briefs += usedBriefs || 0;
      if (usedAnalyses) await base44.asServiceRole.entities.GuestUsage.deleteMany({ key });
      if (usedBriefs) await base44.asServiceRole.entities.GuestDaily.deleteMany({ key });
    }

    console.log('reset-guest-allowance: cleared', { analyses, briefs, keys: keys.length });

    return Response.json({ cleared_analyses: analyses, cleared_briefs: briefs });
  } catch (error) {
    console.error('reset-guest-allowance error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}