import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { DateTime } from 'npm:luxon@3.5.0';

const ZODIAC = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const OBLIQUITY = 23.4397; // degrees — obliquity of the ecliptic (J2000)

// --- Geocoding: place name → lat, lon, IANA timezone ---
// Open-Meteo returns coordinates AND IANA timezone in one call (free, no key)
async function geocode(place) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed for "${place}"`);
  const data = await res.json();
  if (!data?.results || data.results.length === 0) throw new Error(`Could not find place: "${place}"`);
  const r = data.results[0];
  return {
    lat: r.latitude,
    lon: r.longitude,
    timezone: r.timezone || null
  };
}

// --- Julian Day from a UTC Luxon DateTime ---
function julianDay(dt) {
  const year = dt.year;
  const month = dt.month;
  const day = dt.day;
  const h = dt.hour + dt.minute / 60 + dt.second / 3600;

  let Y = year;
  let M = month;
  if (M <= 2) { Y -= 1; M += 12; }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);

  return Math.floor(365.25 * (Y + 4716))
    + Math.floor(30.6001 * (M + 1))
    + day + B - 1524.5 + h / 24;
}

// --- Greenwich Mean Sidereal Time (degrees) from Julian Day ---
function greenwichSiderealTime(JD) {
  const T = (JD - 2451545.0) / 36525;
  let gmst = 280.46061837
    + 360.98564736629 * (JD - 2451545.0)
    + 0.000387933 * T * T
    - (T * T * T) / 38710000;
  return ((gmst % 360) + 360) % 360;
}

// --- Ascendant (ecliptic longitude, degrees) from LST + latitude ---
function computeAscendant(lstDeg, latDeg) {
  const lstRad = lstDeg * Math.PI / 180;
  const latRad = latDeg * Math.PI / 180;
  const oblRad = OBLIQUITY * Math.PI / 180;

  // tan(Asc) = cos(LST) / -(sin(ε)·sin(LST) + cos(ε)·tan(φ))
  const y = Math.cos(lstRad);
  const x = -(Math.sin(oblRad) * Math.sin(lstRad) + Math.cos(oblRad) * Math.tan(latRad));

  let asc = Math.atan2(y, x) * 180 / Math.PI;
  return ((asc % 360) + 360) % 360;
}

// --- Sun's ecliptic longitude (degrees) from Julian Day ---
function sunLongitude(JD) {
  const n = JD - 2451545.0;
  const L = ((280.460 + 0.9856474 * n) % 360 + 360) % 360;
  const g = ((357.528 + 0.9856003 * n) % 360 + 360) % 360 * Math.PI / 180;
  const lambda = L + 1.915 * Math.sin(g) + 0.020 * Math.sin(2 * g);
  return ((lambda % 360) + 360) % 360;
}

function longitudeToSign(deg) {
  return ZODIAC[Math.floor(deg / 30) % 12];
}

// --- Build a full chart for one person ---
async function computeChart(person) {
  const geo = await geocode(person.place);
  const tz = geo.timezone;

  // Parse birth date/time in the local IANA timezone → UTC instant
  const timeStr = person.time || '12:00';
  let birthUTC;
  if (tz) {
    birthUTC = DateTime.fromISO(`${person.date}T${timeStr}`, { zone: tz }).toUTC();
    if (!birthUTC.isValid) throw new Error(`Invalid date/time for ${person.name || 'person'}: ${person.date} ${timeStr}`);
  } else {
    // No timezone resolved — assume UTC (less accurate)
    birthUTC = DateTime.fromISO(`${person.date}T${timeStr}`, { zone: 'utc' });
  }

  const JD = julianDay(birthUTC);
  const gstDeg = greenwichSiderealTime(JD);
  const lstDeg = ((gstDeg + geo.lon) % 360 + 360) % 360; // Local Sidereal Time
  const ascLongitude = computeAscendant(lstDeg, geo.lat);
  const sunLong = sunLongitude(JD);

  return {
    name: person.name || 'the wanderer',
    place: person.place,
    latitude: Math.round(geo.lat * 10000) / 10000,
    longitude: Math.round(geo.lon * 10000) / 10000,
    timezone: tz,
    birthUTC: birthUTC.toISO(),
    risingSign: longitudeToSign(ascLongitude),
    ascendantLongitude: Math.round(ascLongitude * 100) / 100,
    sunSign: longitudeToSign(sunLong),
    sunLongitude: Math.round(sunLong * 100) / 100
  };
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { you, them } = body;

    if (!you?.date || !you?.place || !them?.date || !them?.place) {
      return Response.json({ error: 'Date and place of birth are required for both people' }, { status: 400 });
    }

    const [yourChart, theirChart] = await Promise.all([
      computeChart(you),
      computeChart(them)
    ]);

    return Response.json({ you: yourChart, them: theirChart });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}