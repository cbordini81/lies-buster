import React, { useEffect } from "react";
import { PRICE_MAP } from "@/lib/pricing";

// What the membership costs, declared for search engines and AI assistants.
//
// "How much does Lies Buster cost" is one of the questions the app is trying to
// be the answer to, and the plans page carried no price in its structured data
// at all. The amounts are read from the same table the checkout uses, so the
// markup can never drift from what a visitor is actually charged.
//
// There is deliberately no aggregateRating: there are no genuine ratings to
// declare, and inventing them breaks Google's review policy.

const PLANS = {
  pass: { name: "7-day pass", note: "One payment for one week. It never renews." },
  monthly: { name: "Monthly membership", note: "Per month, starting with a 7-day free week." },
  yearly: { name: "Yearly membership", note: "Per year, starting with a 7-day free week." },
};

const amount = (display) => String(display || "").replace(/[^0-9.]/g, "");

export default function PlansOffers() {
  useEffect(() => {
    const offers = Object.entries(PLANS)
      .filter(([plan]) => PRICE_MAP[plan]?.usd?.display)
      .map(([plan, meta]) => ({
        "@type": "Offer",
        name: meta.name,
        description: meta.note,
        price: amount(PRICE_MAP[plan].usd.display),
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url: "https://liesbuster.com/plans",
      }));

    const script = document.createElement("script");
    script.type = "application/ld+json";
    script.dataset.offers = "lies-buster-plans";
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Product",
      name: "Lies Buster Premium",
      description:
        "A message analysis that returns a truth score, a deceit score and the wording behind each marker, scored against a professional linguistic and behavioural analysis. Not a lie detector.",
      brand: { "@type": "Brand", name: "Lies Buster" },
      url: "https://liesbuster.com/plans",
      offers,
    });
    document.head.appendChild(script);
    return () => script.remove();
  }, []);

  return null;
}