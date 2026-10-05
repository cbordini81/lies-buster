import { useEffect, useSyncExternalStore } from "react";
let catalog = null;
let failure = false;
let pending;
const listeners = new Set();
const notify = () => listeners.forEach((listener) => listener());
export function loadItalianCatalog() {
  if (catalog) return Promise.resolve(catalog);
  if (pending) return pending;
  failure = false;
  pending = fetch("/i18n/manifest.json").then(async (response) => {
    if (!response.ok) throw new Error("Translation catalog unavailable");
    const manifest = await response.json();
    const parts = await Promise.all(manifest.files.map(async (file) => {
      const result = await fetch(`/i18n/${file}`);
      if (!result.ok) throw new Error("Translation catalog unavailable");
      return result.json();
    }));
    catalog = Object.assign({}, ...parts);
    notify();
    return catalog;
  }).catch(() => { failure = true; pending = null; notify(); return null; });
  return pending;
}
export function useItalianCatalog(enabled) {
  const status = useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, () => catalog ? "ready" : failure ? "error" : "loading");
  useEffect(() => { if (enabled) loadItalianCatalog(); }, [enabled]);
  return { catalog, status, retry: loadItalianCatalog };
}