import React from "react";
import localize from "@/lib/i18n/localize";
import Medallion from "@/components/Medallion";
import { WHIRLPOOL_BADGES, EMBLEMS, PALETTES } from "@/components/WhirlpoolBadges";

// Renders the highest Whirlpool medallion the user has earned.
// `reached` is the user's total_milestones_reached array.
// Returns null if no Whirlpool milestone has been earned yet.
export default function UserBadge({ reached = [], size = 22, title }) {
  const reachedSet = new Set(reached);
  const earned = WHIRLPOOL_BADGES
    .filter((b) => reachedSet.has(b.milestone))
    .sort((a, b) => b.milestone - a.milestone)[0];
  if (!earned) return null;
  const Emblem = EMBLEMS[earned.type];
  if (!Emblem) return null;
  return localize(
    <span
      title={title || `${earned.title} — ${earned.milestone} reckonings`}
      style={{ display: "inline-flex", lineHeight: 0, filter: "drop-shadow(0 1px 2px rgba(138,106,42,0.35))" }}
    >
      <Medallion earned size={size} palette={PALETTES[earned.type]}>
        <Emblem earned />
      </Medallion>
    </span>
  );
}