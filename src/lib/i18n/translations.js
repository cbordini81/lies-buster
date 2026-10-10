// Translation registry — English is always loaded as the fallback.
// Italian and Spanish are dynamically imported by LanguageContext
// only when the user selects that language, then registered here.

import en from "@/lib/i18n/en";

const catalogs = { en };

export function registerCatalog(lang, catalog) {
  catalogs[lang] = catalog;
}

export function isCatalogLoaded(lang) {
  return Object.prototype.hasOwnProperty.call(catalogs, lang);
}

export function translate(lang, key, vars) {
  const cat = catalogs[lang] || en;
  let str = cat[key] || en[key] || key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      str = str.replace(new RegExp(`\\{${k}\\}`, "g"), String(v));
    }
  }
  return str;
}