// Birth dates accepted by the astrology features (Astro, Full Moon, Twin
// Flames, Soul). The window is fixed at 1900-2030, and the same bounds feed
// the date pickers and the validator so the calendar and the rules agree.
const MIN_BIRTH_YEAR = 1900;
const MAX_BIRTH_YEAR = 2030;

export const MIN_BIRTH_DATE = `${MIN_BIRTH_YEAR}-01-01`;
export const MAX_BIRTH_DATE = `${MAX_BIRTH_YEAR}-12-31`;

export function isValidBirthDate(d) {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const dt = new Date(`${d}T00:00:00`);
  if (isNaN(dt.getTime())) return false;
  const year = parseInt(d.slice(0, 4), 10);
  return year >= MIN_BIRTH_YEAR && year <= MAX_BIRTH_YEAR;
}