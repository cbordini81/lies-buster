// A promoted purchase tapped in the App Store / Play Store reaches the app
// through the native bridge (window.__lbPromoIntent, see native/bridge.js).
// The product it names is remembered in sessionStorage as well as announced, so
// a tap that arrives before the member has signed in still becomes a purchase
// once they are on the plans screen.
import { STORE_PRODUCTS } from "@/lib/iap";

const PROMO_KEY = "lb_promo_plan";
const PROMO_EVENT = "lb-promo-intent";

// The store names a product id; the app buys by plan.
export function planFromProduct(productId) {
  const found = Object.entries(STORE_PRODUCTS).find(([, id]) => id === productId);
  return found ? found[0] : null;
}

// The plan a promotion stands for, if one is waiting. Accepts either the store's
// product id or a plan name, so the bridge and the app can never disagree.
export function readPromoPlan() {
  let stored = null;
  try {
    stored = window.sessionStorage.getItem(PROMO_KEY);
  } catch (e) {
    return null;
  }
  if (!stored) return null;
  return STORE_PRODUCTS[stored] ? stored : planFromProduct(stored);
}

export function clearPromoPlan() {
  try {
    window.sessionStorage.removeItem(PROMO_KEY);
  } catch (e) {
    // nothing to clear
  }
}

// A promotion tapped while the app is already open. Returns the unsubscribe.
export function onPromoIntent(handler) {
  const listener = (event) => {
    const named = event?.detail;
    const plan = STORE_PRODUCTS[named] ? named : planFromProduct(named);
    if (plan) handler(plan);
  };
  window.addEventListener(PROMO_EVENT, listener);
  return () => window.removeEventListener(PROMO_EVENT, listener);
}