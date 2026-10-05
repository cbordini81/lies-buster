import React from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { useItalianCatalog } from "@/lib/i18n/italianCatalog";
import localizedTree from "@/lib/i18n/localizedTree";
export default function ItalianSurface({ children }) {
  const { lang } = useLanguage();
  const { catalog, status, retry } = useItalianCatalog(lang === "it");
  if (lang !== "it") return children;
  if (status === "error") return <button type="button" onClick={retry} className="text-muted-foreground underline">Impossibile caricare le traduzioni. Riprova.</button>;
  if (status !== "ready") return <span role="status" className="text-muted-foreground">Caricamento delle traduzioni…</span>;
  return localizedTree(children, catalog);
}