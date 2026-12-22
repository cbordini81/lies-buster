import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requireUser } from '../../shared/auth.ts';

// Owner-only: puts an address on the permanent block list and, when an account
// already exists for it, removes that account straight away so the member is
// signed out now rather than at their next visit.
//
// `unblock: true` takes the address back off the list. It never restores the
// removed account — the member simply becomes able to sign up again.
//
// Body: { email: string, reason?: string, unblock?: boolean }
// Response: { blocked: boolean, removed: number }

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const email = String(body.email || '').trim().toLowerCase();
    const reason = String(body.reason || '').trim();
    if (!email || !email.includes('@')) {
      return Response.json({ error: 'Enter a valid email address.' }, { status: 400 });
    }

    const existing = await base44.asServiceRole.entities.BlockedEmail.filter({ email }, { limit: 1 });
    const record = existing?.items?.[0];

    if (body.unblock) {
      if (record) await base44.asServiceRole.entities.BlockedEmail.delete(record.id);
      return Response.json({ blocked: false, removed: 0 });
    }

    if (!record) {
      await base44.asServiceRole.entities.BlockedEmail.create({
        email,
        reason,
        blocked_by: user.email,
      });
    }

    // The account itself: a soft-deleted member who signs in again would get a
    // fresh user record, which is why the block list is the real lock.
    let removed = 0;
    const matches = await base44.asServiceRole.entities.User.filter({ email }).catch(() => []);
    for (const match of matches || []) {
      try {
        await base44.asServiceRole.entities.User.delete(match.id);
        removed += 1;
      } catch (err) {
        console.error('block-email: could not remove user', match.id, err?.message);
      }
    }

    return Response.json({ blocked: true, removed });
  } catch (error) {
    console.error('block-email error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}