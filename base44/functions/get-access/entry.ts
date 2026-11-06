import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requireUser } from '../../shared/auth.ts';
import { findLedger, stampLedger } from '../../shared/trialLedger.ts';

// Returns the caller's current access status. On first app use by a new user,
// creates the Entitlement record (via service-role, admin-only writes) with a
// one-time 7-day trial window and marks it used. An active trial is never
// extended or reissued: dates are only written when the record has no trial and
// trial_used is still false. Admins and active subscribers keep full access and
// are never given a trial.
//
// Response: { access: "subscription" | "trial" | "expired", trial_end_date, premium,
//            plan_trial_available } — the last flag tells the pricing screen
//            whether the one-time free first week on the weekly plan is still
//            available (independent of the app's own first-use trial).

const TRIAL_MS = 7 * 24 * 60 * 60 * 1000;

export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (user.role === 'admin') {
      // Admins keep full access without a personal trial, but the free-week
      // flag still belongs to them: report it truthfully so the pricing screen
      // never promises a free week that checkout would not actually apply.
      const adminEntRes = await base44.asServiceRole.entities.Entitlement.filter(
        { user_id: user.id },
        { limit: 1 }
      );
      return Response.json({
        access: 'subscription',
        premium: true,
        trial_end_date: null,
        plan_trial_available: !adminEntRes?.items?.[0]?.plan_trial_used,
        // Owner-granted override, reported as-is so the feature gates on the
        // client open for a member who was granted it.
        all_features: !!adminEntRes?.items?.[0]?.all_features,
      });
    }

    // Service-role reads/writes the admin-only Entitlement record.
    const entRes = await base44.asServiceRole.entities.Entitlement.filter(
      { user_id: user.id },
      { limit: 1 }
    );
    let ent = entRes?.items?.[0];

    // The free trial belongs to the address, not the account record. Deleting
    // an account purges this member's Entitlement, so the ledger is what stops
    // the same address from signing up again for another 7 free days.
    const ledger = await findLedger(base44, user.email);
    // An unreadable ledger counts as spent: never issue a trial on a guess.
    const trialSpentBefore = !!ledger?.trial_used || !!ledger?.ledgerUnavailable;

    if (!ent && trialSpentBefore) {
      // This address already had the free week. Record the member with no trial
      // dates at all, so no day of it is ever issued again.
      await base44.asServiceRole.entities.Entitlement.create({
        user_id: user.id,
        premium_unlocked: false,
        trial_used: true,
      });
      ent = { premium_unlocked: false, trial_used: true };
    } else if (!ent) {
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
      // Stamp the address in the same breath, so the free week stays spent even
      // if this account is later deleted.
      await stampLedger(base44, user.email, {
        trial_used: true,
        trial_start_date: startStr,
        trial_end_date: endStr,
      });
    } else if (!ent.trial_start_date && !ent.trial_used && !ent.premium_unlocked && !trialSpentBefore) {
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
      await stampLedger(base44, user.email, {
        trial_used: true,
        trial_start_date: startStr,
        trial_end_date: endStr,
      });
    }

    const trialActive =
      !!ent.trial_end_date && new Date(ent.trial_end_date).getTime() > Date.now();
    // A store membership lasts only as long as the subscription the store last
    // reported — the same rule the backend gates apply, so the screen and the
    // features never disagree once a subscription has lapsed.
    const storeEnd = Math.max(
      ent.apple_expires_date ? new Date(ent.apple_expires_date).getTime() : 0,
      ent.google_expires_date ? new Date(ent.google_expires_date).getTime() : 0
    );
    const subActive = !!ent.premium_unlocked && (!storeEnd || storeEnd > Date.now());
    const access = subActive ? 'subscription' : trialActive ? 'trial' : 'expired';

    return Response.json({
      access,
      trial_end_date: ent.trial_end_date || null,
      premium: subActive,
      // Whether the free first week on the weekly plan is still available, so
      // the pricing screen shows the trial terms to eligible users and
      // immediate billing to anyone who has already had it.
      plan_trial_available: !ent.plan_trial_used && !ledger?.plan_trial_used,
      // Owner-granted all-features override — opens the analysis-count
      // features for this member without touching their role or billing.
      all_features: !!ent.all_features,
    });
  } catch (error) {
    console.error('get-access error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}