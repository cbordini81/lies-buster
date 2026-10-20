import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// Returns the caller's current access status. On first app use by a new user,
// creates the Entitlement record (via service-role, admin-only writes) with a
// one-time 7-day trial window and marks it used. An active trial is never
// extended or reissued: dates are only written when the record has no trial and
// trial_used is still false. Admins and active subscribers keep full access and
// are never given a trial.
//
// Response: { access: "subscription" | "trial" | "expired", trial_end_date, premium }

const TRIAL_MS = 7 * 24 * 60 * 60 * 1000;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (user.role === 'admin') {
      return Response.json({ access: 'subscription', premium: true, trial_end_date: null });
    }

    // Service-role reads/writes the admin-only Entitlement record.
    const entRes = await base44.asServiceRole.entities.Entitlement.filter(
      { user_id: user.id },
      { limit: 1 }
    );
    let ent = entRes?.items?.[0];

    if (!ent) {
      // First app use — start the one-time 7-day trial and mark it consumed
      // in the same write, so it can never be issued a second time.
      const now = new Date();
      const end = new Date(now.getTime() + TRIAL_MS);
      const startStr = now.toISOString();
      const endStr = end.toISOString();
      await base44.asServiceRole.entities.Entitlement.create({
        user_id: user.id,
        premium_unlocked: false,
        trial_used: true,
        trial_start_date: startStr,
        trial_end_date: endStr,
      });
      ent = { premium_unlocked: false, trial_start_date: startStr, trial_end_date: endStr };
    } else if (!ent.trial_start_date && !ent.trial_used && !ent.premium_unlocked) {
      // Record exists (e.g. created by a webhook before first app use) and no
      // trial was ever started or used — start it now and mark it consumed.
      const now = new Date();
      const end = new Date(now.getTime() + TRIAL_MS);
      const startStr = now.toISOString();
      const endStr = end.toISOString();
      await base44.asServiceRole.entities.Entitlement.update(ent.id, {
        trial_used: true,
        trial_start_date: startStr,
        trial_end_date: endStr,
      });
      ent = { ...ent, trial_start_date: startStr, trial_end_date: endStr };
    }

    const trialActive =
      !!ent.trial_end_date && new Date(ent.trial_end_date).getTime() > Date.now();
    const subActive = !!ent.premium_unlocked;
    const access = subActive ? 'subscription' : trialActive ? 'trial' : 'expired';

    return Response.json({
      access,
      trial_end_date: ent.trial_end_date || null,
      premium: subActive,
    });
  } catch (error) {
    console.error('get-access error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}