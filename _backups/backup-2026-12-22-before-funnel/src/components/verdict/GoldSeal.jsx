import React from "react";

// The seal that stays on a message once it has been read: the number, struck in
// the brand's own gold, pinned to the bubble's corner. It is the whole memory of
// the idea — scroll back through a chat and the lies you already caught are
// still marked.
export default function GoldSeal({ score }) {
  if (score === undefined || score === null) return null;
  return (
    <span
      className="absolute -top-2.5 -right-2.5 z-10 grid h-7 w-7 place-items-center rounded-full border border-gold-deep/60 bg-gradient-to-br from-gold-light via-gold to-gold-deep text-[11px] font-bold text-black shadow-[0_2px_10px_rgba(0,0,0,0.55)]"
      title={`Read: ${Math.round(score)} of 100`}
    >
      {Math.round(score)}
    </span>
  );
}