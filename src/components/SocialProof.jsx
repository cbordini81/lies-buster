import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Social proof beside the Analyze button: how many messages the app has really
// analysed (a live count, never an invented figure) and the credibility line
// behind the method.
const COPY = {
  en: {
    messages: "messages analysed with Lies Buster",
    credential: "Professional linguistic and behavioural analysis · operated from Australia",
  },
  it: {
    messages: "messaggi analizzati con Lies Buster",
    credential: "Analisi linguistica e comportamentale professionale · gestita dall'Australia",
  },
  es: {
    messages: "mensajes analizados con Lies Buster",
    credential: "Análisis lingüístico y conductual profesional · operado desde Australia",
  },
};

const LOCALES = { en: "en-AU", it: "it-IT", es: "es-ES" };

export default function SocialProof() {
  const { lang } = useLanguage();
  const [count, setCount] = useState(null);

  useEffect(() => {
    let alive = true;
    base44.functions
      .invoke("public-stats", {})
      .then((res) => {
        const n = res?.data?.analyses;
        if (alive && typeof n === "number" && n > 0) setCount(n);
      })
      .catch(() => {
        // No proof beats an invented one: nothing is shown if the read fails.
      });
    return () => {
      alive = false;
    };
  }, []);

  const copy = COPY[lang] || COPY.en;

  return (
    <div className="mt-4 flex flex-col items-center gap-1.5 text-center">
      {count !== null &&
      <p className="flex items-center gap-1.5 text-xs text-neutral-400">
          <MessageSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
          <span>
            <strong className="font-semibold text-neutral-200">{count.toLocaleString(LOCALES[lang] || LOCALES.en)}</strong>{" "}
            {copy.messages}
          </span>
        </p>
      }
      <p className="text-[11px] text-neutral-500 leading-relaxed">{copy.credential}</p>
    </div>
  );
}