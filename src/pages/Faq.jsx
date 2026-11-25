import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DeceptiveTextFaq from "@/components/seo/DeceptiveTextFaq";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The full FAQ, one click from the analyser instead of underneath it, so the
// landing page is the tool and the questions get a page of their own — open to
// anyone, no account, still carrying its FAQPage structured data.
export default function Faq() {
  const { lang } = useLanguage();
  const back =
    lang === "it" ? "Torna all'analisi" :
    lang === "es" ? "Volver al análisis" :
    "Back to the analyser";

  return (
    <div className="min-h-screen bg-neutral-950 text-white">
      <div className="mx-auto max-w-3xl px-4 py-8 sm:py-12">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          {back}
        </Link>
        <DeceptiveTextFaq />
      </div>
    </div>
  );
}