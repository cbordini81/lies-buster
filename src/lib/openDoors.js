// The open doors, as the browser knows them.
//
// This is the copy the banner and its countdown read. The gates themselves are
// enforced on the server (base44/shared/openWindow.ts) — this file only decides
// whether there is anything to announce, and when it ends.
export const OPEN_UNTIL = "2026-12-26T21:57:00.000Z";

export function openDoorsActive(now = Date.now()) {
  return now < new Date(OPEN_UNTIL).getTime();
}

// How many readings a visitor gets: twelve while the doors are open, three
// after. The same two numbers the analyser's own meter uses on the server.
export const OPEN_FREE_READING_TOTAL = 12;

export function freeReadingTotal(now = Date.now()) {
  return openDoorsActive(now) ? OPEN_FREE_READING_TOTAL : 3;
}

// Hours and minutes left, never negative.
export function doorsTimeLeft(now = Date.now()) {
  const ms = new Date(OPEN_UNTIL).getTime() - now;
  const total = Math.max(0, Math.floor(ms / 60000));
  return { hours: Math.floor(total / 60), minutes: total % 60 };
}