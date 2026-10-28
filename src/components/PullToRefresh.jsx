import React, { useRef, useState } from "react";
import { animate, motion, useMotionValue, useMotionValueEvent, useTransform } from "framer-motion";
import { ArrowDown, Loader2 } from "lucide-react";

const THRESHOLD = 64;
// A short spring, so the strip settles the way a native list does.
const SETTLE = { type: "spring", stiffness: 320, damping: 32, mass: 0.7 };

// Pull the content down from the top of the page to refresh it. It reads the
// window scroll position, so it behaves like the normal page scroll on a phone
// and stays completely inert with a mouse or trackpad. A framer-motion value
// carries the gesture: the strip follows the finger, springs back when the pull
// is short, and holds while the work runs.
export default function PullToRefresh({ onRefresh, children }) {
  const pull = useMotionValue(0);
  const [refreshing, setRefreshing] = useState(false);
  const [ready, setReady] = useState(false);
  const startY = useRef(null);

  const opacity = useTransform(pull, [0, THRESHOLD], [0, 1]);
  const rotate = useTransform(pull, [0, THRESHOLD], [0, 180]);
  useMotionValueEvent(pull, "change", (value) => setReady(value >= THRESHOLD));

  const onTouchStart = (event) => {
    if (refreshing || window.scrollY > 0) {
      startY.current = null;
      return;
    }
    startY.current = event.touches[0].clientY;
  };

  const onTouchMove = (event) => {
    if (startY.current === null || refreshing) return;
    const distance = event.touches[0].clientY - startY.current;
    if (distance <= 0 || window.scrollY > 0) {
      pull.set(0);
      return;
    }
    // Rubber band: the further it travels, the less it follows the finger.
    pull.set(Math.min(distance * 0.45, 90));
  };

  const onTouchEnd = async () => {
    if (startY.current === null) return;
    startY.current = null;
    if (pull.get() < THRESHOLD) {
      animate(pull, 0, SETTLE);
      return;
    }
    setRefreshing(true);
    animate(pull, 44, SETTLE);
    try {
      await onRefresh?.();
    } catch (e) {
      // The screen shows its own error state.
    }
    setRefreshing(false);
    await animate(pull, 0, SETTLE);
  };

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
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