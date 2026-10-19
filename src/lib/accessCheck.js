// Client-side cached access check. Calls the get-access backend function once
// per session to determine whether the user has full feature access (active
// subscription or active 7-day trial) or is expired (read-only history).

import { base44 } from "@/api/base44Client";

let _cache = null;
let _promise = null;

export async function getAccessStatus() {
  if (_cache !== null) return _cache;
  if (!_promise) {
    _promise = base44.functions
      .invoke("get-access")
      .then((res) => {
        _cache = res?.data || res || { access: "expired", premium: false, trial_end_date: null };
        return _cache;
      })
      .catch(() => {
        _cache = { access: "expired", premium: false, trial_end_date: null };
        return _cache;
      });
  }
  return _promise;
}

export function resetAccessCache() {
  _cache = null;
  _promise = null;
}

export function hasAccess(accessStatus) {
  return (
    accessStatus?.access === "trial" || accessStatus?.access === "subscription"
  );
}

export function isExpired(accessStatus) {
  return accessStatus?.access === "expired";
}

export function trialDaysLeft(accessStatus) {
  if (!accessStatus?.trial_end_date) return 0;
  const ms = new Date(accessStatus.trial_end_date).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
}