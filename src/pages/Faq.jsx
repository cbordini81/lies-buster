import React from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BookOpen } from "lucide-react";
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

        {/* The blog's only door: a button here, off the landing page entirely. */}
        <div className="mt-10 border-t border-neutral-800 pt-6 text-center">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 rounded-full border border-neutral-700 bg-neutral-900 px-5 py-2.5 text-sm font-medium text-neutral-300 transition-colors hover:border-amber-400/60 hover:text-white"
          >
            <BookOpen className="h-4 w-4" />
            {lang === "it" ? "Leggi il blog" : lang === "es" ? "Leer el blog" : "Read the blog"}
          </Link>
        </div>
      </div>
    </div>
  );
}