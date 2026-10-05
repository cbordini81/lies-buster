import React from "react";

export default function AngelIcon({ className = "w-4 h-4", style }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden="true">
      {/* Halo */}
      <ellipse cx="12" cy="3.4" rx="3.2" ry="1" />
      {/* Head */}
      <circle cx="12" cy="6.6" r="1.7" />
      {/* Left wing */}
      <path d="M10.6 8.2 C 7.5 7.2, 4.2 7.8, 2.4 10.6 C 4 10.3, 5.6 10.6, 6.9 11.6 C 5.2 11.4, 3.4 12, 2.2 13.4 C 4 13.2, 5.6 13.6, 7 14.6 C 8.4 13.6, 9.8 12.4, 10.6 10.8 Z" />
      {/* Right wing */}
      <path d="M13.4 8.2 C 16.5 7.2, 19.8 7.8, 21.6 10.6 C 20 10.3, 18.4 10.6, 17.1 11.6 C 18.8 11.4, 20.6 12, 21.8 13.4 C 20 13.2, 18.4 13.6, 17 14.6 C 15.6 13.6, 14.2 12.4, 13.4 10.8 Z" />
      {/* Body / robe */}
      <path d="M9 9.4 C 8.4 12, 8.2 16, 8 20 L 16 20 C 15.8 16, 15.6 12, 15 9.4 C 14 10, 13 10.3, 12 10.3 C 11 10.3, 10 10, 9 9.4 Z" />
    </svg>
  );
}