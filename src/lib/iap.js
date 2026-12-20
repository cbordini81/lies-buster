// In-app purchase for the App Store / Play Store build.
//
// Both stores require digital subscriptions to be sold through their own in-app
// purchase, so inside a store build Premium is bought here instead of on the
// website. The native wrapper exposes `window.LiesBusterStore`, and what it
// returns differs by store: Apple hands back a transaction it signed itself,
// Google hands back an opaque purchase token that only Google can vouch for.
// Both go to a backend function that checks them with the store that sold them.
// Nothing in this file can open access on its own.
//
// Wrapper contract (all methods return promises):
//   platform                        -> "ios" | "android"  (optional)
//   products()            -> [{ id, displayPrice }]
//   purchase(productId)   -> { jws }           on iOS     (StoreKit 2)
//                         -> { purchaseToken } on Android (Play Billing)
//   restore()             -> [{ jws }] or [{ purchaseToken }] — the account's purchases
import { base44 } from "@/api/base44Client";

// plan id -> store product identifier. The same three identifiers are used by
// both stores: auto-renewable subscriptions in one App Store Connect group, and
// subscriptions with a base plan in Play Console.
export const STORE_PRODUCTS = {
  weekly: "com.liesbuster.premium.weekly",
  monthly: "com.liesbuster.premium.monthly",
  yearly: "com.liesbuster.premium.yearly",
};

function store() {
  const shell = typeof window !== "undefined" ? window.LiesBusterStore : null;
  return shell && typeof shell.purchase === "function" ? shell : null;
}

// True only when the wrapper can actually run a purchase.
export function storePurchaseAvailable() {
  return !!store();
}

// Which store this build sells through. Used only for the wording on screen —
// what a purchase is checked against depends on the shape the wrapper returns,
// so a build that never declares itself still sells correctly.
export function storePlatform() {
  const declared = String(
    (typeof window !== "undefined" && window.LiesBusterStore?.platform) || ""
  ).toLowerCase();
  if (declared === "ios" || declared === "android") return declared;
  if (typeof navigator !== "undefined" && /Android/i.test(navigator.userAgent || "")) return "android";
  return "ios";
}

// The store's own localised prices, keyed by plan. Empty when it cannot answer.
export async function loadStorePrices() {
  const shell = store();
  if (!shell || typeof shell.products !== "function") return {};
  const list = (await shell.products()) || [];
  const byProduct = {};
  for (const product of list) {
    if (product?.id && product.displayPrice) byProduct[product.id] = product.displayPrice;
  }
  const prices = {};
  for (const [plan, productId] of Object.entries(STORE_PRODUCTS)) {
    if (byProduct[productId]) prices[plan] = byProduct[productId];
  }
  return prices;
}

// Whether the weekly plan's free first week is available to this member. Only
// the device can know: Apple answers per Apple ID and per subscription group,
// and Play answers by saying whether the plan carries a free first phase. The
// wrapper exposes `introOfferEligible(productId)`. Returns true / false when the
// store answers, or null when it cannot — the caller then falls back to the
// app's own record of the free week being spent.
export async function introOfferEligible(plan) {
  const shell = store();
  const productId = STORE_PRODUCTS[plan];
  if (!shell || !productId || typeof shell.introOfferEligible !== "function") return null;
  try {
    const answer = await shell.introOfferEligible(productId);
    if (typeof answer === "boolean") return answer;
    if (typeof answer?.eligible === "boolean") return answer.eligible;
  } catch (e) {
    // A store that cannot answer leaves the decision to the app's own record.
  }
  return null;
}

// Reads what the wrapper handed back, whichever store it came from: a signed
// transaction from Apple, or a purchase token from Google.
function purchasePayload(transaction) {
  if (typeof transaction === "string") return { jws: transaction };
  if (transaction?.jws) return { jws: transaction.jws };
  const purchaseToken = transaction?.purchaseToken || transaction?.token;
  if (purchaseToken) return { purchaseToken };
  throw new Error("The store returned no transaction");
}

// Sends one purchase to the server, which checks it with the store that sold it
// and writes the membership. Returns the server's answer ({ active, access, ... }).
async function verify(transaction) {
  const payload = purchasePayload(transaction);
  const fn = payload.jws ? "verify-apple-purchase" : "verify-google-purchase";
  const response = await base44.functions.invoke(fn, payload);
  const data = response?.data || {};
  // The store is still taking the money: nothing has failed, so nothing is
  // shown as an error. The purchase is checked again once it has gone through.
  if (data.pending) return { pending: true };
  if (!data.active) throw new Error(data.error || "The purchase could not be verified");
  return data;
}

export async function purchasePlan(plan) {
  const shell = store();
  if (!shell) throw new Error("In-app purchase is not available in this build");
  const productId = STORE_PRODUCTS[plan];
  if (!productId) throw new Error("Unknown plan");
  const answer = await shell.purchase(productId);
  // A cancelled sheet and a payment the store has yet to confirm carry no
  // transaction to check, and neither is a failure worth an error on screen.
  if (answer?.cancelled) return { cancelled: true };
  if (answer?.pending) return { pending: true };
  return verify(answer);
}

// Both stores require a restore action wherever a subscription is sold. Every
// replayed purchase goes through the same server check, so a membership bought
// on another device lands on this account too.
export async function restoreStorePurchases() {
  const shell = store();
  if (!shell || typeof shell.restore !== "function") return { active: false };
  const list = (await shell.restore()) || [];
  let active = false;
  for (const transaction of list) {
    try {
      const data = await verify(transaction);
      if (data.active) active = true;
    } catch (e) {
      // One unreadable transaction must not stop the rest being checked.
    }
  }
  return { active };
}