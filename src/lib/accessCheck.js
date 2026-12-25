// Client-side cached access check. Calls the get-access backend function once
// per session to determine whether the user has full feature access (active
// subscription or active 7-day trial) or is expired (read-only history).

import { base44 } from "@/api/base44Client";
import { handsetName } from "@/lib/deviceSessions";

let _cache = null;
let _promise = null;

export async function getAccessStatus({ force = false } = {}) {
  // `force` re-reads the server (used when the member returns to the app, so an
  // owner-granted all-features override lands without a full reload).
  if (force) {
    _cache = null;
    _promise = null;
  }
  if (_cache !== null) return _cache;
  if (!_promise) {
    _promise = base44.functions
      .invoke("get-access", { device_key: handsetName() })
      .then((res) => {
        _cache = res?.data || res || { access: "expired", premium: false, trial_end_date: null };
        return _cache;
      })
      .catch(() => {
        // A failed read is not the same as an ended trial: it is reported as
        // unknown so nothing treats an answered-badly request as a paywall —
        // and it is deliberately NOT cached, so the next call asks the server
        // again instead of answering "unknown" for the rest of the session.
        _promise = null;
        return { access: "unknown", premium: false, trial_end_date: null };
      });
  }
  return _promise;
}

// The owner-granted override that opens the analysis-count features for this
// member, independent of their role, their subscription and their count.
export function allFeaturesUnlocked(accessStatus) {
  // The owner's open doors lift every threshold as well, for as long as the
  // window runs — the server says so, so the screen and the gates agree.
  return !!accessStatus?.all_features || !!accessStatus?.open_window;
}

// The welcome gift: Astro is open from the first day of a membership, so the
// screen and the chart function agree on who may walk in.
export function astroGiftUnlocked(accessStatus) {
  return !!accessStatus?.astro_gift;
}

export function resetAccessCache() {
  _cache = null;
  _promise = null;
}

export function hasAccess(accessStatus) {
  return (
    accessStatus?.open_window === true ||
    accessStatus?.access === "trial" ||
    accessStatus?.access === "subscription"
  );
}

export function isExpired(accessStatus) {
  // While the doors are open nobody is expired: the paywall returns with the
  // window, not a moment before.
  return accessStatus?.access === "expired" && !accessStatus?.open_window;
}

// A signed-in member whose free week has not started yet. The week begins at
// checkout, where the card is saved and nothing is charged until it ends.
export function needsCardToStart(accessStatus) {
  return accessStatus?.access === "trial_required";
}

export function trialDaysLeft(accessStatus) {
  if (!accessStatus?.trial_end_date) return 0;
  const ms = new Date(accessStatus.trial_end_date).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / (24 * 60 * 60 * 1000)));
}