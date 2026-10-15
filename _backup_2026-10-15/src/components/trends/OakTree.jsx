import React from "react";
import { Image } from "@/components/ui/image";

export default function OakTree({ cx, groundY, src }) {
  return (
    <g>
      <defs>
        <radialGradient id="oakGroundShadow">
          <stop offset="0%" stopColor="#3D3025" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#3D3025" stopOpacity="0" />
        </radialGradient>
      </defs>
      <ellipse cx={cx} cy={groundY + 10} rx={130} ry={15} fill="url(#oakGroundShadow)" />
      <foreignObject x={cx - 200} y={groundY - 295} width={400} height={310} style={{ mixBlendMode: "multiply" }}>
        <Image src={src} alt="Your growing oak tree" className="w-full h-full" fittingType="fit" />
      </foreignObject>
    </g>
  );
}