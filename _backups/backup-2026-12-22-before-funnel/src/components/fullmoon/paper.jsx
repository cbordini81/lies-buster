import React from "react";

// One paper system for the whole lunar path: warm ivory surfaces, a hairline
// edge and a single soft shadow, so the feature reads as one printed folio
// rather than a stack of tinted boxes. Every panel of the Full Moon screen
// draws its colours, type and dividers from here.
export const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
export const INK = "#2a231c";
export const MUTE = "#7a6a55";
export const GOLD = "#a8873f";
export const EDGE = "#e7decd";
export const PLUM = "#6d3f7d";

export function FullMoonCard({ children, className = "", tint = false }) {
  return (
    <section
      className={`rounded-2xl border shadow-[0_1px_2px_rgba(42,35,28,0.03),0_18px_36px_-30px_rgba(42,35,28,0.45)] ${
        tint ? "bg-[#f7f2e8]" : "bg-[#fbf8f2]"
      } ${className}`}
      style={{ borderColor: EDGE }}
    >
      {children}
    </section>
  );
}

// A quiet small-caps label followed by a hairline that runs to the edge of the
// card — the only heading style the lunar panels use.
export function SectionLabel({ icon: Icon, children }) {
  return (
    <div className="flex items-center gap-2.5 mb-4">
      {Icon ? <Icon className="w-[13px] h-[13px] shrink-0" style={{ color: GOLD }} /> : null}
      <span
        className="text-[10px] font-semibold uppercase tracking-[0.22em] shrink-0"
        style={{ fontFamily: SERIF, color: GOLD }}
      >
        {children}
      </span>
      <span className="flex-1 h-px" style={{ background: EDGE }} />
    </div>
  );
}

// The crescent rule that closes a header: two hairlines and a small moon.
export function Ornament() {
  return (
    <div className="flex items-center justify-center gap-3">
      <span className="h-px w-9" style={{ background: EDGE }} />
      <span className="text-[11px] leading-none" style={{ color: GOLD }}>
        ☾
      </span>
      <span className="h-px w-9" style={{ background: EDGE }} />
    </div>
  );
}