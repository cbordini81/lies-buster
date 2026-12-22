import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Writes one row per address that ever creates an account, called by the
// "Before Signup" workflow before the account exists.
//
// The app's own user list is not a record of signups: a member who closes their
// account disappears from it completely, and their trial history alone does not
// say who they were. This row outlives the account, so the owner can always see
// everyone who has ever signed up, including people who later cancelled.
//
// Body: { email: string, source?: string }
// Response: { ok: true, email: string, first: boolean }

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    // Only the signup workflow (which runs as the app owner) may call this.
    const caller = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!caller) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (caller.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    if (!email || !email.includes('@')) {
      return Response.json({ error: 'A valid email is required' }, { status: 400 });
    }

    const found = await base44.asServiceRole.entities.Signup.filter({ email }, { limit: 1 });
    const row = found?.items?.[0];
    const now = new Date().toISOString();

    if (row) {
      // Signing up again means the account is coming back, so the closure mark
      // is cleared while the count of past closures is kept.
      await base44.asServiceRole.entities.Signup.update(row.id, {
        last_seen: now,
        attempts: (row.attempts || 1) + 1,
        deleted_at: null,
      });
      return Response.json({ ok: true, created: false });
    }

    await base44.asServiceRole.entities.Signup.create({
      email,
      first_seen: now,
      last_seen: now,
      attempts: 1,
    });
    return Response.json({ ok: true, created: true });
  } catch (error) {
    console.error('record-signup error:', error);
    // Never let logging stand between someone and their account.
    return Response.json({ ok: false }, { status: 200 });
  }
}