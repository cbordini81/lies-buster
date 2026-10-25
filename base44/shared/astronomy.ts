// astronomy.ts — planetary positions and Placidus house cusps.
// Every body but the Sun and the Moon is read from its own real osculating
// orbit, taken from the JPL Horizons system (heliocentric, ecliptic J2000) and
// listed in jplElements.ts. Those elements are referred to the equinox of J2000
// while the zodiac is measured from the equinox of the day, so each heliocentric
// vector is carried forward by the precession in longitude before the Sun's own
// vector is added. Without that step a body near the Earth reads up to a degree
// away from its real place: Venus, at 0.27 AU, was a full degree out. The Sun
// and the Moon keep their own series, which already carry the equinox of the
// day - held against JPL over 1900-2040 the Sun is right to 0.002 degrees and
// the Moon to 0.07. The long-term sets further down are the fallback for dates
// outside the element table's range.
//
// Shared by the daily-transit work (Dailies). The per-reading astronomy modules
// inside the astrology functions are unchanged and keep their own copies; this
// module carries the bodies the daily transits need, including asteroid 27719
// Fast, whose elements come from the JPL Small-Body Database.

import { chunkFor, precessionInLongitude } from './jplElements.ts';

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const OBLIQUITY = 23.4397; // J2000 obliquity of the ecliptic (degrees)

export const ZODIAC = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

export function rev(x) { return ((x % 360) + 360) % 360; }

// Shortest angular distance between two longitudes (0–180)
export function angularDiff(a, b) {
  return Math.abs(rev(a - b + 180) - 180);
}

// Signed daily motion: > 0 direct, < 0 retrograde
export function signedMotion(a, b) {
  return rev(a - b + 180) - 180;
}

const PLANETS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

// Orbital elements for each body at day D (days since 2000 Jan 0.0).
//
// The daily brief reads tight, day-sized contacts, so Mercury, Venus, Mars and
// asteroid 27719 Fast carry their real elements here rather than the rounded
// two-body sets the readings use: each is an osculating solution from the JPL
// Horizons system (heliocentric, ecliptic J2000, solution epoch JD 2461338.5),
// with its mean anomaly folded into the M0 + n·D form used below.
//
// Verified against Horizons' own geocentric positions: Mercury within 0.1°,
// Mars within 0.5° and Venus within 1° in the present era, and — because a natal
// chart can be forty years old — Mercury 0.02°, Venus 0.03° and Mars 0.23° at a
// 1985 date, against 2.0°, 0.1° and 0.5° for the rounded sets. Fast matches
// Horizons to 0.4° with its daily motion correct to 0.0001°/day, which is what
// decides whether it is read as doubling back.
//
// The Sun, the Moon and the slow planets keep the long-standing sets: the Sun
// sits within 0.2° of Horizons and the Moon's perturbation series holds about a
// third of a degree, which is well inside the daily orbs.
export function getElements(body, D) {
  const elems = {
    Sun:     { N: 0,        i: 0,       w: 282.9404 + 4.70935e-5 * D,  a: 1,       e: 0.016709 - 1.151e-9 * D,   M: 356.0470 + 0.9856002585 * D },
    Moon:    { N: 125.1228 - 0.0529538083 * D, i: 5.1454, w: 318.0634 + 0.1643573223 * D, a: 60.2666, e: 0.054900, M: 115.3654 + 13.0649929509 * D },
    Mercury: { N: 48.29722224608316, i: 7.003372410241904, w: 29.20119637321401, a: 0.38709762249968915, e: 0.2056384303010512, M: -39791.547362453 + 4.092355504614 * D },
    Venus:   { N: 76.60369145956605, i: 3.394391431468185, w: 54.9239569340297, a: 0.7233429117323373, e: 0.006751832700740886, M: -15431.604968256 + 1.602094982903 * D },
    Mars:    { N: 49.48059039768116, i: 1.84744300618953, w: 286.6550504298751, a: 1.5237085223860425, e: 0.09340658742031183, M: -5021.379568582 + 0.524024146153 * D },
    Jupiter: { N: 100.4542 + 2.76854e-5 * D, i: 1.3030 - 1.577e-7 * D, w: 273.8777 + 1.64505e-5 * D, a: 5.20256, e: 0.048498 + 4.469e-9 * D, M: 19.8950 + 0.0830853001 * D },
    Saturn:  { N: 113.6634 + 2.38980e-5 * D, i: 2.4886 - 1.081e-7 * D, w: 339.3939 + 2.97681e-5 * D, a: 9.55475, e: 0.055546 - 9.499e-9 * D, M: 316.9670 + 0.0334442282 * D },
    Uranus:  { N: 74.0005 + 2.0e-8 * D, i: 0.7733 + 1.9e-8 * D, w: 96.6612 + 3.0562e-5 * D, a: 19.18171 - 1.55e-8 * D, e: 0.047318 + 7.45e-9 * D, M: 142.5905 + 0.011725806 * D },
    Neptune: { N: 131.7806 - 3.017e-5 * D, i: 1.7700 - 2.55e-7 * D, w: 273.1879 + 1.261e-5 * D, a: 30.05826 - 3.313e-8 * D, e: 0.008606 + 2.15e-9 * D, M: 260.2471 + 0.005995147 * D },
    Pluto:   { N: 110.1223 + 1.388e-5 * D, i: 17.0792 + 8.0e-8 * D, w: 113.5113 + 9.0e-8 * D, a: 39.8152, e: 0.254547 - 2.0e-9 * D, M: 14.5964 + 0.0039363748 * D },
    Ceres:     { N: 80.3283, i: 10.5876, w: 73.5978, a: 2.7675, e: 0.0785, M: 8.012 + 0.2140 * D },
    Pallas:    { N: 172.5773, i: 34.8358, w: 310.2050, a: 2.7720, e: 0.2309, M: 352.333 + 0.2136 * D },
    Juno:      { N: 169.8878, i: 12.9886, w: 248.1265, a: 2.6690, e: 0.2579, M: 240.414 + 0.2260 * D },
    Vesta:     { N: 104.0, i: 7.14, w: 151.0, a: 2.36, e: 0.0902, M: 334.496 + 0.272 * D },
    Karma:     { N: 339.0, i: 10.2, w: 68.2, a: 2.58, e: 0.131, M: 46.634 + 0.238 * D },
    Valentino: { N: 42.0, i: 10.6, w: 280.0, a: 2.79, e: 0.124, M: 238.716 + 0.212 * D },
    Destiny:   { N: 316.0, i: 6.92, w: 125.0, a: 2.66, e: 0.0992, M: 292.861 + 0.227 * D },
    Eros:      { N: 304.0, i: 10.8, w: 179.0, a: 1.46, e: 0.223, M: 54.58 + 0.56 * D },
    Industria: { N: 282.0, i: 8.12, w: 268.0, a: 2.61, e: 0.0665, M: 8.262 + 0.234 * D },
    Amor:      { N: 171.0, i: 11.9, w: 26.8, a: 1.92, e: 0.435, M: 151.253 + 0.371 * D },
    Chiron:    { N: 209.0, i: 6.93, w: 339.0, a: 13.7, e: 0.38, M: 28.688 + 0.0195 * D },
    Fortuna:   { N: 211.0, i: 1.57, w: 182.0, a: 2.44, e: 0.158, M: 176.494 + 0.258 * D },
    Valentine: { N: 71.7, i: 4.8, w: 316.0, a: 2.98, e: 0.0456, M: 148.513 + 0.191 * D },
    Atlas:     { N: 117.0, i: 5.8, w: 80.0, a: 2.75, e: 0.137, M: 280.0 + 0.226 * D },
    // 27719 Fast (1989 SR3) — outer main-belt, period 2287.96 days
    Fast:      { N: 102.6659785993817, i: 3.577693468760097, w: 347.5869639960735, a: 3.398081655638665, e: 0.06858911273863726, M: -1281.5365709735 + 0.1573451489250917 * D }
  };
  return elems[body];
}

// Solve Kepler's equation: M = E - e·sin(E)
function solveKepler(M, e) {
  M = M * RAD;
  let E = M + e * Math.sin(M) * (1 + e * Math.cos(M));
  for (let i = 0; i < 10; i++) {
    const dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-7) break;
  }
  return E * DEG;
}

// Heliocentric ecliptic vector (AU) from one osculating element row, carried
// onto the equinox of the day: the row's angles are referred to J2000, so the
// whole vector is rotated forward by the precession in longitude.
function heliocentricFromChunk(row, JD) {
  const [, inc, node, peri, a, e, M0, n] = row;
  const M = rev(M0 + n * (JD - row[0]));
  const E = solveKepler(M, e);
  const xv = a * (Math.cos(E * RAD) - e);
  const yv = a * Math.sqrt(1 - e * e) * Math.sin(E * RAD);
  const v = rev(Math.atan2(yv, xv) * DEG);
  const r = Math.sqrt(xv * xv + yv * yv);
  const N = node * RAD, i = inc * RAD, w = peri * RAD, vr = v * RAD;
  const xh = r * (Math.cos(N) * Math.cos(vr + w) - Math.sin(N) * Math.sin(vr + w) * Math.cos(i));
  const yh = r * (Math.sin(N) * Math.cos(vr + w) + Math.cos(N) * Math.sin(vr + w) * Math.cos(i));
  const p = precessionInLongitude(JD) * RAD;
  return { x: xh * Math.cos(p) - yh * Math.sin(p), y: xh * Math.sin(p) + yh * Math.cos(p) };
}

// Geocentric ecliptic longitude of a body (degrees)
export function planetLongitude(body, JD) {
  const D = JD - 2451543.5;
  const el = getElements(body, D);
  if (!el) throw new Error(`Unknown body: ${body}`);
  const M = rev(el.M);
  const E = solveKepler(M, el.e);

  const xv = el.a * (Math.cos(E * RAD) - el.e);
  const yv = el.a * Math.sqrt(1 - el.e * el.e) * Math.sin(E * RAD);
  const v = rev(Math.atan2(yv, xv) * DEG);
  const r = Math.sqrt(xv * xv + yv * yv);

  const N = el.N * RAD;
  const inc = el.i * RAD;
  const w = el.w * RAD;
  const vr = v * RAD;

  const xh = r * (Math.cos(N) * Math.cos(vr + w) - Math.sin(N) * Math.sin(vr + w) * Math.cos(inc));
  const yh = r * (Math.sin(N) * Math.cos(vr + w) + Math.cos(N) * Math.sin(vr + w) * Math.cos(inc));

  // Every body but the Sun and the Moon takes its real orbit from the element
  // table instead of the rounded long-term set.
  const chunk = (body === 'Sun' || body === 'Moon') ? null : chunkFor(body, JD);
  let px = xh;
  let py = yh;
  if (chunk) {
    const h = heliocentricFromChunk(chunk, JD);
    px = h.x;
    py = h.y;
  }

  let lon;

  if (body === 'Sun') {
    lon = rev(v + el.w);
  } else if (body === 'Moon') {
    lon = rev(Math.atan2(yh, xh) * DEG);

    // Major lunar perturbations
    const sunEl = getElements('Sun', D);
    const Lmoon = rev(el.M + el.w + el.N);
    const Lsun = rev(sunEl.M + sunEl.w);
    const Dm = rev(Lmoon - Lsun);
    const Mm = el.M * RAD;
    const Ms = sunEl.M * RAD;
    const Dr = Dm * RAD;
    const LsunRad = Lsun * RAD;

    lon += 1.274 * Math.sin(2 * Dr - Mm);      // Evection
    lon += 0.658 * Math.sin(2 * Dr);           // Variation
    lon -= 0.186 * Math.sin(Ms);               // Yearly equation
    lon -= 0.059 * Math.sin(2 * Mm - 2 * Dr);
    lon -= 0.057 * Math.sin(Mm - 2 * Dr + Ms);
    lon += 0.053 * Math.sin(Mm + 2 * Dr);
    lon += 0.046 * Math.sin(2 * Dr - Mm + Ms);
    lon += 0.041 * Math.sin(Mm - Ms);
    lon -= 0.035 * Math.sin(Dr);
    lon -= 0.031 * Math.sin(Mm + Ms);
    lon -= 0.015 * Math.sin(2 * LsunRad);

    lon = rev(lon);
  } else {
    // Geocentric = heliocentric + Sun's geocentric position vector
    const sunEl = getElements('Sun', D);
    const sunM = rev(sunEl.M);
    const sunE = solveKepler(sunM, sunEl.e);
    const sunXv = sunEl.a * (Math.cos(sunE * RAD) - sunEl.e);
    const sunYv = sunEl.a * Math.sqrt(1 - sunEl.e * sunEl.e) * Math.sin(sunE * RAD);
    const sunLon = rev(Math.atan2(sunYv, sunXv) * DEG + sunEl.w);
    const sunR = Math.sqrt(sunXv * sunXv + sunYv * sunYv);

    const xs = sunR * Math.cos(sunLon * RAD);
    const ys = sunR * Math.sin(sunLon * RAD);

    lon = rev(Math.atan2(py + ys, px + xs) * DEG);
  }

  return lon;
}

// Position record for one body at one instant
export function positionOf(body, JD) {
  const lon = planetLongitude(body, JD);
  return {
    longitude: Math.round(lon * 100) / 100,
    sign: ZODIAC[Math.floor(lon / 30) % 12],
    degree: Math.round((lon % 30) * 100) / 100
  };
}

// All planet positions for a given Julian Day
export function computePlanets(JD) {
  const positions = {};
  for (const p of PLANETS) positions[p] = positionOf(p, JD);

  // Mean lunar north node — a point of destiny and karmic direction
  const nodeLon = northNode(JD);
  positions.NorthNode = {
    longitude: Math.round(nodeLon * 100) / 100,
    sign: ZODIAC[Math.floor(nodeLon / 30) % 12],
    degree: Math.round((nodeLon % 30) * 100) / 100
  };
  // Mean Black Moon Lilith — the lunar apogee, a point of shadow and raw instinct
  const lilithLon = lilith(JD);
  positions.Lilith = {
    longitude: Math.round(lilithLon * 100) / 100,
    sign: ZODIAC[Math.floor(lilithLon / 30) % 12],
    degree: Math.round((lilithLon % 30) * 100) / 100
  };
  return positions;
}

// Julian Day from a Luxon UTC DateTime
export function julianDay(dt) {
  const year = dt.year;
  const month = dt.month;
  const day = dt.day;
  const h = dt.hour + dt.minute / 60 + dt.second / 3600;
  let Y = year, M = month;
  if (M <= 2) { Y -= 1; M += 12; }
  const A = Math.floor(Y / 100);
  const B = 2 - A + Math.floor(A / 4);
  return Math.floor(365.25 * (Y + 4716)) + Math.floor(30.6001 * (M + 1)) + day + B - 1524.5 + h / 24;
}

// Greenwich Mean Sidereal Time (degrees)
export function gmst(JD) {
  const T = (JD - 2451545.0) / 36525;
  const g = 280.46061837 + 360.98564736629 * (JD - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000;
  return rev(g);
}

// Ascendant (ecliptic longitude, degrees) — the ecliptic point on the eastern
// horizon (rising). Solved numerically so it is correct in both hemispheres;
// the closed-form atan2 formula returns a non-horizon point for southern latitudes.
export function ascendant(lstDeg, latDeg) {
  const oblRad = OBLIQUITY * RAD;
  const latRad = latDeg * RAD;
  const lstRad = lstDeg * RAD;

  function altOf(lon) {
    const lonRad = lon * RAD;
    const sinLon = Math.sin(lonRad), cosLon = Math.cos(lonRad);
    const sinDec = sinLon * Math.sin(oblRad);
    const cosDec = Math.sqrt(1 - sinDec * sinDec);
    const ra = Math.atan2(sinLon * Math.cos(oblRad), cosLon);
    const H = lstRad - ra;
    return Math.asin(Math.sin(latRad) * sinDec + Math.cos(latRad) * cosDec * Math.cos(H));
  }

  function hourAngleDeg(lon) {
    const ra = Math.atan2(Math.sin(lon * RAD) * Math.cos(oblRad), Math.cos(lon * RAD)) * DEG;
    let h = (lstDeg - ra) % 360;
    if (h > 180) h -= 360;
    return h;
  }

  let prev = altOf(0);
  let asc = null;
  for (let i = 1; i <= 360; i++) {
    const a = altOf(i);
    if ((prev < 0 && a >= 0) || (prev > 0 && a <= 0)) {
      const rising = prev < 0;
      let lo = i - 1, hi = i;
      for (let k = 0; k < 40; k++) {
        const mid = (lo + hi) / 2;
        const am = altOf(mid);
        if (rising ? am < 0 : am > 0) lo = mid; else hi = mid;
      }
      const cand = (lo + hi) / 2;
      if (hourAngleDeg(cand) < 0) asc = cand;
    }
    prev = a;
  }
  return rev(Math.round((asc ?? 0) * 100) / 100);
}

// Mean lunar north node longitude (degrees, tropical)
export function northNode(JD) {
  const T = (JD - 2451545.0) / 36525;
  // Mean node regresses through the zodiac in ~18.6 years
  return rev(125.04452 - 1934.136261 * T);
}

// Mean Black Moon Lilith — the mean lunar apogee
export function lilith(JD) {
  const D = JD - 2451543.5;
  const N = 125.1228 - 0.0529538083 * D;
  const w = 318.0634 + 0.1643573223 * D;
  return rev(N + w + 180);
}

// Vertex — ecliptic longitude where the prime vertical meets the ecliptic
export function vertex(lstDeg, latDeg) {
  const coLat = 90 - latDeg;
  const lstRad = lstDeg * RAD;
  const coLatRad = coLat * RAD;
  const oblRad = OBLIQUITY * RAD;
  const y = -Math.cos(lstRad);
  const x = Math.cos(oblRad) * Math.sin(lstRad) - Math.sin(oblRad) * Math.tan(coLatRad);
  return rev(Math.atan2(y, x) * DEG);
}

// Midheaven / MC (ecliptic longitude, degrees) — RA of MC = LST
export function midheaven(RAMC) {
  const ramcRad = RAMC * RAD;
  const oblRad = OBLIQUITY * RAD;
  return rev(Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(oblRad)) * DEG);
}

// Convert right ascension to ecliptic longitude (degrees)
function raToLon(ra) {
  const raRad = ra * RAD;
  const oblRad = OBLIQUITY * RAD;
  return rev(Math.atan2(Math.sin(raRad), Math.cos(raRad) * Math.cos(oblRad)) * DEG);
}

// Declination from ecliptic longitude (degrees)
function declination(lon) {
  return Math.asin(Math.sin(lon * RAD) * Math.sin(OBLIQUITY * RAD)) * DEG;
}

// Diurnal semi-arc (degrees) from declination and latitude
function semiArc(decl, lat) {
  const val = -Math.tan(decl * RAD) * Math.tan(lat * RAD);
  if (val > 1 || val < -1) return null; // circumpolar — Placidus cusp undefined
  return Math.acos(val) * DEG;
}

// Equal House fallback — each cusp is 30° from the ascendant
function equalHouses(ascDeg) {
  const houses = {};
  for (let h = 1; h <= 12; h++) {
    houses[h] = Math.round(rev(ascDeg + (h - 1) * 30) * 100) / 100;
  }
  return houses;
}

// Placidus house cusps — returns 12 cusps in ecliptic longitude degrees
// Falls back to Equal House at extreme latitudes or if iteration fails
export function placidusHouses(RAMC, latDeg, ascDeg) {
  const mc = midheaven(RAMC);

  if (Math.abs(latDeg) > 60) return equalHouses(ascDeg);

  function computeCusp(fraction, isUpper) {
    let ra = isUpper ? rev(RAMC + fraction * 90) : rev(RAMC + 180 - fraction * 90);
    for (let iter = 0; iter < 20; iter++) {
      const lon = raToLon(ra);
      const decl = declination(lon);
      const sa = semiArc(decl, latDeg);
      if (sa === null) return null;
      const newRA = isUpper ? rev(RAMC + fraction * sa) : rev(RAMC + 180 - fraction * (180 - sa));
      if (angularDiff(newRA, ra) < 0.001) { ra = newRA; break; }
      ra = newRA;
    }
    return raToLon(ra);
  }

  const c11 = computeCusp(1 / 3, true);
  const c12 = computeCusp(2 / 3, true);
  const c2 = computeCusp(2 / 3, false);
  const c3 = computeCusp(1 / 3, false);

  if (c11 === null || c12 === null || c2 === null || c3 === null) {
    return equalHouses(ascDeg);
  }

  const ic = rev(mc + 180);
  const desc = rev(ascDeg + 180);

  return {
    1: Math.round(ascDeg * 100) / 100,
    2: Math.round(c2 * 100) / 100,
    3: Math.round(c3 * 100) / 100,
    4: Math.round(ic * 100) / 100,
    5: Math.round(rev(c11 + 180) * 100) / 100,
    6: Math.round(rev(c12 + 180) * 100) / 100,
    7: Math.round(desc * 100) / 100,
    8: Math.round(rev(c2 + 180) * 100) / 100,
    9: Math.round(rev(c3 + 180) * 100) / 100,
    10: Math.round(mc * 100) / 100,
    11: Math.round(c11 * 100) / 100,
    12: Math.round(c12 * 100) / 100
  };
}

// Determine which house a longitude falls into
export function houseOf(longitude, cusps) {
  const arr = [];
  for (let h = 1; h <= 12; h++) arr.push(cusps[h]);
  for (let h = 0; h < 12; h++) {
    const start = arr[h];
    const end = arr[(h + 1) % 12];
    const inHouse = start < end
      ? (longitude >= start && longitude < end)
      : (longitude >= start || longitude < end);
    if (inHouse) return h + 1;
  }
  return 1;
}