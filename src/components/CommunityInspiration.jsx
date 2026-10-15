import React, { useState } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Quote, RefreshCw } from "lucide-react";
import { INSPIRATION_QUOTES } from "@/lib/inspirationQuotes";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function CommunityInspiration() {
  const { lang } = useLanguage();
  const [quote, setQuote] = useState(null);

  const generate = () => {
    const idx = Math.floor(Math.random() * INSPIRATION_QUOTES.length);
    setQuote(INSPIRATION_QUOTES[idx]);
  };

  return localize(
    <div className="mb-6">
      <button
        onClick={generate}
        className="w-full flex items-center justify-between gap-2 px-5 py-3 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Quote className="w-4 h-4 text-slate-400" />
          {lang === "it" ? "Per te" : lang === "es" ? "Para ti" : "For you"}
        </span>
        <RefreshCw className="w-4 h-4 text-slate-400" />
      </button>

      {quote && (
        <div className="mt-3 relative p-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white shadow-sm">
          <span
            className="absolute top-3 left-3 text-3xl leading-none text-slate-200 select-none"
            style={{ fontFamily: SERIF }}
          >
            &ldquo;
          </span>
          <p
            className="relative pl-6 text-[15px] leading-relaxed text-slate-700"
            style={{ fontFamily: SERIF }}
          >
            {quote.text}
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-wider text-slate-400 pl-6">
            {quote.author} — {quote.theme}
          </p>
        </div>
      )}
    </div>
  );
}