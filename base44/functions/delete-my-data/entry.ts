import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Deleting part of an account's data without deleting the account itself.
//
// The member is always resolved from the session and every deletion is scoped
// to that id — the request body can only ever choose which categories go, never
// whose records are touched.

const SCOPES = ['analyses', 'readings', 'birth_details', 'community'];

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);

    let user = null;
    try { user = await base44.auth.me(); } catch { /* anonymous caller */ }
    if (!user?.id) return Response.json({ error: 'Not signed in' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const requested = Array.isArray(body?.scopes)
      ? body.scopes.filter((scope) => SCOPES.includes(scope))
      : [];
    if (!requested.length) return Response.json({ error: 'Choose what to delete' }, { status: 400 });

    const userId = user.id;
    const store = base44.asServiceRole.entities;
    const removed: Record<string, number> = {};

    const purge = async (label: string, remover: any, query: Record<string, string>) => {
      try {
        const res = await remover.deleteMany(query);
        removed[label] = (removed[label] || 0) + (res?.deleted ?? res?.count ?? 0);
      } catch (error) {
        // One stuck table must not stop the rest of the request.
        console.error(`delete-my-data: ${label} cleanup failed:`, error.message);
      }
    };

    if (requested.includes('analyses')) {
      await purge('analyses', store.Analysis, { created_by_id: userId });
    }

    if (requested.includes('readings')) {
      await purge('readings', store.TarotReading, { created_by_id: userId });
      // Daily briefs are written by the server on the member's behalf, so their
      // owner is the user_id field rather than the record's creator.
      await purge('dailies', store.DailyBrief, { user_id: userId });
    }

    if (requested.includes('community')) {
      await purge('threads', store.Thread, { created_by_id: userId });
      await purge('replies', store.Reply, { created_by_id: userId });
      await purge('messages', store.DirectMessage, { created_by_id: userId });
      await purge('notifications', store.Notification, { user_id: userId });
    }

    if (requested.includes('birth_details')) {
      try {
        await store.User.update(userId, {
          birth_date: '',
          birth_time: '',
          birth_place: '',
          birth_lat: null,
          birth_lon: null,
          birth_timezone: '',
        });
        removed.birth_details = 1;
      } catch (error) {
        console.error('delete-my-data: birth details cleanup failed:', error.message);
      }
    }

    return Response.json({ deleted: true, removed });
  } catch (error) {
    console.error('delete-my-data error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}