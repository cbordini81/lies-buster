// Authoritative premium-entitlement check.
//
// Reads the Entitlement entity — whose writes are admin-only (set by the
// Stripe/PayPal webhooks via service-role) — instead of the `premium_unlocked`
// flag on the User record, which a signed-in user can self-set from the
// browser via base44.auth.updateMe({ premium_unlocked: true }). A regular user
// cannot create or update an Entitlement record, so this cannot be bypassed.
// Admins are trusted and always pass.

export async function isPremiumActive(base44, user) {
  if (user?.role === 'admin') return true;
  const res = await base44.entities.Entitlement.filter(
    { user_id: user.id },
    { limit: 1 }
  );
  return !!res?.items?.[0]?.premium_unlocked;
}