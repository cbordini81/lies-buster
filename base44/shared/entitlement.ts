// Authoritative access check — shared by all gated backend functions.
//
// Reads the Entitlement entity — whose writes are admin-only (set by the
// Stripe/PayPal webhooks and the get-access function via service-role) —
// instead of the `premium_unlocked` flag on the User record, which a signed-in
// user can self-set from the browser via base44.auth.updateMe({ premium_unlocked: true }).
// A regular user cannot create or update an Entitlement record, so this cannot
// be bypassed.
//
// Full access is granted when ANY of these is true:
//   1. The user is an admin (always trusted).
//   2. The user has an active paid subscription (premium_unlocked === true,
//      set by the Stripe/PayPal webhook on checkout/renewal, cleared on
//      cancellation/expiry).
//   3. The user is within their one-time 7-day first-use trial
//      (trial_end_date is in the future).

export async function hasFullAccess(base44, user) {
  if (user?.role === 'admin') return true;
  const res = await base44.entities.Entitlement.filter(
    { user_id: user.id },
    { limit: 1 }
  );
  const ent = res?.items?.[0];
  if (!ent) return false;
  if (ent.premium_unlocked) return true;
  if (ent.trial_end_date && new Date(ent.trial_end_date).getTime() > Date.now()) {
    return true;
  }
  return false;
}

// Backward-compatible alias — existing callers (expert-opinion, tarot-reading)
// used isPremiumActive to gate the LLM/premium features. Trial users now also
// get full access, so this delegates to hasFullAccess.
export async function isPremiumActive(base44, user) {
  return hasFullAccess(base44, user);
}

// Ends a member's access everywhere it is read, and closes the one-time trial
// window in the same write: a cancelled membership must never be followed by
// another free 7 days on the next sign-in. `trial_used` is what stops
// get-access from issuing a fresh trial, so it is set here too, and the trial
// end is pulled back to now so no leftover trial day survives the
// cancellation. Writes go through service-role because the Entitlement entity
// is admin-only.
export async function revokeAccess(base44, userId, { clearPaypalSubscriptionId = false } = {}) {
  const patch: Record<string, unknown> = {
    premium_unlocked: false,
    trial_used: true,
    trial_end_date: new Date().toISOString(),
  };
  if (clearPaypalSubscriptionId) patch.paypal_subscription_id = '';

  await base44.asServiceRole.entities.User.update(userId, { premium_unlocked: false });

  const res = await base44.asServiceRole.entities.Entitlement.filter({ user_id: userId }, { limit: 1 });
  const ent = res?.items?.[0];
  if (ent) {
    await base44.asServiceRole.entities.Entitlement.update(ent.id, patch);
  } else {
    await base44.asServiceRole.entities.Entitlement.create({ user_id: userId, ...patch });
  }
}