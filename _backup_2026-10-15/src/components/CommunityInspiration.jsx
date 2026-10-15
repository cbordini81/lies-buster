import React, { useState, lazy, Suspense } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Quote, ChevronDown, ChevronUp } from "lucide-react";
const InspirationFeed = lazy(() => import("@/components/InspirationFeed"));

export default function CommunityInspiration() {
  const { lang } = useLanguage();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");

  return localize(
    <div className="mb-6">
      <button
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between gap-2 px-5 py-3 rounded-2xl border border-slate-200 bg-white shadow-sm hover:shadow-md transition"
      >
        <span className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Quote className="w-4 h-4 text-slate-400" />
          {lang === "it" ? "Per te" : lang === "es" ? "Para ti" : "For you"}
        </span>
        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
      </button>

      {open && (
        <div className="mt-3 p-4 rounded-2xl border border-slate-200 bg-slate-50/50">
          <label className="block text-xs font-medium text-slate-500 mb-1.5">
            {lang === "it" ? "Parla con me" : lang === "es" ? "Háblame" : "Talk to me"}
          </label>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder={lang === "it" ? "Scrivi o incolla qui il testo…" : lang === "es" ? "Escribe o pega tu texto aquí…" : "Write or paste your text here…"}
            className="w-full min-h-[120px] resize-y px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white text-[15px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-slate-900/10"
          />
          {text.trim().length >= 12 ? (
            <Suspense fallback={<div className="flex justify-center py-6"><div className="w-5 h-5 border-4 border-slate-200 border-t-slate-400 rounded-full animate-spin" /></div>}>
              <InspirationFeed text={text} />
            </Suspense>
          ) : (
            <p className="text-xs text-slate-400 italic mt-3">
              {lang === "it" ? "Solo 12 caratteri per dirmi come ti senti... ora respira..." : lang === "es" ? "Solo 12 caracteres para decirme cómo te sientes... ahora respira..." : "Just 12 characters to tell me how you feel....now breath..."}
            </p>
          )}
        </div>
      )}
    </div>
  );
}