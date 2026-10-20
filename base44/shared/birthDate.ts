// Birth dates accepted by the astrology readings (Astro, Full Moon, Twin
// Flames, Soul). Mirrors the window used by the frontend pickers in
// src/lib/birthDate.js so the calendar and the server agree.
export const MIN_BIRTH_YEAR = 1900;
export const MAX_BIRTH_YEAR = 2030;

export function isBirthDateInRange(date) {
  const year = parseInt((date || '').slice(0, 4), 10);
  return Number.isFinite(year) && year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR;
}