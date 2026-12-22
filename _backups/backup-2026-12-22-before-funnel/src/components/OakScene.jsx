import React from "react";
import OakTree from "@/components/trends/OakTree";
import RomanRoad from "@/components/RomanRoad";

const CREAM = "#FAF4EA";
const INK = "#4A3728";

// The oak stage as a standalone scene — paper backdrop, ground line, the tree
// itself and the Roman road of milestones. Used by the phone-sized crop of the
// elevation canvas so phones show the very same stage as larger screens.
export default function OakScene({
  width, height, cx, groundY, plotL, plotR, baseLine, roadTop, roadHeight, total, treeSrc,
}) {
  return (
    <>
      <rect x="0" y="0" width={width} height={height} fill={CREAM} />
      <line x1={plotL} y1={baseLine} x2={plotR} y2={baseLine} stroke={INK} strokeWidth={1} opacity={0.4} />
      <OakTree cx={cx} groundY={groundY} src={treeSrc} />
      <RomanRoad x0={plotL} x1={plotR} roadTop={roadTop} roadHeight={roadHeight} total={total} />
    </>
  );
}