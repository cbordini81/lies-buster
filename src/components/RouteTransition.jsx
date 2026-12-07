import React from "react";

// A screen change is a quick fade, drawn by the browser itself.
//
// It used to be a script-driven slide: the whole page — every card, the header,
// the fixed bottom bar — was moved sideways on every frame, and the leaving
// screen had to finish sliding out before the new one could start, so a tap cost
// more than half a second of movement on the main thread. On a phone that is
// what "choppy" feels like. A fade is a single animation the browser runs on the
// compositor with no work per frame, so the new screen is there at once and
// simply resolves into view.
//
// Screens that share a transition key never re-animate against each other, so a
// tab change keeps its page mounted and nothing in progress is lost.
export default function RouteTransition({ transitionKey, children }) {
  return (
    <div key={transitionKey} className="screen-fade">
      {children}
    </div>
  );
}