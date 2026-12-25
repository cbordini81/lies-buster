// The open doors.
//
// A short window, opened by the owner, in which every gated feature answers
// yes: the membership check, the 20 / 250 / 400 / 111 reckoning thresholds and
// the free-reading meter all stand aside until this moment passes. It is one
// constant read by every gate, so the window closes everywhere at the same
// instant and nothing has to be undone afterwards.
//
// The client keeps its own copy in src/lib/openDoors.js, for the banner and its
// countdown. The server is the authority: once OPEN_UNTIL has passed, nothing
// here opens anything, whatever a browser says.
export const OPEN_UNTIL = '2026-12-26T21:57:00.000Z';

export function openWindowActive(now: number = Date.now()): boolean {
  return now < new Date(OPEN_UNTIL).getTime();
}

// What a visitor or an unpaid member may read while the doors are open. The
// analyser itself costs no integration credits (the engine is deterministic),
// so the window can afford to be generous — generous, not unlimited, so a
// script cannot spend the day on it.
export const OPEN_FREE_LIMIT = 12;