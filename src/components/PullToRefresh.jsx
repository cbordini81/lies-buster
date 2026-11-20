import React, { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import { ArrowDown, Loader2 } from "lucide-react";

// A short pull is enough: the strip follows the finger at nine tenths of its
// travel, so roughly fifty pixels of movement arms the refresh.
const THRESHOLD = 44;
const MAX_PULL = 96;
// A short spring, so the strip settles the way a native list does.
const SETTLE = { type: "spring", stiffness: 320, damping: 32, mass: 0.7 };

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
// which is why pulling appeared to do nothing. In the narrow phone layout a
// mouse drag counts as a pull too, so the gesture can be checked in a browser.
export default function PullToRefresh({ onRefresh, children }) {
  const pull = useMotionValue(0);
  const [refreshing, setRefreshing] = useState(false);
  const [ready, setReady] = useState(false);
  const hostRef = useRef(null);
  const self = useRef({});
  const busy = useRef(false);
  // Kept in a ref so re-renders never re-attach the listeners.
  const refreshRef = useRef(onRefresh);
  refreshRef.current = onRefresh;

  const opacity = useTransform(pull, [0, THRESHOLD], [0, 1]);
  const rotate = useTransform(pull, [0, THRESHOLD], [0, 180]);
  // Only a crossing of the threshold re-renders: updating state on every frame
  // of the pull re-rendered the whole screen underneath it, dozens of times per
  // gesture.
  useMotionValueEvent(pull, "change", (value) =>
    setReady((wasReady) => (value >= THRESHOLD) === wasReady ? wasReady : !wasReady)
  );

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
    let mouseStart = null;
    // A bounced or fractional offset is still the top of the page.
    const atTop = () => scrollPosition() <= 2;

    // The strip settles back, or refreshes, whichever the pull earned.
    const finish = async () => {
      if (pull.get() < THRESHOLD) {
        animate(pull, 0, SETTLE);
        return;
      }
      busy.current = true;
      setRefreshing(true);
      animate(pull, 44, SETTLE);
      try {
        await refreshRef.current?.();
      } catch (error) {
        // The screen shows its own error state.
      }
      setRefreshing(false);
      await animate(pull, 0, SETTLE);
      busy.current = false;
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
      const distance = event.touches[0].clientY - startY;
      if (distance <= 0 || !atTop()) {
        startY = null;
        pull.set(0);
        return;
      }
      // Holding the gesture is what stops the WebView scrolling and bouncing
      // underneath the strip while the member pulls.
      if (event.cancelable) event.preventDefault();
      // The strip follows nine tenths of the finger travel, so an ordinary
      // short pull reaches the threshold instead of needing a long swipe.
      pull.set(Math.min(distance * 0.9, MAX_PULL));
    };

    const end = async () => {
      if (startY === null) return;
      startY = null;
      await finish();
    };

    // Phones are the target, but the phone layout is also tested in a browser
    // window with a mouse — and there a swipe never produces a touch event, so
    // pulling appeared to do nothing. In the narrow phone layout a mouse drag
    // down from the top of the screen now works exactly like a finger; wide
    // desktop windows keep their normal drag and text-selection behaviour.
    const mouseAllowed = (event) =>
      event.pointerType === "mouse" &&
      window.innerWidth < 768 &&
      !event.target?.closest?.("input, textarea, select, [contenteditable='true']");

    const mouseDown = (event) => {
      if (!mouseAllowed(event) || busy.current || !atTop() || innermost() !== self.current) {
        mouseStart = null;
        return;
      }
      mouseStart = event.clientY;
    };

    const mouseMove = (event) => {
      if (mouseStart === null || busy.current) return;
      const distance = event.clientY - mouseStart;
      if (distance <= 4) return;
      if (!atTop() || innermost() !== self.current) {
        mouseStart = null;
        pull.set(0);
        return;
      }
      // Dragging would otherwise paint a text selection across the page.
      document.body.classList.add("select-none");
      pull.set(Math.min(distance * 0.9, MAX_PULL));
    };

    const mouseUp = async () => {
      if (mouseStart === null) return;
      mouseStart = null;
      document.body.classList.remove("select-none");
      await finish();
    };

    document.addEventListener("touchstart", start, { passive: true });
    document.addEventListener("touchmove", move, { passive: false });
    document.addEventListener("touchend", end);
    document.addEventListener("touchcancel", end);
    document.addEventListener("pointerdown", mouseDown);
    document.addEventListener("pointermove", mouseMove);
    document.addEventListener("pointerup", mouseUp);
    document.addEventListener("pointercancel", mouseUp);
    return () => {
      document.removeEventListener("touchstart", start);
      document.removeEventListener("touchmove", move);
      document.removeEventListener("touchend", end);
      document.removeEventListener("touchcancel", end);
      document.removeEventListener("pointerdown", mouseDown);
      document.removeEventListener("pointermove", mouseMove);
      document.removeEventListener("pointerup", mouseUp);
      document.removeEventListener("pointercancel", mouseUp);
      document.body.classList.remove("select-none");
    };
  }, [pull]);

  return (
    <div ref={hostRef}>
      <motion.div
        style={{ height: pull, opacity }}
        className="flex items-center justify-center overflow-hidden text-muted-foreground"
      >
        {refreshing ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <motion.span style={{ rotate }}>
            <ArrowDown className={`w-5 h-5 ${ready ? "text-violet-500" : ""}`} />
          </motion.span>
        )}
      </motion.div>
      {children}
    </div>
  );
}