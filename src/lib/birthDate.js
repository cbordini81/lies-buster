// Birth dates accepted by the astrology features (Astro, Full Moon, Twin
// Flames, Soul). The ceiling is 2030 and never falls behind the current year,
// so charts for the present year keep working as time passes.
const MIN_BIRTH_YEAR = 1900;
const MAX_BIRTH_YEAR = 2030;

export function isValidBirthDate(d) {
  if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false;
  const dt = new Date(`${d}T00:00:00`);
  if (isNaN(dt.getTime())) return false;
  const year = parseInt(d.slice(0, 4), 10);
  const latestYear = Math.max(MAX_BIRTH_YEAR, new Date().getFullYear());
  return year >= MIN_BIRTH_YEAR && year <= latestYear;
}