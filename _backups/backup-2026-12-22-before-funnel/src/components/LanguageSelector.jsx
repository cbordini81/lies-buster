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
          aria-label={`Language: ${OPTIONS.find((o) => o.code === lang)?.label || "EN"}`}
          className="h-11 pl-2.5 pr-3 rounded-full flex items-center gap-1 bg-neutral-800 text-neutral-300 active:scale-95 transition"
        >
          <Globe className="w-4 h-4" />
          {/* The language in use is written on the button, so a visitor can see
              which one is selected without opening it. */}
          <span className="text-xs font-semibold">{OPTIONS.find((o) => o.code === lang)?.label || "EN"}</span>
        </button>
        {open && (
          <>
            {/* On a phone the choices rise from the bottom of the screen as a
                sheet, the way a native picker does, instead of a small panel
                floating beside the button. */}
            <div className="fixed inset-0 z-40 bg-black/40" onClick={() => setOpen(false)} />
            <div className="fixed inset-x-0 bottom-0 z-50 rounded-t-2xl bg-neutral-900 border-t border-neutral-800 shadow-2xl overflow-hidden pb-safe animate-in slide-in-from-bottom-4 duration-200">
              <div className="mx-auto mt-2.5 mb-1.5 h-1 w-10 rounded-full bg-neutral-700" />
              {OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  onClick={() => choose(opt.code)}
                  className={`w-full h-12 px-4 text-left text-base transition ${
                    lang === opt.code ? "bg-neutral-800 text-neutral-100 font-semibold" : "text-neutral-300 hover:bg-neutral-800"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
              <button
                onClick={() => setOpen(false)}
                className="w-full h-12 mt-1 text-base font-medium text-neutral-400 border-t border-neutral-800"
              >
                {t("profile.cancel")}
              </button>
            </div>
          </>
        )}
      </div>

      <div className="hidden sm:flex items-center gap-1 rounded-full bg-neutral-800 p-0.5 text-xs font-medium">
        <Globe className="w-3.5 h-3.5 text-neutral-400 ml-1.5 mr-0.5" />
        {OPTIONS.map((opt) => (
          <button
            key={opt.code}
            onClick={() => choose(opt.code)}
            className={`min-w-[44px] h-11 rounded-full transition ${
              lang === opt.code ? "bg-amber-400 text-black shadow-sm" : "text-neutral-400 hover:text-neutral-100"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>
    </>
  );
}