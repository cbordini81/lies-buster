import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Internal links from the tool's own screens into the articles that answer the
// questions people arrive with. They matter twice: a reader who is not ready to
// paste a message has somewhere to go, and the crawler that reads the homepage
// and the FAQ finds the articles from pages it already trusts.
const LINKS = [
  { to: "/blog/how-to-know-if-someone-is-lying", label: "How to know if someone is lying" },
  { to: "/blog/how-to-tell-if-someone-is-lying-in-text-messages", label: "How to tell if someone is lying through text" },
  { to: "/blog/10-signs-of-gaslighting-in-text-messages", label: "10 signs of gaslighting in text messages" },
  { to: "/blog/how-to-respond-to-a-suspicious-text", label: "How to respond to a suspicious text" },
];

const HEADING = {
  en: "Related reading",
  it: "Letture correlate",
  es: "Lecturas relacionadas",
};

export default function RelatedReading({ className = "" }) {
  const { lang } = useLanguage();
  const heading = HEADING[lang] || HEADING.en;

  return (
    <nav className={`text-xs ${className}`} aria-label={heading}>
      <span className="text-neutral-500">{heading}: </span>
      {LINKS.map((link, index) => (
        <React.Fragment key={link.to}>
          {index > 0 && <span className="text-neutral-700"> · </span>}
          <Link
            to={link.to}
            className="text-neutral-400 hover:text-neutral-200 underline-offset-4 hover:underline transition"
          >
            {link.label}
          </Link>
        </React.Fragment>
      ))}
    </nav>
  );
}