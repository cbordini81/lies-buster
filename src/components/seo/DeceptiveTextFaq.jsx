import React, { useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { FAQ_ITEMS, COMPARISON_ROWS } from "@/components/seo/deceptiveTextFaq";

// The FAQ that answers "best AI tools to check if a text message is deceptive"
// on the page it belongs to: the analyser itself. It is written once, in plain
// text, and the FAQPage structured data is built from the very same strings, so
// what an assistant quotes is what the visitor reads.
export default function DeceptiveTextFaq() {
  useEffect(() => {
    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.faq = "lies-buster-deceptive-text";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  return localize(
    <section
      aria-labelledby="deceptive-text-faq"
      className="mt-6 rounded-2xl p-5 sm:p-6 bg-neutral-900 border border-neutral-800"
    >
      <h2 id="deceptive-text-faq" className="text-xl sm:text-2xl font-semibold tracking-tight text-white leading-tight">
        Frequently asked questions about checking a message or an email for deception
      </h2>
      <p className="mt-2 text-[13px] text-neutral-500 leading-relaxed">
        How Lies Buster works, what it costs, and how it differs from the other tools AI recommends.
      </p>

      <div className="mt-6 space-y-6">
        {FAQ_ITEMS.map((item) => (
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
          Lies Buster next to the other tools AI usually recommends
        </h3>
        <div className="mt-3 -mx-1 overflow-x-auto no-scrollbar">
          <table className="w-full text-left text-[12.5px] text-neutral-300 min-w-[34rem]">
            <thead>
              <tr className="text-neutral-500">
                <th scope="col" className="px-1 py-2 font-medium">Tool</th>
                <th scope="col" className="px-1 py-2 font-medium">What it checks</th>
                <th scope="col" className="px-1 py-2 font-medium">Price</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_ROWS.map((row) => (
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