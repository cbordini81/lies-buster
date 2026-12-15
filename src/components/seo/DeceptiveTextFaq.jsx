import React from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
// The extension is written out on purpose. This folder also holds
// DeceptiveTextFaq.jsx, which differs from this module by one capital letter;
// on a case-insensitive disk (every Mac) a resolver left to guess the extension
// can land on that component instead, which exports no faqContent at all.
import { faqContent } from "@/components/seo/deceptiveTextFaq.js";

// The FAQ that answers the questions a person asks before trusting a message,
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

  // The structured data is rendered as part of the page itself, not appended to
  // the head after the fact: the platform serves crawlers a snapshot of the
  // rendered page, and a script added to the head by JavaScript is not in that
  // snapshot — only what the page actually rendered is. A JSON-LD block in the
  // body is valid and reaches the crawler, which is the whole point of it.
  const faqSchema = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: lang,
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: { "@type": "Answer", text: item.a },
    })),
  });

  return (
    <section
      aria-labelledby="deceptive-text-faq"
      className="mt-6 rounded-2xl p-5 sm:p-6 bg-neutral-900 border border-neutral-800"
    >
      <script
        type="application/ld+json"
        data-faq="lies-buster-deceptive-text"
        dangerouslySetInnerHTML={{ __html: faqSchema }}
      />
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