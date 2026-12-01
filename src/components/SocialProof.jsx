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
    credential: "Professional linguistic and behavioural analysis · statement-analysis markers · operated from Australia",
  },
  it: {
    messages: "messaggi analizzati con Lies Buster",
    credential: "Analisi linguistica e comportamentale professionale · indicatori dell'analisi del discorso · gestita dall'Australia",
  },
  es: {
    messages: "mensajes analizados con Lies Buster",
    credential: "Análisis lingüístico y conductual profesional · indicadores del análisis del discurso · operado desde Australia",
  },
};

const LOCALES = { en: "en-AU", it: "it-IT", es: "es-ES" };

// A member's own words, kept exactly as they were written and never translated:
// a testimonial in the member's voice only means something verbatim.
const TESTIMONIAL = {
  text: "Wow, This actually works!!! and the extra features are amazing! I just saved myself a decade of Therapy!",
  author: "princess88",
};

export default function SocialProof({ layout = "stacked", children }) {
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

  // The desktop band: the same three things — the live count, the credential
  // behind it, and a member's own words — laid out as three columns under the
  // tool instead of stacked inside one column beside it.
  if (layout === "band") {
    return (
      <div className="grid grid-cols-3 gap-0">
        <div className="pr-10">
          <p className="flex min-h-[1.15rem] items-baseline gap-3">
            {count !== null &&
            <>
                <span className="text-[3.25rem] font-semibold leading-none tabular-nums text-gold">
                  {count.toLocaleString(LOCALES[lang] || LOCALES.en)}
                </span>
                <span className="text-base text-neutral-300">{copy.messages}</span>
              </>
            }
          </p>
          <p className="mt-5 text-sm leading-relaxed text-neutral-400">{copy.credential}</p>
        </div>

        <figure className="border-l border-neutral-800 px-10">
          <blockquote className="text-[1.35rem] leading-snug text-neutral-200">
            &ldquo;{TESTIMONIAL.text}&rdquo;
          </blockquote>
          <figcaption className="mt-5 text-sm text-neutral-400">
            <span className="mb-3 block h-px w-8 bg-gold/70" />
            — {TESTIMONIAL.author}
          </figcaption>
        </figure>

        <div className="border-l border-neutral-800 pl-10">{children}</div>
      </div>
    );
  }

  return (
    <div className="mt-4 flex flex-col items-center gap-1.5 text-center">
      {/* The line holds its place while the count is still in flight, so the
          proof arriving never shifts the card and footer underneath it. */}
      <p className="flex min-h-[1.15rem] items-center justify-center gap-1.5 text-[13px] text-neutral-300">
        {count !== null &&
        <>
            <MessageSquare className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              <strong className="font-semibold text-neutral-200">{count.toLocaleString(LOCALES[lang] || LOCALES.en)}</strong>{" "}
              {copy.messages}
            </span>
          </>
        }
      </p>
      <p className="text-[13px] text-neutral-300 leading-relaxed">{copy.credential}</p>
      <figure className="mt-1 w-full max-w-md rounded-xl border border-neutral-800 bg-neutral-900/60 px-4 py-3 text-left">
        <blockquote className="text-[13px] leading-relaxed text-neutral-300">
          &ldquo;{TESTIMONIAL.text}&rdquo;
        </blockquote>
        <figcaption className="mt-1.5 text-xs font-medium text-amber-300">— {TESTIMONIAL.author}</figcaption>
      </figure>
    </div>
  );
}