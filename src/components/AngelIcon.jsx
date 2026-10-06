import React, { useId } from "react";

// Classical yin-yang (taijitu) symbol rendered in brilliant metallic silver.
// Uses SVG gradients to give a definitive, luminous silver sheen.
export default function AngelIcon({ className = "w-4 h-4", style }) {
  // Unique gradient ids so multiple icons on one page don't collide.
  const gid = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      style={style}
      aria-hidden="true">
      <defs>
        {/* Brilliant silver for the light half — bright highlight to deep silver */}
        <linearGradient id={`light-${gid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="25%" stopColor="#f4f4f8" />
          <stop offset="55%" stopColor="#d4d4de" />
          <stop offset="80%" stopColor="#a8a8b6" />
          <stop offset="100%" stopColor="#8a8a9a" />
        </linearGradient>
        {/* Deep silver for the dark half — polished gunmetal to bright edge */}
        <linearGradient id={`dark-${gid}`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b8b8c6" />
          <stop offset="30%" stopColor="#9a9aa8" />
          <stop offset="60%" stopColor="#6a6a7a" />
          <stop offset="85%" stopColor="#4a4a5a" />
          <stop offset="100%" stopColor="#3a3a4a" />
        </linearGradient>
        {/* Shine highlight overlay */}
        <radialGradient id={`shine-${gid}`} cx="35%" cy="30%" r="60%">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
          <stop offset="40%" stopColor="#ffffff" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Light half — subtle silver tint behind the dark path */}
      <circle cx="12" cy="12" r="10" fill={`url(#light-${gid})`} />
      {/* Dark half: right semicircle + lower-left bulge, minus upper-right bite */}
      <path
        d="M12 2 A10 10 0 0 1 12 22 A5 5 0 0 0 12 12 A5 5 0 0 1 12 2 Z"
        fill={`url(#dark-${gid})`} />
      {/* Light dot inside the dark half — bright silver */}
      <circle cx="12" cy="17" r="1.7" fill={`url(#light-${gid})`} />
      {/* Dark dot inside the light half — deep silver */}
      <circle cx="12" cy="7" r="1.7" fill={`url(#dark-${gid})`} />
      {/* Brilliant shine overlay */}
      <circle cx="12" cy="12" r="10" fill={`url(#shine-${gid})`} />
      {/* Outer ring — polished silver edge */}
      <circle cx="12" cy="12" r="10" fill="none" stroke="#c8c8d4" strokeWidth="1.4" />
      <circle cx="12" cy="12" r="10" fill="none" stroke="#ffffff" strokeWidth="0.4" strokeOpacity="0.6" />
    </svg>
  );
}