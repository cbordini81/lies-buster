// astronomy.ts — planetary positions, Placidus house cusps, and synastry calculations
// Orbital element formulas from Paul Schlyter (https://stjarnhimlen.se/comp/ppcomp.html)

const RAD = Math.PI / 180;
const DEG = 180 / Math.PI;
const OBLIQUITY = 23.4397; // J2000 obliquity of the ecliptic (degrees)

const ZODIAC = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

const PLANETS = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto'];

function rev(x) { return ((x % 360) + 360) % 360; }

function angularDiff(a, b) {
  return Math.abs(rev(a - b + 180) - 180);
}

// Orbital elements for each body at day D (days since 2000 Jan 0.0)
function getElements(body, D) {
  const elems = {
    Sun:     { N: 0,        i: 0,       w: 282.9404 + 4.70935e-5 * D,  a: 1,       e: 0.016709 - 1.151e-9 * D,   M: 356.0470 + 0.9856002585 * D },
    Moon:    { N: 125.1228 - 0.0529538083 * D, i: 5.1454, w: 318.0634 + 0.1643573223 * D, a: 60.2666, e: 0.054900, M: 115.3654 + 13.0649929509 * D },
    Mercury: { N: 48.3313 + 3.24587e-5 * D, i: 7.0047 + 5.00e-8 * D, w: 29.1241 + 1.01444e-5 * D, a: 0.387098, e: 0.205635 + 5.59e-10 * D, M: 174.7335 + 4.0923344368 * D },
    Venus:   { N: 76.6799 + 2.46590e-5 * D, i: 3.3946 + 2.75e-8 * D, w: 54.8910 + 1.38374e-5 * D, a: 0.723330, e: 0.006773 - 1.302e-9 * D, M: 50.4074 + 1.6021302244 * D },
    Mars:    { N: 49.5574 + 2.11081e-5 * D, i: 1.8497 - 1.78e-8 * D, w: 286.5016 + 2.92961e-5 * D, a: 1.523688, e: 0.093405 + 2.516e-9 * D, M: 19.3710 + 0.5240207766 * D },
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
    Atlas:     { N: 117.0, i: 5.8, w: 80.0, a: 2.75, e: 0.137, M: 280.0 + 0.226 * D }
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

// Geocentric ecliptic longitude of a body (degrees)
export function planetLongitude(body, JD) {
  const D = JD - 2451543.5;
  const el = getElements(body, D);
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

    lon = rev(Math.atan2(yh + ys, xh + xs) * DEG);
  }

  return lon;
}

// All planet positions for a given Julian Day
export function computePlanets(JD) {
  const positions = {};
  for (const p of PLANETS) {
    const lon = planetLongitude(p, JD);
    positions[p] = {
      longitude: Math.round(lon * 100) / 100,
      sign: ZODIAC[Math.floor(lon / 30) % 12],
      degree: Math.round((lon % 30) * 100) / 100
    };
  }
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

// Asteroids — karmic bodies (Ceres, Pallas, Juno, Vesta + minor asteroids Karma, Valentino, Destiny)
const ASTEROIDS = ['Ceres', 'Pallas', 'Juno', 'Vesta', 'Karma', 'Valentino', 'Destiny'];

export function computeAsteroids(JD) {
  const positions = {};
  for (const a of ASTEROIDS) {
    const lon = planetLongitude(a, JD);
    positions[a] = {
      longitude: Math.round(lon * 100) / 100,
      sign: ZODIAC[Math.floor(lon / 30) % 12],
      degree: Math.round((lon % 30) * 100) / 100
    };
  }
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
  let g = 280.46061837 + 360.98564736629 * (JD - 2451545.0) + 0.000387933 * T * T - (T * T * T) / 38710000;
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

// Mean lunar north node longitude (degrees, tropical) — a point of destiny and karmic direction
export function northNode(JD) {
  const T = (JD - 2451545.0) / 36525;
  // Mean node regresses through the zodiac in ~18.6 years
  return rev(125.04452 - 1934.136261 * T);
}

// South Node — opposite of the North Node, the karmic past
export function southNode(JD) {
  return rev(northNode(JD) + 180);
}

// Mean Black Moon Lilith — the mean lunar apogee, the point where the Moon
// is furthest from Earth. Computed from the Moon's mean orbital elements:
// longitude of apogee = ascending node + argument of perigee + 180°.
export function lilith(JD) {
  const D = JD - 2451543.5;
  const N = 125.1228 - 0.0529538083 * D;
  const w = 318.0634 + 0.1643573223 * D;
  return rev(N + w + 180);
}

// Vertex — ecliptic longitude where the prime vertical meets the ecliptic (western side), the electric gate of fateful encounter
export function vertex(lstDeg, latDeg) {
  const coLat = 90 - latDeg;
  const lstRad = lstDeg * RAD;
  const coLatRad = coLat * RAD;
  const oblRad = OBLIQUITY * RAD;
  const y = -Math.cos(lstRad);
  const x = Math.cos(oblRad) * Math.sin(lstRad) - Math.sin(oblRad) * Math.tan(coLatRad);
  return rev(Math.atan2(y, x) * DEG);
}

// Part of Fortune — the lot of fortune (ASC + Moon - Sun for day charts, ASC + Sun - Moon for night)
export function partOfFortune(ascDeg, sunLon, moonLon, isDayChart) {
  const lon = isDayChart ? rev(ascDeg + moonLon - sunLon) : rev(ascDeg + sunLon - moonLon);
  return Math.round(lon * 100) / 100;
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

  // 11th: 1/3 of semi-arc from MC (2/3 risen)
  // 12th: 2/3 of semi-arc from MC (1/3 risen)
  // 2nd: 2/3 of semi-arc from IC (1/3 from ascendant toward IC)
  // 3rd: 1/3 of semi-arc from IC (2/3 from ascendant toward IC)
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

// Aspect definitions
const ASPECTS = [
  { name: 'conjunction', angle: 0, orb: 8 },
  { name: 'opposition', angle: 180, orb: 8 },
  { name: 'trine', angle: 120, orb: 7 },
  { name: 'square', angle: 90, orb: 7 },
  { name: 'sextile', angle: 60, orb: 6 }
];

// Cross-chart aspects between two sets of planet positions
export function computeAspects(planetsA, planetsB) {
  const aspects = [];
  const sensitive = new Set(['NorthNode', 'Vertex', 'Lilith']);
  for (const [nameA, posA] of Object.entries(planetsA)) {
    for (const [nameB, posB] of Object.entries(planetsB)) {
      const diff = angularDiff(posA.longitude, posB.longitude);
      for (const aspect of ASPECTS) {
        // Sensitive points (nodes, vertex) use tighter orbs — only tight aspects count
        const orbLimit = (sensitive.has(nameA) || sensitive.has(nameB))
          ? Math.min(aspect.orb, 3)
          : aspect.orb;
        const orb = Math.abs(diff - aspect.angle);
        if (orb <= orbLimit) {
          aspects.push({
            planetA: nameA,
            planetB: nameB,
            aspect: aspect.name,
            orb: Math.round(orb * 100) / 100
          });
          break;
        }
      }
    }
  }
  return aspects;
}

// House overlays: which house of chart B does each planet of chart A fall into?
export function houseOverlays(planetsA, cuspsB) {
  return Object.entries(planetsA).map(([name, pos]) => ({
    planet: name,
    house: houseOf(pos.longitude, cuspsB),
    sign: pos.sign
  }));
}