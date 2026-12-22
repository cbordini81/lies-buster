import React from "react";

// A screen change is a plain swap: the new screen is there in the same frame the
// old one leaves.
//
// This has been two things before, and both made a tap feel heavy. First a
// script-driven slide: the whole page — every card, the header, the fixed bottom
// bar — was moved sideways on every frame, and the leaving screen had to finish
// sliding out before the new one could start, so a tap cost more than half a
// second of work on the main thread. Then a fade: cheaper per frame, but it
// started from nothing, so the old screen vanished, the page went dark, and the
// new one faded up out of it — and on the heaviest change of all, opening About
// us, that dark gap was long enough to read as a blink.
//
// So there is no animation here at all. The swap is instant, which is the only
// version that cannot stutter, and nothing is left on screen to catch up with.
//
// The wrapper is kept, and keyed, for one reason: a change of address must
// remount the screen rather than reuse it — moving from one blog article to
// another, for instance. Screens that share a transition key keep their page
// mounted, so a tab change loses nothing in progress.
export default function RouteTransition({ transitionKey, children }) {
  return <div key={transitionKey}>{children}</div>;
}