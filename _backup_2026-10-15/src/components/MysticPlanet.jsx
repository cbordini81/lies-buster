import React, { useEffect, useState } from "react";

const PLANETS = ["☉", "☽", "☿", "♀", "♂", "♃", "♄", "♅", "♆", "♇", "☊"];

export default function MysticPlanet() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % PLANETS.length);
    }, 1400);
    return () => window.clearInterval(timer);
  }, []);

  // One SVG text node only: symbols replace each other and never overlap.
  return (
    <text x="110" y="110" textAnchor="middle" dominantBaseline="central"
      fontSize="22" fill="currentColor" className="font-display text-muted-foreground">
      {PLANETS[index]}{"\uFE0E"}
    </text>
  );
}