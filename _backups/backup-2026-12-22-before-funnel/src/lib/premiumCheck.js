// Client-side cached premium check.
// Queries the Entitlement entity once per session (RLS lets a user read
// their own record). Avoids a full backend-function round-trip on every
// premium-gated feature render.
//
// An active first-use 7-day trial counts exactly like a subscription — the
// same rule the backend's hasFullAccess applies — so a member inside their
// trial is never shown a Premium lock on a gated feature.

import { base44 } from "@/api/base44Client";

let _cache = null;
let _promise = null;

// The last moment a paid membership is still good for: the furthest of the
// store subscription the store last reported and any 7-day pass. Same rule as
// paidAccessEnd in base44/shared/entitlement.ts, so the screen and the backend
// gates agree once a store subscription has lapsed without a cancellation
// notice reaching us.
function paidAccessEnd(ent) {
  if (!ent) return 0;
  return Math.max(
    ent.apple_expires_date ? new Date(ent.apple_expires_date).getTime() : 0,
    ent.google_expires_date ? new Date(ent.google_expires_date).getTime() : 0,
    ent.pass_expires_date ? new Date(ent.pass_expires_date).getTime() : 0
  );
}

export async function isPremiumUser(user) {
  if (user?.role === "admin") return true;
  if (_cache !== null) return _cache;
  if (!_promise) {
    _promise = base44.entities.Entitlement.filter({ user_id: user.id }, { limit: 1 })
      .then((res) => {
        const ent = res?.items?.[0];
        const trialRunning = !!ent?.trial_end_date && new Date(ent.trial_end_date).getTime() > Date.now();
        // A paid membership lasts only as long as the last thing paid for.
        const paidEnd = paidAccessEnd(ent);
        const subRunning = !!ent?.premium_unlocked && (!paidEnd || paidEnd > Date.now());
        _cache = subRunning || trialRunning;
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