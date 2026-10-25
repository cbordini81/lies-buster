import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { resolveUserIdByEmail, setAllFeatures } from '../../shared/entitlement.ts';
import { requireUser } from '../../shared/auth.ts';

// Owner-only switch for the analysis-count features. The caller must be an
// admin; the grant is stored on the target member's Entitlement record (whose
// writes are admin-only), so it never changes their role or their billing.
//
// Body: { email: string, grant: boolean }
// Response: { ok, email, user_id, all_features }
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const body = await req.json().catch(() => ({}));
    const email = String(body?.email || '').trim();
    const grant = body?.grant === true;
    if (!email) return Response.json({ error: 'A member email is required.' }, { status: 400 });

    const userId = await resolveUserIdByEmail(base44, email);
    if (!userId) {
      return Response.json({ error: 'No signed-up member uses that email address.' }, { status: 404 });
    }

    await setAllFeatures(base44, userId, grant);
    console.log('all-features override', grant ? 'granted' : 'revoked', 'for', email);

    return Response.json({ ok: true, email, user_id: userId, all_features: grant });
  } catch (error) {
    console.error('grant-all-features error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}