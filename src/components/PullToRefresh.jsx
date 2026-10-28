import React, { useEffect, useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import { ArrowDown, Loader2 } from "lucide-react";

const THRESHOLD = 64;
// A short spring, so the strip settles the way a native list does.
const SETTLE = { type: "spring", stiffness: 320, damping: 32, mass: 0.7 };

// Pull the content down from the top of the page to refresh it.
//
// The touch listeners are attached natively with passive:false rather than
// through React props. Inside the iOS WebView the browser's own rubber-band
// scroll claims the drag first, so a React (passive) handler never gets to
// move the strip and the pull silently did nothing. Owning the gesture here
// with preventDefault is what makes it work on a phone; the whole component
// stays inert with a mouse or trackpad.
export default function PullToRefresh({ onRefresh, children }) {
  const pull = useMotionValue(0);
  const [refreshing, setRefreshing] = useState(false);
  const [ready, setReady] = useState(false);
  const hostRef = useRef(null);
  const startY = useRef(null);
  const busy = useRef(false);
  // Kept in a ref so re-renders never re-attach the native listeners.
  const refreshRef = useRef(onRefresh);
  refreshRef.current = onRefresh;

  const opacity = useTransform(pull, [0, THRESHOLD], [0, 1]);
  const rotate = useTransform(pull, [0, THRESHOLD], [0, 180]);
  useMotionValueEvent(pull, "change", (value) => setReady(value >= THRESHOLD));

  useEffect(() => {
    const node = hostRef.current;
    if (!node) return;

    const atTop = () => (window.scrollY || document.documentElement.scrollTop || 0) <= 0;

    const start = (event) => {
      if (busy.current || event.touches.length !== 1 || !atTop()) {
        startY.current = null;
        return;
      }
      startY.current = event.touches[0].clientY;
    };

    const move = (event) => {
      if (startY.current === null || busy.current) return;
      const distance = event.touches[0].clientY - startY.current;
      if (distance <= 0 || !atTop()) {
        startY.current = null;
        pull.set(0);
        return;
      }
      // Holding the gesture is what stops the WebView scrolling/refreshing
      // underneath the strip while the member pulls.
      if (event.cancelable) event.preventDefault();
      // Rubber band: the further it travels, the less it follows the finger.
      pull.set(Math.min(distance * 0.45, 90));
    };

    const end = async () => {
      if (startY.current === null) return;
      startY.current = null;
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

    node.addEventListener("touchstart", start, { passive: true });
    node.addEventListener("touchmove", move, { passive: false });
    node.addEventListener("touchend", end);
    node.addEventListener("touchcancel", end);
    return () => {
      node.removeEventListener("touchstart", start);
      node.removeEventListener("touchmove", move);
      node.removeEventListener("touchend", end);
      node.removeEventListener("touchcancel", end);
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