import React from "react";
import { Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

export default function LanguageSelector() {
  const { lang, setLang } = useLanguage();
  return (
    <div className="flex items-center gap-1 rounded-full bg-slate-100 p-0.5 text-xs font-medium">
      <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
      {[
        { code: "en", label: "EN" },
        { code: "it", label: "IT" },
        { code: "es", label: "ES" },
      ].map((opt) => (
        <button
          key={opt.code}
          onClick={() => setLang(opt.code)}
          className={`px-2 py-1 rounded-full transition ${lang === opt.code ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"}`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}