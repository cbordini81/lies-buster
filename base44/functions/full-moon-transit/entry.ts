import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { requireUser } from '../../shared/auth.ts';
import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, computePlanets, placidusHouses, northNode, vertex,
  planetLongitude, houseOf, computeAspects
} from './astronomy.ts';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { hasFullAccess, hasAllFeatures } from '../../shared/entitlement.ts';
import { isBirthDateInRange, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR } from '../../shared/birthDate.ts';

const ZODIAC = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

function rev(x) { return ((x % 360) + 360) % 360; }

// Geocoding: place name → lat, lon, IANA timezone (Open-Meteo, free, no key)
async function geocode(place) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed for "${place}"`);
  const data = await res.json();
  if (!data?.results || data.results.length === 0) throw new Error(`Could not find place: "${place}"`);
  const r = data.results[0];
  return { lat: r.latitude, lon: r.longitude, timezone: r.timezone || null };
}

// Compute a natal chart from birth details
async function computeChart(person) {
  let geo;
  if (person.lat != null && person.lon != null) {
    geo = { lat: person.lat, lon: person.lon, timezone: person.timezone || null };
  } else {
    geo = await geocode(person.place);
  }
  const tz = geo.timezone;

  const timeStr = person.time || '12:00';
  let birthUTC;
  if (tz) {
    birthUTC = DateTime.fromISO(`${person.date}T${timeStr}`, { zone: tz }).toUTC();
    if (!birthUTC.isValid) throw new Error(`Invalid date/time: ${person.date} ${timeStr}`);
  } else {
    birthUTC = DateTime.fromISO(`${person.date}T${timeStr}`, { zone: 'utc' });
  }

  if (!isBirthDateInRange(person.date)) {
    throw new Error(`Date of birth must be between ${MIN_BIRTH_YEAR} and ${MAX_BIRTH_YEAR}: ${person.date}`);
  }

  const JD = julianDay(birthUTC);
  const gstDeg = gmst(JD);
  const lstDeg = rev(gstDeg + geo.lon);
  const ascLongitude = ascendant(lstDeg, geo.lat);
  const planets = computePlanets(JD);
  const vertexLon = vertex(lstDeg, geo.lat);
  planets.Vertex = {
    longitude: Math.round(vertexLon * 100) / 100,
    sign: ZODIAC[Math.floor(vertexLon / 30) % 12],
    degree: Math.round((vertexLon % 30) * 100) / 100
  };

  // Additional asteroids and sensitive points for full-moon aspect readings
  const extraBodies = ['Amor', 'Juno', 'Eros', 'Pallas', 'Destiny', 'Atlas', 'Industria', 'Chiron', 'Fortuna', 'Valentine'];
  for (const b of extraBodies) {
    const lon = planetLongitude(b, JD);
    planets[b] = {
      longitude: Math.round(lon * 100) / 100,
      sign: ZODIAC[Math.floor(lon / 30) % 12],
      degree: Math.round((lon % 30) * 100) / 100
    };
  }
  // South Node — the karmic past, opposite the North Node
  const southLon = rev(planets.NorthNode.longitude + 180);
  planets.SouthNode = {
    longitude: Math.round(southLon * 100) / 100,
    sign: ZODIAC[Math.floor(southLon / 30) % 12],
    degree: Math.round((southLon % 30) * 100) / 100
  };

  const houses = placidusHouses(lstDeg, geo.lat, ascLongitude);

  // The four angles — a transit over the Ascendant/Descendant or
  // Midheaven/Imum Coeli is one of the most personal contacts the Moon can
  // make. Add them to the planets map so they're included in aspect work.
  const angleEntries = {
    Ascendant: ascLongitude,
    Midheaven: houses[10],
    Descendant: houses[7],
    ImumCoeli: houses[4],
  };
  for (const [name, lon] of Object.entries(angleEntries)) {
    planets[name] = {
      longitude: Math.round(lon * 100) / 100,
      sign: ZODIAC[Math.floor(lon / 30) % 12],
      degree: Math.round((lon % 30) * 100) / 100
    };
  }

  return {
    name: person.name || 'the wanderer',
    latitude: Math.round(geo.lat * 10000) / 10000,
    longitude: Math.round(geo.lon * 10000) / 10000,
    timezone: tz,
    risingSign: ZODIAC[Math.floor(ascLongitude / 30) % 12],
    ascendantLongitude: Math.round(ascLongitude * 100) / 100,
    sunSign: planets.Sun.sign,
    planets,
    houses
  };
}

// Find the next N full moons after startJD.
// A full moon occurs when the Sun–Moon elongation = 180°.
function findFullMoons(startJD, count) {
  const fullMoons = [];
  const step = 0.25; // 6-hour steps — elongation changes ~12°/day, so we won't skip 180°
  let jd = startJD;
  let prevElong = rev(planetLongitude('Moon', jd) - planetLongitude('Sun', jd));
  // The lunar path now reaches a full year back, so the walk covers about two
  // and a half years of steps.
  let safety = 6000;

  while (fullMoons.length < count && safety-- > 0) {
    jd += step;
    const elong = rev(planetLongitude('Moon', jd) - planetLongitude('Sun', jd));
    // Detect crossing of 180° (elongation increases monotonically)
    if (prevElong < 180 && elong >= 180) {
      // Binary search for the exact moment elongation = 180°
      let lo = jd - step, hi = jd;
      for (let i = 0; i < 40; i++) {
        const mid = (lo + hi) / 2;
        const e = rev(planetLongitude('Moon', mid) - planetLongitude('Sun', mid));
        if (e < 180) lo = mid; else hi = mid;
      }
      const fmJD = (lo + hi) / 2;
      fullMoons.push(fmJD);
      // Skip ahead past this full moon to avoid re-detecting
      jd = fmJD + 1;
      prevElong = rev(planetLongitude('Moon', jd) - planetLongitude('Sun', jd));
    } else {
      prevElong = elong;
    }
  }
  return fullMoons;
}

// Convert Julian Day to a Luxon DateTime in UTC
function jdToDateTime(jd) {
  return DateTime.fromMillis((jd - 2440587.5) * 86400000, { zone: 'utc' });
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await hasFullAccess(base44, user))) {
      return Response.json({ error: 'Subscription required' }, { status: 403 });
    }

    // The lunar path unlocks at 111 reckonings
    const analysisCount = await base44.entities.Analysis.count({}) || 0;
    if (analysisCount < 111 && !(await hasAllFeatures(base44, user))) {
      return Response.json({ error: `The lunar path is sealed until your journey of 111 reckonings is complete. You have ${analysisCount} so far.` }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const person = body.person;
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";
    if (!person?.date || !(person.place || (person.lat != null && person.lon != null))) {
      return Response.json({ error: 'Date and place of birth are required.' }, { status: 400 });
    }

    // Compute the natal chart
    const natal = await computeChart(person);

    // The twelve full moons that closed before today, then the next twelve.
    // All are read exactly the same way — the Moon's sign, the natal house it
    // lights up and the aspects it made — so a member can look back over the
    // whole year behind them before reading what comes next. The search starts
    // a little over twelve lunations back so those twelve are always found,
    // whichever point of the cycle today falls on.
    const nowJD = julianDay(DateTime.utc());
    // 27 covers the 13 the year-long window can hold plus the twelve to come.
    const allJDs = findFullMoons(nowJD - 380, 27);
    const pastJDs = allJDs.filter((jd) => jd < nowJD).slice(-12);
    const fmJDs = [...pastJDs, ...allJDs.filter((jd) => jd >= nowJD).slice(0, 12)];

    // For each full moon: position, house in the NATAL chart, aspects to natal planets.
    // The natal chart (including rising sign and houses) never changes —
    // only the Moon's position moves, showing which natal house it illuminates.
    const fullMoons = fmJDs.map((fmJD) => {
      const moonLon = planetLongitude('Moon', fmJD);
      const moonSign = ZODIAC[Math.floor(moonLon / 30) % 12];
      const moonDegree = Math.round((moonLon % 30) * 100) / 100;

      const house = houseOf(moonLon, natal.houses);

      // Aspects between the transiting full moon and natal planets
      const fmPoint = { FullMoon: { longitude: Math.round(moonLon * 100) / 100, sign: moonSign, degree: moonDegree } };
      const aspects = computeAspects(fmPoint, natal.planets).map((a) => ({
        planet: a.planetB,
        aspect: a.aspect,
        orb: a.orb
      }));

      const dt = jdToDateTime(fmJD);
      return {
        date: dt.toISO(),
        dateLabel: dt.toFormat('MMM d, yyyy'),
        timeLabel: dt.toFormat('HH:mm') + ' UTC',
        moonLongitude: Math.round(moonLon * 100) / 100,
        moonSign,
        moonDegree,
        house,
        aspects,
        // Whether this moon has already closed, so the screen can say so and
        // open on the first one still to come.
        past: fmJD < nowJD,
        houses: natal.houses,
        ascendantLongitude: natal.ascendantLongitude,
        risingSign: natal.risingSign,
      };
    });

    // The per-full-moon interpretation is composed in the frontend from
    // pre-written libraries (src/lib/fullMoonReading.js) — no LLM call, no
    // integration-credit cost. The backend returns chart data only.
    fullMoons.forEach((fm) => { fm.interpretation = ''; });

    return Response.json({ natal, fullMoons, upcomingStart: pastJDs.length });
  } catch (error) {
    console.error('full-moon-transit error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}