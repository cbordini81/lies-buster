// In-app purchase for the App Store / Play Store build.
//
// Apple requires digital subscriptions to be sold through its own in-app
// purchase, so inside the store build Premium is bought here instead of on the
// website. The native wrapper exposes `window.LiesBusterStore`; what it returns
// is an Apple-signed transaction, and only our backend function can verify it.
// Nothing in this file can open access on its own — the verified answer from
// "verify-apple-purchase" is the only thing that grants a membership.
//
// Wrapper contract (all three methods return promises):
//   products()            -> [{ id, displayPrice }]
//   purchase(productId)   -> { jws }   (StoreKit 2 Transaction.jwsRepresentation)
//   restore()             -> [{ jws }] (the account's finished transactions)
import { base44 } from "@/api/base44Client";

// plan id -> App Store product identifier. These must exist in App Store
// Connect as auto-renewable subscriptions in the same subscription group.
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

// Whether this Apple account can still take the weekly plan's free first week.
// Apple answers this itself, per Apple ID and per subscription group, so only
// the device can know it: the wrapper exposes `introOfferEligible(productId)`.
// Returns true / false when the store answers, or null when it cannot — the
// caller then falls back to the app's own record of the free week being spent.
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

// Sends one signed transaction to the server, which checks it with Apple and
// writes the membership. Returns the server's answer ({ active, access, ... }).
async function verify(transaction) {
  const jws = typeof transaction === "string" ? transaction : transaction?.jws;
  if (!jws) throw new Error("The store returned no transaction");
  const response = await base44.functions.invoke("verify-apple-purchase", { jws });
  const data = response?.data || {};
  if (!data.active) throw new Error(data.error || "The purchase could not be verified");
  return data;
}

export async function purchasePlan(plan) {
  const shell = store();
  if (!shell) throw new Error("In-app purchase is not available in this build");
  const productId = STORE_PRODUCTS[plan];
  if (!productId) throw new Error("Unknown plan");
  return verify(await shell.purchase(productId));
}

// Apple requires a Restore Purchases action wherever a subscription is sold.
// Every replayed transaction goes through the same server check, so a
// membership bought on another device lands on this account too.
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