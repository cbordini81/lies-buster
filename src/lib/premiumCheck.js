// Client-side cached premium check.
// Queries the Entitlement entity once per session (RLS lets a user read
// their own record). Avoids a full backend-function round-trip on every
// premium-gated feature render.

import { base44 } from "@/api/base44Client";

let _cache = null;
let _promise = null;

export async function isPremiumUser(user) {
  if (user?.role === "admin") return true;
  if (_cache !== null) return _cache;
  if (!_promise) {
    _promise = base44.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 })
      .then((res) => {
        _cache = !!res?.items?.[0]?.premium_unlocked;
        return _cache;
      })
      .catch(() => {
        _cache = false;
        return false;
      });
  }
  return _promise;
}

export function resetPremiumCache() {
  _cache = null;
  _promise = null;
}