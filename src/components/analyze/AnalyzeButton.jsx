import React from "react";
import { Image } from "@/components/ui/image";
import { LOGO_URL } from "@/components/BrandMark";
import { cn } from "@/lib/utils";

// The one filled action in the analyser, in the app's own metal.
//
// One component, so the phone and the desktop cannot drift apart, and so the
// metal itself is written once — `.gold-button` in index.css — instead of being
// retyped on every screen that carries it.
//
// On Android that definition is what makes this feel like a button rather than
// a picture. The phone's web view keeps :hover on whatever was tapped last, so
// the old hover glow left the gold permanently lit after a single press until
// something else on the page was touched; hover now applies only where a real
// pointer hovers. The press pushes the metal in instead of only shrinking it,
// and the tap highlight and double-tap zoom are off, so a second quick tap
// lands as a second tap instead of a zoom.
export default function AnalyzeButton({ analyzing, disabled, onClick, label, busyLabel, className }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-busy={analyzing || undefined}
      className={cn(
        "gold-button flex w-full items-center justify-center rounded-xl px-4 font-semibold text-neutral-950",
        className
      )}
    >
      {analyzing ? (
        // A reading in progress says so with a spinner in the button's own ink,
        // rather than a pulsing mark: on the phone the gold is the loudest thing
        // on the screen, and this is where the wait is answered.
        <span
          aria-hidden="true"
          className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-neutral-900/25 border-t-neutral-900"
        />
      ) : (
        // The brand mark itself, on its own dark disc. The mask is gold, so laid
        // straight onto gold it disappeared; the disc is the same black the
        // header gives it, and it makes the button carry the brand rather than a
        // generic tick. Decorative: the label beside it already says what the
        // button does.
        <span className="mr-2 grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded-full bg-neutral-950 ring-1 ring-black/40">
          <Image src={LOGO_URL} alt="" className="h-[19px] w-[19px]" fittingType="fit" />
        </span>
      )}
      {analyzing ? busyLabel : label}
    </button>
  );
}