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

// plan id -> currency -> { priceId, amount (smallest unit), display }
export const PRICE_MAP = {
  weekly: {
    aud: { priceId: "price_1ULhwmRlNrO6aWfAybhcoFLs", display: "A$8.99" },
    usd: { priceId: "price_1UHpBrRlNrO6aWfANc34WPnm", display: "$5.99" },
    eur: { priceId: "price_1ULhwnRlNrO6aWfAf4rG3Mu0", display: "€5.99" },
    gbp: { priceId: "price_1ULhwnRlNrO6aWfAIRCZSjiQ", display: "£4.99" }
  },
  monthly: {
    aud: { priceId: "price_1ULhwmRlNrO6aWfAL9HfyhUA", display: "A$19.99", originalDisplay: "A$39.98" },
    usd: { priceId: "price_1UHpBrRlNrO6aWfAbLHuNVVc", display: "$12.99", originalDisplay: "$25.96" },
    eur: { priceId: "price_1ULhwnRlNrO6aWfAu9AAzFa7", display: "€12.99", originalDisplay: "€25.98" },
    gbp: { priceId: "price_1ULhwoRlNrO6aWfA0deuYm9Z", display: "£10.99", originalDisplay: "£21.98" }
  },
  yearly: {
    aud: { priceId: "price_1ULhwmRlNrO6aWfAMMA8kfMn", display: "A$139.00" },
    usd: { priceId: "price_1UHl8mRlNrO6aWfAA3FALw5N", display: "$95.00" },
    eur: { priceId: "price_1ULhwnRlNrO6aWfAh894sxmN", display: "€89.00" },
    gbp: { priceId: "price_1ULhwoRlNrO6aWfAS3B9J8Xe", display: "£75.00" }
  }
};

// Map a browser locale string to one of the supported currencies.
// Falls back to USD for anything unmapped.
const LOCALE_TO_CURRENCY = {
  "en-au": "aud",
  "en-gb": "gbp",
  "en-ie": "eur",
  "en-eu": "eur",
  "de": "eur",
  "de-de": "eur",
  "de-at": "eur",
  "fr": "eur",
  "fr-fr": "eur",
  "es": "eur",
  "es-es": "eur",
  "it": "eur",
  "it-it": "eur",
  "nl": "eur",
  "nl-nl": "eur",
  "pt": "eur",
  "pt-pt": "eur",
  "el": "eur",
  "fi": "eur",
  "sv": "eur",
  "da": "eur",
  "en-us": "usd"
};

export function detectCurrency() {
  try {
    const langs = navigator.languages && navigator.languages.length
      ? navigator.languages
      : [navigator.language || "en-US"];
    for (const lang of langs) {
      const lower = String(lang).toLowerCase();
      // exact match first
      if (LOCALE_TO_CURRENCY[lower]) return LOCALE_TO_CURRENCY[lower];
      // then by region prefix (e.g. "de-CH" -> "de" -> eur)
      const base = lower.split("-")[0];
      if (LOCALE_TO_CURRENCY[base]) return LOCALE_TO_CURRENCY[base];
    }
  } catch (e) {
    // ignore — fall through to USD
  }
  return "usd";
}

export function getPrice(planId, currency) {
  const cur = CURRENCIES.includes(currency) ? currency : "usd";
  const entry = PRICE_MAP[planId]?.[cur] || PRICE_MAP[planId]?.usd;
  return entry;
}