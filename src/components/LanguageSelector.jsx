import React, { useEffect, useRef, useState } from "react";
import { Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const OPTIONS = [
  { code: "en", label: "EN" },
  { code: "it", label: "IT" },
  { code: "es", label: "ES" },
];

// Two shapes, one behaviour: the full pill on tablet and up, and on a phone a
// single 44px globe that opens the same three choices — so the header keeps its
// room while every option stays comfortably tappable.
export default function LanguageSelector() {
  const { lang, setLang } = useLanguage();
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (!boxRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("mousedown", dismiss);
    return () => document.removeEventListener("mousedown", dismiss);
  }, [open]);

  const choose = (code) => {
    setLang(code);
    setOpen(false);
  };

  return (
    <>
      <div className="relative sm:hidden" ref={boxRef}>
        <button
          onClick={() => setOpen((o) => !o)}
          aria-label="Language"
          className="w-11 h-11 rounded-full flex items-center justify-center bg-slate-100 text-slate-600 active:scale-95 transition"
        >
          <Globe className="w-5 h-5" />
        </button>
        {open && (
          <div className="absolute right-0 mt-2 w-32 rounded-2xl bg-white border border-slate-200 shadow-xl overflow-hidden z-30">
            {OPTIONS.map((opt) => (
              <button
                key={opt.code}
                onClick={() => choose(opt.code)}
                className={`w-full h-11 px-4 text-left text-sm transition ${
                  lang === opt.code ? "bg-slate-100 text-slate-900 font-semibold" : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="hidden sm:flex items-center gap-1 rounded-full bg-slate-100 p-0.5 text-xs font-medium">
        <Globe className="w-3.5 h-3.5 text-slate-400 ml-1.5 mr-0.5" />
        {OPTIONS.map((opt) => (
          <button
            key={opt.code}
            onClick={() => choose(opt.code)}
            className={`min-w-[44px] h-11 rounded-full transition ${
              lang === opt.code ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </>
  );
}