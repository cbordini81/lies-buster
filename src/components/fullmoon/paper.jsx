import React from "react";

// One surface for the whole lunar path: brushed silver folio, a hairline cool
// edge, and a single soft shadow, so the feature reads as one printed plate
// rather than a stack of tinted boxes. Every panel of the Full Moon screen
// draws its colours, type and dividers from here.
//
// The metal is not flat: `.silver-folio` in index.css carries a slow band of
// light that crosses the surface, so the silver reads as moving — which is what
// the plate was before it was flattened into warm paper.
export const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
export const INK = "#232a33";
export const MUTE = "#5d6874";
export const GOLD = "#a8873f";
export const EDGE = "#c2cad4";
export const PLUM = "#63417f";

// The face of the plate: light silver at the top, pewter through the middle,
// and a lit edge at the foot where the metal turns.
const FACE =
  "linear-gradient(168deg, #f9fbfd 0%, #e7ecf1 34%, #d2d9e1 68%, #eff3f7 100%)";
const FACE_TINT =
  "linear-gradient(168deg, #f2f6f9 0%, #dfe5ec 38%, #c7cfd9 72%, #e7ecf1 100%)";

export function FullMoonCard({ children, className = "", tint = false }) {
  return (
    <section
      className={`silver-folio rounded-2xl border shadow-[0_1px_2px_rgba(40,48,58,0.05),0_18px_36px_-28px_rgba(40,48,58,0.55)] ${className}`}
      style={{ borderColor: EDGE, background: tint ? FACE_TINT : FACE }}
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