// The open doors, as the browser knows them.
//
// This is the copy the banner and its countdown read. The gates themselves are
// enforced on the server (base44/shared/openWindow.ts) — this file only decides
// whether there is anything to announce, and when it ends.
export const OPEN_UNTIL = "2026-12-26T21:57:00.000Z";

export function openDoorsActive(now = Date.now()) {
  return now < new Date(OPEN_UNTIL).getTime();
}

// How many readings a visitor gets: three, and nothing lifts it — the doors
// opening used to raise this to twelve, and the meter now stays at three
// whatever is running. The analyser's own meter on the server uses the same
// number, so the count on screen and the count enforced can never disagree.
export const FREE_READING_TOTAL = 3;

export function freeReadingTotal() {
  return FREE_READING_TOTAL;
}

// Hours and minutes left, never negative.
export function doorsTimeLeft(now = Date.now()) {
  const ms = new Date(OPEN_UNTIL).getTime() - now;
  const total = Math.max(0, Math.floor(ms / 60000));
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}