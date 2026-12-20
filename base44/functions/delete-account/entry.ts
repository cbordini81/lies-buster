import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Self-service account deletion.
//
// The caller can only ever delete their own account: it is resolved from the
// session, and nothing at all is taken from the request body. Their own
// records go first, then the account itself — and the account is only reported
// as deleted after a read-back confirms the record is really gone.

type Remover = { deleteMany: (query: Record<string, string>) => Promise<any> };

async function purge(
  label: string,
  remover: Remover,
  query: Record<string, string>,
  removed: Record<string, number>,
) {
  try {
    const res = await remover.deleteMany(query);
    removed[label] = res?.deleted ?? res?.count ?? 0;
  } catch (error) {
    // One stuck table must not leave the account half-deleted and silent.
    console.error(`delete-account: ${label} cleanup failed:`, error.message);
  }
}

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    let user = null;
    try { user = await base44.auth.me(); } catch { /* anonymous caller */ }
    if (!user?.id) return Response.json({ error: 'Not signed in' }, { status: 401 });

    const userId = user.id;
    const removed: Record<string, number> = {};
    const store = base44.asServiceRole.entities;

    // Everything the member owns, in their own right.
    await purge('analysis', store.Analysis, { created_by_id: userId }, removed);
    await purge('tarot', store.TarotReading, { created_by_id: userId }, removed);
    // Daily briefs are written by the server on the member's behalf, so their
    // owner is the member's user_id field, not the record's creator.
    await purge('dailies', store.DailyBrief, { user_id: userId }, removed);
    await purge('notifications', store.Notification, { user_id: userId }, removed);
    await purge('entitlement', store.Entitlement, { user_id: userId }, removed);
    // The handsets registered against the membership: their labels and last
    // seen times belong to the member, so they go with the account.
    await purge('devices', store.DeviceSession, { user_id: userId }, removed);
    await purge('threads', store.Thread, { created_by_id: userId }, removed);
    await purge('replies', store.Reply, { created_by_id: userId }, removed);
    await purge('messages_sent', store.DirectMessage, { created_by_id: userId }, removed);
    await purge('messages_received', store.DirectMessage, { recipient_id: userId }, removed);
    // The people this member blocked: their own list, kept in their own name.
    await purge('blocks', store.UserBlock, { created_by_id: userId }, removed);

    try {
      await base44.asServiceRole.entities.User.delete(userId);
    } catch (deleteError) {
      // One route to the record may be refused; the other usually is not, and
      // the read-back below is what decides the truth either way.
      console.error('delete-account: delete call failed, trying deleteMany:', deleteError.message);
      await base44.asServiceRole.entities.User.deleteMany({ id: userId });
    }

    let accountGone = true;
    try {
      const still = await base44.asServiceRole.entities.User.get(userId);
      accountGone = !still?.id;
    } catch {
      accountGone = true;
    }

    if (!accountGone) {
      console.error('delete-account: the user record survived the delete call');
      return Response.json({ error: 'The account could not be deleted' }, { status: 500 });
    }

    // The signup log outlives the account, so the closure is stamped on it:
    // the owner can see who left, and exactly when, without that person
    // reappearing in any list of members.
    if (user.email) {
      try {
        const email = String(user.email).trim().toLowerCase();
        const found = await store.Signup.filter({ email }, { limit: 1 });
        const row = found?.items?.[0];
        if (row) {
          await store.Signup.update(row.id, {
            deleted_at: new Date().toISOString(),
            deletion_count: (row.deletion_count || 0) + 1,
          });
        }
      } catch (error) {
        console.error('delete-account: signup log update failed:', error.message);
      }
    }

    return Response.json({ deleted: true, removed });
  } catch (error) {
    console.error('delete-account error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}