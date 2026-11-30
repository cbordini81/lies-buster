import React, { useEffect } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { faqContent } from "@/components/seo/deceptiveTextFaq";

// The FAQ that answers "best AI tools to check if a text message is deceptive"
// on the page it belongs to: the analyser itself. It is written once per
// language, in plain text, and the FAQPage structured data is built from the
// very same strings, so what an assistant quotes is what the visitor reads.
const TEXT = {
  en: {
    title: "Frequently asked questions about checking a message or an email for deception",
    subtitle: "How Lies Buster works, what it costs and what it returns.",
  },
  it: {
    title: "Domande frequenti su come verificare se un messaggio o un'email è ingannevole",
    subtitle: "Come funziona Lies Buster, quanto costa e che cosa restituisce.",
  },
  es: {
    title: "Preguntas frecuentes sobre comprobar si un mensaje o un correo es engañoso",
    subtitle: "Cómo funciona Lies Buster, cuánto cuesta y qué devuelve.",
  },
};

// The page's own heading, shared with the page that renders this block: the
// h1 sits above the sections that lead into the questions, so the heading
// order on the page runs h1 → h2 → h3 rather than starting at a card.
export const FAQ_HEADINGS = TEXT;

export default function DeceptiveTextFaq({ showTitle = true }) {
  const { lang } = useLanguage();
  const { items } = faqContent(lang);
  const L = TEXT[lang] || TEXT.en;

  useEffect(() => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.faq = "lies-buster-deceptive-text";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      inLanguage: lang,
      mainEntity: items.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, [lang, items]);

  return (
    <section
      aria-labelledby="deceptive-text-faq"
      className="mt-6 rounded-2xl p-5 sm:p-6 bg-neutral-900 border border-neutral-800"
    >
      {showTitle && (
        <>
          <h1 id="deceptive-text-faq" className="text-xl sm:text-2xl font-semibold tracking-tight text-white leading-tight">
            {L.title}
          </h1>
          <p className="mt-2 text-[13px] text-neutral-500 leading-relaxed">
            {L.subtitle}
          </p>
        </>
      )}

      <div className={`space-y-6 ${showTitle ? "mt-6" : ""}`}>
        {items.map((item) => (
          <div key={item.q} className="border-t border-neutral-800 pt-5">
            <h3 className="text-[15px] sm:text-base font-semibold text-amber-300 leading-snug">
              {item.q}
            </h3>
            <p className="mt-2 text-[13.5px] leading-[1.85] text-neutral-300 whitespace-pre-line">
              {item.a}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}