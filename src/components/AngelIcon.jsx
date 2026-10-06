import React from "react";

// Classical yin-yang (taijitu) symbol for the Soul feature.
export default function AngelIcon({ className = "w-4 h-4", style }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true">
      {/* Light half — subtle tint behind the dark path */}
      <circle cx="12" cy="12" r="10" fill="currentColor" fillOpacity="0.14" />
      {/* Dark half: right semicircle + lower-left bulge, minus upper-right bite */}
      <path
        d="M12 2 A10 10 0 0 1 12 22 A5 5 0 0 0 12 12 A5 5 0 0 1 12 2 Z"
        fill="currentColor" />
      {/* Light dot inside the dark half */}
      <circle cx="12" cy="17" r="1.7" fill="#ffffff" />
      {/* Dark dot inside the light half */}
      <circle cx="12" cy="7" r="1.7" fill="currentColor" />
      {/* Outer ring */}
      <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}