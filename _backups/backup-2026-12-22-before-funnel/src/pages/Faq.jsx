import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import DeceptiveTextFaq, { FAQ_HEADINGS } from "@/components/seo/DeceptiveTextFaq";
import FaqIntro from "@/components/seo/FaqIntro";
import MethodologySection from "@/components/features/MethodologySection";
import FaqFooter from "@/components/seo/FaqFooter";
import RelatedReading from "@/components/RelatedReading";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { applyHead } from "@/lib/blogHead";

// The page's own title and description. Without them it was served under the
// route's bare name ("Faq | Lies Buster") with no description at all, which is
// what a content review reads as an unfinished page.
const HEAD = {
  en: {
    title: "Lies Buster FAQ: How to Tell If a Message Is Deceptive",
    description:
      "What the truth and deceit scores mean, which wording the analysis reacts to, what Lies Buster costs, and how your message is handled. Answered in plain language.",
  },
  it: {
    title: "Domande frequenti — un messaggio è ingannevole? | Lies Buster",
    description:
      "Che cosa significano i punteggi di verità e di inganno, a quali parole reagisce l'analisi, quanto costa Lies Buster e come viene trattato il tuo messaggio.",
  },
  es: {
    title: "Preguntas frecuentes — ¿es engañoso un mensaje? | Lies Buster",
    description:
      "Qué significan las puntuaciones de verdad y de engaño, a qué palabras reacciona el análisis, cuánto cuesta Lies Buster y cómo se trata tu mensaje.",
  },
};

// The full FAQ, one click from the analyser instead of underneath it, so the
// landing page is the tool and the questions get a page of their own — open to
// anyone, no account, still carrying its FAQPage structured data.
export default function Faq() {
  const { lang } = useLanguage();
  const back =
    lang === "it" ? "Torna all'analisi" :
    lang === "es" ? "Volver al análisis" :
    "Back to the analyser";
  const H = FAQ_HEADINGS[lang] || FAQ_HEADINGS.en;

  useEffect(() => {
    const head = HEAD[lang] || HEAD.en;
    return applyHead({
      title: head.title,
      description: head.description,
      canonical: "https://liesbuster.com/faq",
      type: "website",
    });
  }, [lang]);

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
        {/* The page's one h1, above every section on it. */}
        <header className="mt-6">
          {/* The id is the one the questions card labels itself by, so the
              section keeps an accessible name now that its own heading has
              moved up here. */}
          <h1 id="deceptive-text-faq" className="text-2xl sm:text-3xl font-semibold tracking-tight text-white leading-tight">
            {H.title}
          </h1>
          <p className="mt-2 text-sm text-neutral-400 leading-relaxed">{H.subtitle}</p>
        </header>

        {/* Then what the page answers and how a score is read, so it opens as
            an article rather than a bare list of questions. */}
        <FaqIntro />

        <DeceptiveTextFaq showTitle={false} />

        {/* How the reading is made, in quotable terms: the answers say what a
            score means, this says what the analysis actually looks at. */}
        <MethodologySection />

        {/* The articles behind the questions, linked from the page itself. */}
        <RelatedReading className="mt-10" />

        {/* Who is behind the answers, and the way on from the page: the blog
            included, which used to be its only other link. */}
        <FaqFooter />
      </div>
    </div>
  );
}