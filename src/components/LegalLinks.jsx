import React from "react";
import { Link } from "react-router-dom";

const LINKS = [
  // The blog's only door: a quiet footer link, never a card on the front page.
  { to: "/blog", label: "Blog" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms of Use" },
  { to: "/support", label: "Support" },
];

export default function LegalLinks({ className = "" }) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs ${className}`}>
      {LINKS.map((link) => (
        <Link
          key={link.to}
          to={link.to}
          className="text-neutral-500 hover:text-neutral-200 underline-offset-4 hover:underline transition"
        >
          {link.label}
        </Link>
      ))}
    </div>
  );
}