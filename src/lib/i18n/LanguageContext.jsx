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

function loadInitial() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch {}
  // A first visit opens in the visitor's own language. Someone who clicks an
  // Italian ad and lands on English copy leaves before the tool is ever seen,
  // so the browser's own list of preferences is read in order, each region
  // suffix (it-IT, es-419) trimmed to its language. A saved choice always wins
  // above, and the visitor can still switch with the language control.
  if (typeof navigator !== "undefined") {
    const preferred = navigator.languages?.length
      ? navigator.languages
      : [navigator.language];
    for (const tag of preferred) {
      const base = String(tag || "").toLowerCase().split("-")[0];
      if (SUPPORTED.includes(base)) return base;
    }
  }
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