import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { translate, registerCatalog, isCatalogLoaded } from "@/lib/i18n/translations";
import { loadItalian } from "@/lib/italianInterpretations";
import { loadPacks } from "@/lib/languagePacks";

const STORAGE_KEY = "liesbuster_lang";
const SUPPORTED = ["en", "it", "es"];

// Dynamic importers for non-English catalogs. English is always loaded
// (imported statically in translations.js as the fallback).
const catalogLoaders = {
  it: () => import("@/lib/i18n/it"),
  es: () => import("@/lib/i18n/es"),
};

const LanguageContext = createContext({
  lang: "en",
  setLang: () => {},
  t: (k) => k,
});

// Where the visitor is reading from, as far as their own clock can tell. The
// time zone is the one location signal a browser hands over without asking
// permission and without calling anyone, and it follows the person rather than
// the hop their connection took. Only the languages this app speaks are
// answered here; everywhere else falls through to English.
const ITALIAN_ZONES = ["Europe/Rome", "Europe/Vatican", "Europe/San_Marino"];
const SPANISH_ZONES = ["Europe/Madrid", "Atlantic/Canary", "Africa/Ceuta", "Africa/Malabo"];
const SPANISH_PREFIXES = [
  "America/Argentina/",
  "America/Mexico",
  "America/Bogota",
  "America/Lima",
  "America/Santiago",
  "America/Caracas",
  "America/Montevideo",
  "America/Guayaquil",
  "America/La_Paz",
  "America/Asuncion",
  "America/Panama",
  "America/Costa_Rica",
  "America/Guatemala",
  "America/El_Salvador",
  "America/Tegucigalpa",
  "America/Managua",
  "America/Havana",
  "America/Santo_Domingo",
  "America/Puerto_Rico",
];

function byLocation() {
  try {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    if (ITALIAN_ZONES.includes(zone)) return "it";
    if (SPANISH_ZONES.includes(zone) || SPANISH_PREFIXES.some((p) => zone.startsWith(p))) {
      return "es";
    }
  } catch {}
  return null;
}

function loadInitial() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch {}

  // A visitor who has told their browser they read Italian or Spanish is
  // answered in it wherever they happen to be, each region suffix (it-IT,
  // es-419) trimmed to its language.
  if (typeof navigator !== "undefined") {
    const preferred = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const tag of preferred) {
      const base = String(tag || "").toLowerCase().split("-")[0];
      if (base === "it" || base === "es") return base;
    }
  }

  // Otherwise the place they are reading from decides. Someone in Italy on an
  // English phone lands on Italian — the language the ads and the store listing
  // in their country are written in — instead of on English copy they never
  // asked for. A saved choice above still always wins, and the language control
  // is always there to switch.
  const located = byLocation();
  if (located) return located;

  return "en";
}

export function LanguageProvider({ children }) {
  const [lang, setLangState] = useState(loadInitial);
  // Bump to force re-render after a catalog finishes loading async.
  const [, setCatalogReady] = useState(0);

  const setLang = useCallback((next) => {
    if (!SUPPORTED.includes(next)) return;
    setLangState(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {}
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  // Dynamically load the selected language's catalog if not already loaded.
  useEffect(() => {
    if (lang === "en") return; // English is always loaded as the fallback.
    if (isCatalogLoaded(lang)) return;
    const loader = catalogLoaders[lang];
    if (!loader) return;
    let active = true;
    loader().then((mod) => {
      if (!active) return;
      registerCatalog(lang, mod.default);
      setCatalogReady((n) => n + 1);
    });
    return () => { active = false; };
  }, [lang]);

  // Pre-load Italian interpretation data on demand so the lazy chunk is
  // fetched before the user opens an Astro reading. The interpretation
  // functions read from a synchronous cache and fall back to English
  // until the chunk arrives.
  useEffect(() => {
    if (lang === "it") loadItalian();
    // The translated aspect books, in the chosen language only. They arrive as
    // their own chunk; until then readings fall back to English.
    if (lang !== "en") {
      loadPacks(lang).then(() => setCatalogReady((n) => n + 1)).catch(() => {});
    }
  }, [lang]);

  const t = useCallback((key, vars) => translate(lang, key, vars), [lang]);

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  return useContext(LanguageContext);
}

export function useTranslation() {
  const { t } = useContext(LanguageContext);
  return { t };
}