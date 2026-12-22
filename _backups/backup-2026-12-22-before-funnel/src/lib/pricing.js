// Localized multi-currency pricing for Lies Buster Premium.
// Each plan × currency maps to an exact Stripe Price ID + display amount.
// USD prices already existed; AUD/EUR/GBP were created for this feature.

export const CURRENCIES = ["aud", "usd", "eur", "gbp"];

export const SYMBOLS = {
  aud: "A$",
  usd: "$",
  eur: "€",
  gbp: "£"
};

export const CURRENCY_LABELS = {
  aud: "AUD",
  usd: "USD",
  eur: "EUR",
  gbp: "GBP"
};

// PayPal billing plan IDs (USD only — PayPal is offered to USA users).
// A 7-day pass is a single payment, not a subscription, so it has no PayPal
// plan: PayPal is offered on the monthly and yearly memberships only.
// These are the plans that open with the free first week. The server holds the
// matching pair without it and picks between them from the member's own record,
// so a spent week is never handed out again.
export const PAYPAL_PLAN_IDS = {
  monthly: "P-1MB4309501827003BNMTW2VY",
  yearly: "P-9JS05249UB454684UNMTW2VY"
};

// plan id -> currency -> { priceId, amount (smallest unit), display }
//
// The pass is a ONE-TIME price: it buys seven days and then simply ends. No
// card stays on file, nothing renews, so there is nothing to cancel and no
// weekly charge to resent. Everything else is a recurring membership.
// Monthly carries no "was" price: no one ever paid a higher monthly rate, and a
// struck-through number that was never charged is not a discount.
export const PRICE_MAP = {
  pass: {
    aud: { priceId: "price_1UcHwQDLjAzi7rf7Mk7l5PaC", display: "A$8.99", oneTime: true },
    usd: { priceId: "price_1UcHwQDLjAzi7rf7Tusu936j", display: "$5.99", oneTime: true },
    eur: { priceId: "price_1UcHwQDLjAzi7rf7tqehT9Ed", display: "€5.99", oneTime: true },
    gbp: { priceId: "price_1UcHwQDLjAzi7rf7WQHe07g9", display: "£4.99", oneTime: true }
  },
  monthly: {
    aud: { priceId: "price_1ULk8BDLjAzi7rf7Y2YZTPaK", display: "A$19.99" },
    usd: { priceId: "price_1ULk8CDLjAzi7rf7A1mGci44", display: "$12.99" },
    eur: { priceId: "price_1ULk8CDLjAzi7rf7tLkNPpYu", display: "€12.99" },
    gbp: { priceId: "price_1ULk8CDLjAzi7rf7KTBVNQC0", display: "£10.99" }
  },
  yearly: {
    aud: { priceId: "price_1ULk8CDLjAzi7rf7bbTDiVDj", display: "A$139.00" },
    usd: { priceId: "price_1ULk8DDLjAzi7rf721BS2IOy", display: "$95.00" },
    eur: { priceId: "price_1ULk8DDLjAzi7rf731HlPM4d", display: "€89.00" },
    gbp: { priceId: "price_1ULk8DDLjAzi7rf7lvJvSdH7", display: "£75.00" }
  }
};

// Exact locale (language-REGION) → currency. Region-specific only, so
// multilingual countries don't get mischarged (e.g. de-CH, fr-CA, pt-BR → USD).
const LOCALE_EXACT = {
  // AUD
  "en-au": "aud",
  // GBP
  "en-gb": "gbp",
  // USD
  "en-us": "usd",
  // EUR — Eurozone regions only
  "de-de": "eur", "de-at": "eur", "de-lu": "eur",
  "fr-fr": "eur", "fr-be": "eur", "fr-lu": "eur", "fr-mc": "eur",
  "es-es": "eur",
  "it-it": "eur", "it-sm": "eur",
  "nl-nl": "eur", "nl-be": "eur",
  "pt-pt": "eur",
  "el-gr": "eur", "el-cy": "eur",
  "sk-sk": "eur", "sl-si": "eur", "lt-lt": "eur", "lv-lv": "eur",
  "et-ee": "eur", "mt-mt": "eur", "hr-hr": "eur", "ga-ie": "eur",
  "fi-fi": "eur", "en-ie": "eur", "en-mt": "eur"
};

// Base-language fallback ONLY for languages whose primary country is Eurozone
// and which have no major non-Euro variant. de/fr/es/it/nl/pt are excluded
// (Switzerland, Canada, Brazil, Latin America, Andorra, Aruba…).
const LOCALE_BASE = {
  "el": "eur", "sk": "eur", "sl": "eur", "lt": "eur", "lv": "eur",
  "et": "eur", "mt": "eur", "hr": "eur", "ga": "eur", "fi": "eur"
};

// IANA timezone → currency. A strong region signal that reflects where the
// user actually is, independent of their browser language setting.
const TIMEZONE_TO_CURRENCY = {
  // AUD
  "Australia/ACT": "aud", "Australia/Adelaide": "aud", "Australia/Brisbane": "aud",
  "Australia/Broken_Hill": "aud", "Australia/Canberra": "aud", "Australia/Currie": "aud",
  "Australia/Darwin": "aud", "Australia/Eucla": "aud", "Australia/Hobart": "aud",
  "Australia/Lindeman": "aud", "Australia/Lord_Howe": "aud", "Australia/Melbourne": "aud",
  "Australia/NSW": "aud", "Australia/North": "aud", "Australia/Perth": "aud",
  "Australia/Queensland": "aud", "Australia/South": "aud", "Australia/Sydney": "aud",
  "Australia/Tasmania": "aud", "Australia/Victoria": "aud", "Australia/West": "aud",
  "Australia/Yancowinna": "aud",
  // GBP
  "Europe/London": "gbp", "Europe/Belfast": "gbp", "Europe/Gibraltar": "gbp",
  "Atlantic/Bermuda": "gbp", "Atlantic/Falkland_Islands": "gbp", "Atlantic/South_Georgia": "gbp",
  // EUR — Eurozone capitals / zones
  "Europe/Berlin": "eur", "Europe/Vienna": "eur", "Europe/Luxembourg": "eur",
  "Europe/Paris": "eur", "Europe/Brussels": "eur", "Europe/Monaco": "eur",
  "Europe/Madrid": "eur", "Europe/Rome": "eur", "Europe/Amsterdam": "eur",
  "Europe/Lisbon": "eur", "Europe/Athens": "eur", "Europe/Helsinki": "eur",
  "Europe/Bratislava": "eur", "Europe/Ljubljana": "eur", "Europe/Vilnius": "eur",
  "Europe/Riga": "eur", "Europe/Tallinn": "eur", "Europe/Malta": "eur",
  "Europe/Zagreb": "eur", "Europe/Nicosia": "eur", "Europe/Dublin": "eur",
  "Atlantic/Canary": "eur", "Atlantic/Madeira": "eur", "Atlantic/Azores": "eur"
};

function fromLocale() {
  try {
    const langs = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en-US"];
    for (const lang of langs) {
      const lower = String(lang).toLowerCase();
      if (LOCALE_EXACT[lower]) return LOCALE_EXACT[lower];
      const base = lower.split("-")[0];
      if (LOCALE_BASE[base]) return LOCALE_BASE[base];
    }
  } catch (e) {
    // ignore
  }
  return null;
}

function fromTimezone() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (tz && TIMEZONE_TO_CURRENCY[tz]) return TIMEZONE_TO_CURRENCY[tz];
  } catch (e) {
    // ignore
  }
  return null;
}

// Detect the visitor's currency: system timezone first (reflects the region
// the user is actually in), then browser locale, then USD as the safe fallback.
export function detectCurrency() {
  return fromTimezone() || fromLocale() || "usd";
}

export function getPrice(planId, currency) {
  const cur = CURRENCIES.includes(currency) ? currency : "usd";
  const entry = PRICE_MAP[planId]?.[cur] || PRICE_MAP[planId]?.usd;
  return entry;
}