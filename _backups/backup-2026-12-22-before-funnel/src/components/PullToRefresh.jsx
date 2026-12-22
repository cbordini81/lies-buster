import React, { useEffect, useRef, useState } from "react";
import { ArrowDown, Loader2 } from "lucide-react";

// A short pull is enough: the strip follows the finger at nine tenths of its
// travel, so roughly fifty pixels of movement arms the refresh.
const THRESHOLD = 44;
const MAX_PULL = 96;
// How long the strip takes to settle back, in milliseconds.
const SETTLE = 260;

// Screens nest pull-to-refresh areas (a list inside a tab inside a page), so
// every mounted area registers itself here and only the innermost one on
// screen answers a swipe. Without that, one pull fired several refreshes at
// once and each area fought the others for the same movement.
const mounted = [];

const innermost = () => {
  let chosen = null;
  let deepest = -1;
  mounted.forEach((candidate) => {
    let depth = 0;
    mounted.forEach((other) => {
      if (other !== candidate && other.el?.contains(candidate.el)) depth += 1;
    });
    if (depth >= deepest) {
      deepest = depth;
      chosen = candidate;
    }
  });
  return chosen;
};

// The page can scroll on the root element or, on some phone web views, on the
// body — reading every one of them means "at the top" is always answered
// correctly, so the pull never takes over a gesture that is really a scroll.
const scrollPosition = () =>
  window.scrollY ||
  document.scrollingElement?.scrollTop ||
  document.documentElement.scrollTop ||
  document.body.scrollTop ||
  0;

// Pull the content down from the top of the screen to refresh it.
//
// The touch listeners sit on the document rather than on this component's own
// box. On a phone the swipe often starts over the fixed top bar or on a short
// list, and a listener bound to the content alone never saw those gestures —
// which is why pulling appeared to do nothing. A mouse drag is deliberately not
// a pull: in a browser window that is how text is selected, and treating it as a
// swipe slid the whole page under the pointer.
//
// The strip is moved by writing its own style, never through React state: a
// state update on every frame of the pull re-rendered the whole screen
// underneath it, dozens of times per gesture. That is also why no animation
// library is involved here — the movement is a plain CSS transition, which the
// browser runs on its own without shipping a framework to draw a 44px strip.
export default function PullToRefresh({ onRefresh, children }) {
  const [refreshing, setRefreshing] = useState(false);
  const [ready, setReady] = useState(false);
  const hostRef = useRef(null);
  const stripRef = useRef(null);
  const arrowRef = useRef(null);
  const self = useRef({});
  const busy = useRef(false);
  const distance = useRef(0);
  // Kept in a ref so re-renders never re-attach the listeners.
  const refreshRef = useRef(onRefresh);
  refreshRef.current = onRefresh;

  useEffect(() => {
    self.current.el = hostRef.current;
    mounted.push(self.current);
    return () => {
      const index = mounted.indexOf(self.current);
      if (index >= 0) mounted.splice(index, 1);
    };
  }, []);

  useEffect(() => {
    let startY = null;
    // A bounced or fractional offset is still the top of the page.
    const atTop = () => scrollPosition() <= 2;

    // Draws the strip at a given travel. With `settle`, the browser animates
    // the change instead of the strip following the finger frame by frame.
    const paint = (value, settle = false) => {
      distance.current = value;
      const strip = stripRef.current;
      if (strip) {
        strip.style.transition = settle
          ? `height ${SETTLE}ms cubic-bezier(0.22, 1, 0.36, 1), opacity ${SETTLE}ms ease-out`
          : "none";
        strip.style.height = `${value}px`;
        strip.style.opacity = String(Math.min(1, value / THRESHOLD));
      }
      if (arrowRef.current) {
        arrowRef.current.style.transition = settle ? `transform ${SETTLE}ms ease-out` : "none";
        arrowRef.current.style.transform = `rotate(${Math.min(180, (value / THRESHOLD) * 180)}deg)`;
      }
      // Only a crossing of the threshold re-renders, which is what colours the
      // arrow. Every other frame leaves the screen underneath untouched.
      setReady((wasReady) => ((value >= THRESHOLD) === wasReady ? wasReady : !wasReady));
    };

    // The strip settles back, or refreshes, whichever the pull earned.
    const finish = async () => {
      if (distance.current < THRESHOLD) {
        paint(0, true);
        return;
      }
      busy.current = true;
      setRefreshing(true);
      paint(THRESHOLD, true);
      try {
        await refreshRef.current?.();
      } catch (error) {
        // The screen shows its own error state.
      }
      setRefreshing(false);
      paint(0, true);
      // The finger is ignored until the strip has settled, so a second pull
      // cannot start on top of the first one's animation.
      window.setTimeout(() => {
        busy.current = false;
      }, SETTLE);
    };

    const start = (event) => {
      if (busy.current || event.touches.length !== 1 || !atTop() || innermost() !== self.current) {
        startY = null;
        return;
      }
      startY = event.touches[0].clientY;
    };

    const move = (event) => {
      if (startY === null || busy.current) return;
      if (innermost() !== self.current) {
        startY = null;
        return;
      }
      const travel = event.touches[0].clientY - startY;
      if (travel <= 0 || !atTop()) {
        startY = null;
        paint(0);
        return;
      }
      // Holding the gesture is what stops the WebView scrolling and bouncing
      // underneath the strip while the member pulls.
      if (event.cancelable) event.preventDefault();
      // The strip follows nine tenths of the finger travel, so an ordinary
      // short pull reaches the threshold instead of needing a long swipe.
      paint(Math.min(travel * 0.9, MAX_PULL));
    };

    const end = async () => {
      if (startY === null) return;
      startY = null;
      await finish();
    };

    document.addEventListener("touchstart", start, { passive: true });
    document.addEventListener("touchmove", move, { passive: false });
    document.addEventListener("touchend", end);
    document.addEventListener("touchcancel", end);
    return () => {
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchmove", move);
      document.removeEventListener("touchend", end);
      document.removeEventListener("touchcancel", end);
    };
  }, []);

  return (
    <div ref={hostRef}>
      <div
        ref={stripRef}
        style={{ height: 0, opacity: 0 }}
        className="flex items-center justify-center overflow-hidden text-muted-foreground"
      >
        {refreshing ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <span ref={arrowRef} style={{ display: "inline-block" }}>
            <ArrowDown className={`w-5 h-5 ${ready ? "text-violet-500" : ""}`} />
          </span>
        )}
      </div>
      {children}
    </div>
  );
}