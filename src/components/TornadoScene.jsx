import React from "react";
import Tornado from "@/components/Tornado";

const NIGHT = "#1A1A2E";

// The tornado stage as a standalone scene — night backdrop plus the funnel and
// its milestones. Shared by the full canvas and by the phone-sized crop of it,
// so both always show the same storm.
export default function TornadoScene({ width, height, cx, groundY, total }) {
  return (
    <>
      <rect x="0" y="0" width={width} height={height} fill={NIGHT} />
      <Tornado cx={cx} groundY={groundY} total={total} />
    </>
  );
}