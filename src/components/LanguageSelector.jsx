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
  const { lang, setLang, t } = useLanguage();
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
          <>
            {/* On a phone the choices rise from the bottom of the screen as a
                sheet, the way a native picker does, instead of a small panel
                floating beside the button. */}
            <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setOpen(false)} />
            <div className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-white border-t border-slate-200 shadow-2xl overflow-hidden pb-safe animate-in slide-in-from-bottom-4 duration-200">
              <div className="mx-auto mt-2.5 mb-1.5 h-1 w-10 rounded-full bg-slate-300" />
              {OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => choose(opt.code)}
                  className={`w-full h-12 px-4 text-left text-base transition ${
                    lang === opt.code ? "bg-slate-100 text-slate-900 font-semibold" : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <button
                onClick={() => setOpen(false)}
                className="w-full h-12 mt-1 text-base font-medium text-slate-500 border-t border-slate-100"
              >
                {t("profile.cancel")}
              </button>
            </div>
          </>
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