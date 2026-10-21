import React, { useRef, useState } from "react";
import { ArrowDown, Loader2 } from "lucide-react";

const THRESHOLD = 64;

// Pull the list down from the top of the page to refresh it. It reads the
// window scroll position, so it behaves like the normal page scroll on a phone
// and stays completely inert with a mouse or trackpad.
export default function PullToRefresh({ onRefresh, children }) {
  const startY = useRef(null);
  const [pull, setPull] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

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
      setPull(0);
      return;
    }
    setPull(Math.min(distance * 0.45, 90));
  };

  const onTouchEnd = async () => {
    if (startY.current === null) return;
    startY.current = null;
    if (pull < THRESHOLD) {
      setPull(0);
      return;
    }
    setPull(THRESHOLD);
    setRefreshing(true);
    try {
      await onRefresh?.();
    } catch (e) {
      // The list shows its own error state.
    }
    setRefreshing(false);
    setPull(0);
  };

  const ready = pull >= THRESHOLD;

  return (
    <div onTouchStart={onTouchStart} onTouchMove={onTouchMove} onTouchEnd={onTouchEnd}>
      <div
        className="flex items-center justify-center overflow-hidden text-muted-foreground transition-all duration-150"
        style={{ height: refreshing ? 44 : pull }}
      >
        {refreshing ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          pull > 0 && <ArrowDown className={`w-5 h-5 transition-transform ${ready ? "rotate-180 text-violet-500" : ""}`} />
        )}
      </div>
      {children}
    </div>
  );
}