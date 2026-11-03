// The free trial belongs to the email address, not to an account record.
//
// The Entitlement row that holds trial_used is deleted with the account (it is
// purged by delete-account), so on its own it lets a member sign up again with
// the same address and collect another 7 free days. This ledger is never
// purged, and every trial decision is checked against it as well.
//
// Only backend code writes it, through the service role: the entity's own RLS
// is admin-only, so a member cannot clear their flag from the browser.

const normalize = (email: unknown) => String(email || '').trim().toLowerCase();

export async function findLedger(base44: any, email: unknown) {
  const key = normalize(email);
  if (!key) return null;
  try {
    const res = await base44.asServiceRole.entities.TrialLedger.filter({ email: key }, { limit: 1 });
    return res?.items?.[0] || null;
  } catch (error) {
    // Flag the failure instead of returning "no history": callers then treat the
    // trial as already spent rather than risk handing out a second free week.
    console.error('trialLedger read failed:', (error as Error).message);
    return { ledgerUnavailable: true };
  }
}

export async function stampLedger(base44: any, email: unknown, patch: Record<string, unknown>) {
  const key = normalize(email);
  if (!key) return null;
  const existing = await findLedger(base44, email);
  if (existing?.id) {
    await base44.asServiceRole.entities.TrialLedger.update(existing.id, patch);
    return { ...existing, ...patch };
  }
  return await base44.asServiceRole.entities.TrialLedger.create({ email: key, ...patch });
}