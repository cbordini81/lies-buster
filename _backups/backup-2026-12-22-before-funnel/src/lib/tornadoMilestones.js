// Shared data for the tornado (elevation) stage: the funnel artwork plus the
// milestone bands that run down it. Used by both the desktop SVG scene and the
// phone-sized layout so the two can never drift apart.
// The source PNG itself: the old pre-built /v1/fit/… transform of this file
// returns 404, which left the funnel blank in the elevation scene.
export const TORNADO_IMG =
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/fefac995a_tornado.png";

// `dy` is the offset below the top of the funnel; the unlocked features carry
// a translation key so the label follows the chosen language.
export const TORNADO_BANDS = [
  { milestone: 1111, dy: 15 },
  { milestone: 850, dy: 55 },
  { milestone: 600, dy: 100 },
  { milestone: 400, dy: 150, labelKey: "tab.soul" },
  { milestone: 250, dy: 200, labelKey: "tab.twinflames" },
  { milestone: 150, dy: 240 },
  { milestone: 111, dy: 268, labelKey: "tab.fullmoon" },
];