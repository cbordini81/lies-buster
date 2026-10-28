import React, { useRef } from "react";
import { useNavigationType } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

// iOS-style screen transitions: a forward navigation pushes the new screen in
// from the right while the old one steps aside, and a back navigation (a POP
// from the phone's back gesture) slides it back out the other way.
//
// Screens that share a transition key never animate against each other, so a
// tab change keeps its page mounted and nothing in progress is lost.
const EASE = [0.32, 0.72, 0, 1];

const screen = {
  enter: (direction) => ({ x: direction > 0 ? "100%" : "-30%", opacity: direction > 0 ? 1 : 0.7 }),
  center: { x: 0, opacity: 1 },
  exit: (direction) => ({ x: direction > 0 ? "-30%" : "100%", opacity: direction > 0 ? 0.7 : 1 }),
};

export default function RouteTransition({ transitionKey, children }) {
  const navigationType = useNavigationType();
  const lastKey = useRef(transitionKey);
  const direction = useRef(1);

  // Worked out during render, so the leaving screen already knows which way it
  // should be moving.
  if (transitionKey !== lastKey.current) {
    direction.current = navigationType === "POP" ? -1 : 1;
    lastKey.current = transitionKey;
  }

  return (
    <AnimatePresence mode="wait" initial={false} custom={direction.current}>
      <motion.div
        key={transitionKey}
        custom={direction.current}
        variants={screen}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.28, ease: EASE }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}