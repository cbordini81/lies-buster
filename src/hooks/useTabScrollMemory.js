import { useEffect, useRef } from "react";

// Each tab keeps its own place in the page — its own stack. Leaving a tab
// remembers how far the member had scrolled, and coming back puts them there
// again, so flipping between tabs never costs the position in a list they were
// reading. A tab opened for the first time starts at the top.
const positions = new Map();

export default function useTabScrollMemory(tab) {
  const lastTab = useRef(tab);

  useEffect(() => {
    if (lastTab.current === tab) return;
    positions.set(lastTab.current, window.scrollY);
    lastTab.current = tab;
    const target = positions.get(tab) || 0;

    // A tab that has not painted its content yet is shorter than the position
    // it should return to, so a single attempt lands back at the top. Retry
    // briefly until the page is tall enough to hold the stored position.
    let frame = 0;
    let attempt = 0;
    const restore = () => {
      if (target > 0 && window.scrollY < target - 2 && attempt < 8) {
        window.scrollTo({ top: target, left: 0, behavior: "instant" });
        attempt += 1;
        frame = requestAnimationFrame(() => setTimeout(restore, 60));
        return;
      }
      window.scrollTo({ top: target, left: 0, behavior: "instant" });
    };
    frame = requestAnimationFrame(restore);

    return () => cancelAnimationFrame(frame);
  }, [tab]);
}