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
    // After the router has reset the scroll and the new tab has painted.
    const raf = requestAnimationFrame(() =>
      window.scrollTo({ top: target, left: 0, behavior: "instant" })
    );
    return () => cancelAnimationFrame(raf);
  }, [tab]);
}