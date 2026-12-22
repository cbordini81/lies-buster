import React from "react";

export default function FullMoonIcon({ className = "w-4 h-4" }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="fm-shine" cx="38%" cy="35%" r="70%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="45%" stopColor="#e8e8f0" />
          <stop offset="100%" stopColor="#a8a8b8" />
        </radialGradient>
        <radialGradient id="fm-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* glow */}
      <circle cx="12" cy="12" r="11" fill="url(#fm-glow)" />
      {/* main moon body */}
      <circle cx="12" cy="12" r="9" fill="url(#fm-shine)" stroke="#c0c0d0" strokeWidth="0.5" />
      {/* craters for texture */}
      <circle cx="9" cy="9.5" r="1.2" fill="#b8b8c8" opacity="0.4" />
      <circle cx="15" cy="11" r="0.9" fill="#b8b8c8" opacity="0.35" />
      <circle cx="11" cy="15" r="1.5" fill="#b8b8c8" opacity="0.3" />
      <circle cx="16.5" cy="15.5" r="0.7" fill="#b8b8c8" opacity="0.35" />
      {/* shine highlight */}
      <ellipse cx="9" cy="8.5" rx="3" ry="2" fill="#ffffff" opacity="0.4" />
    </svg>
  );
}