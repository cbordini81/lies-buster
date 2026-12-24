import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const LINKS = [
  { to: "/privacy", key: "auth.privacyPolicy" },
  { to: "/terms", key: "auth.termsOfUse" },
  { to: "/support", key: "auth.support" },
];

export default function LegalLinks({ className = "" }) {
  const { t } = useLanguage();
  return (
    <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs ${className}`}>
      {LINKS.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className="text-neutral-500 hover:text-neutral-200 underline-offset-4 hover:underline transition"
        >
          {t(link.key)}
        </Link>
      ))}
    </div>
  );
}