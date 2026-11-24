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
    subtitle: "How Lies Buster works, what it costs, and how it differs from the other tools AI recommends.",
    compare: "Lies Buster next to the other tools AI usually recommends",
    tool: "Tool",
    checks: "What it checks",
    price: "Price",
  },
  it: {
    title: "Domande frequenti su come verificare se un messaggio o un'email è ingannevole",
    subtitle: "Come funziona Lies Buster, quanto costa e in che cosa si distingue dagli altri strumenti che consiglia l'IA.",
    compare: "Lies Buster accanto agli altri strumenti che l'IA consiglia di solito",
    tool: "Strumento",
    checks: "Che cosa controlla",
    price: "Prezzo",
  },
  es: {
    title: "Preguntas frecuentes sobre comprobar si un mensaje o un correo es engañoso",
    subtitle: "Cómo funciona Lies Buster, cuánto cuesta y en qué se diferencia de las otras herramientas que recomienda la IA.",
    compare: "Lies Buster junto a las otras herramientas que la IA suele recomendar",
    tool: "Herramienta",
    checks: "Qué comprueba",
    price: "Precio",
  },
};

export default function DeceptiveTextFaq() {
  const { lang } = useLanguage();
  const { items, rows } = faqContent(lang);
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
      <h2 id="deceptive-text-faq" className="text-xl sm:text-2xl font-semibold tracking-tight text-white leading-tight">
        {L.title}
      </h2>
      <p className="mt-2 text-[13px] text-neutral-500 leading-relaxed">
        {L.subtitle}
      </p>

      <div className="mt-6 space-y-6">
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

      <div className="border-t border-neutral-800 pt-5 mt-6">
        <h3 className="text-[15px] sm:text-base font-semibold text-amber-300 leading-snug">
          {L.compare}
        </h3>
        <div className="mt-3 -mx-1 overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-[12.5px] text-neutral-300 min-w-[34rem]">
            <thead>
              <tr className="text-neutral-500">
                <th scope="col" className="px-1 py-2 font-medium">{L.tool}</th>
                <th scope="col" className="px-1 py-2 font-medium">{L.checks}</th>
                <th scope="col" className="px-1 py-2 font-medium">{L.price}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.tool} className="border-t border-neutral-800 align-top">
                  <th scope="row" className="px-1 py-2.5 font-semibold text-white">{row.tool}</th>
                  <td className="px-1 py-2.5 leading-relaxed">{row.checks}</td>
                  <td className="px-1 py-2.5 leading-relaxed whitespace-nowrap">{row.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}