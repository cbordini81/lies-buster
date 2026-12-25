import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { requireUser } from '../../shared/auth.ts';
import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, vertex, computePlanets, placidusHouses,
  computeAsteroids, southNode, partOfFortune, midheaven, houseOf
} from './astronomy.ts';
import { hasFullAccess, hasAllFeatures } from '../../shared/entitlement.ts';
import { isBirthDateInRange, MIN_BIRTH_YEAR, MAX_BIRTH_YEAR } from '../../shared/birthDate.ts';

const ZODIAC = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

function rev(x) { return ((x % 360) + 360) % 360; }
function angularDiff(a, b) { return Math.abs(rev(a - b + 180) - 180); }

const ASPECTS = [
  { name: 'conjunction', angle: 0, orb: 8 },
  { name: 'opposition', angle: 180, orb: 8 },
  { name: 'trine', angle: 120, orb: 7 },
  { name: 'square', angle: 90, orb: 7 },
  { name: 'sextile', angle: 60, orb: 6 }
];

const KARMIC_SENSITIVE = new Set([
  'NorthNode', 'SouthNode', 'Vertex', 'PartOfFortune',
  'Ceres', 'Pallas', 'Juno', 'Vesta', 'Karma', 'Valentino', 'Destiny',
  'Ascendant', 'Midheaven', 'Descendant', 'ImumCoeli',
  'Psyche', 'Chiron', 'Lust', 'Isis', 'Destinn'
]);

async function geocode(place) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(place)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Geocoding failed for "${place}"`);
  const data = await res.json();
  if (!data?.results || data.results.length === 0) throw new Error(`Could not find place: "${place}"`);
  const r = data.results[0];
  return { lat: r.latitude, lon: r.longitude, timezone: r.timezone || null };
}

function makePoint(lon) {
  return {
    longitude: Math.round(lon * 100) / 100,
    sign: ZODIAC[Math.floor(lon / 30) % 12],
    degree: Math.round((lon % 30) * 100) / 100
  };
}

// Midpoint of two zodiac longitudes (shortest arc)
function midpoint(lonA, lonB) {
  let diff = lonB - lonA;
  if (diff > 180) diff -= 360;
  if (diff < -180) diff += 360;
  return rev(lonA + diff / 2);
}

// Two ends of one axis are not an aspect: North Node and South Node, Ascendant
// and Descendant, Midheaven and Imum Coeli sit exactly 180° apart in every chart
// ever cast, so "the opposition between them" would read identically for every
// couple alive. They are one point seen from both sides, and are left out.
const SAME_AXIS = [
  ['NorthNode', 'SouthNode'],
  ['Ascendant', 'Descendant'],
  ['Midheaven', 'ImumCoeli']
];

function onSameAxis(a, b) {
  return SAME_AXIS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
}

// The two ends of one axis are one point seen from both sides: a planet sextile
// the North Node is trine the South Node, and my Ascendant on your Ascendant is
// my Ascendant opposite your Descendant. Said twice, the reading repeats itself,
// so each contact is filed once under the axis it belongs to.
const AXIS_TWIN = { SouthNode: 'NorthNode', Descendant: 'Ascendant', ImumCoeli: 'Midheaven' };
const axisCanon = (name) => AXIS_TWIN[name] || name;
const contactKey = (a, b) => [axisCanon(a), axisCanon(b)].sort().join('|');

// Compute internal aspects within a single set of points (used for the composite chart)
function computeInternalAspects(points) {
  const names = Object.keys(points);
  const aspects = [];
  const filed = new Set();
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      if (onSameAxis(names[i], names[j])) continue;
      const diff = angularDiff(points[names[i]].longitude, points[names[j]].longitude);
      for (const aspect of ASPECTS) {
        const orbLimit = (KARMIC_SENSITIVE.has(names[i]) || KARMIC_SENSITIVE.has(names[j]))
          ? Math.min(aspect.orb, 3)
          : aspect.orb;
        const orb = Math.abs(diff - aspect.angle);
        if (orb > orbLimit) continue;
        const key = contactKey(names[i], names[j]);
        if (filed.has(key)) break;
        filed.add(key);
        aspects.push({
          planetA: names[i],
          planetB: names[j],
          aspect: aspect.name,
          orb: Math.round(orb * 100) / 100
        });
        break;
      }
    }
  }
  return aspects;
}

// Porphyrius house cusps for the composite chart — divides each quadrant between
// the composite Ascendant and Midheaven into three equal parts. This honours both
// composite angles without needing a single geographic latitude.
function porphyriusHouses(ascDeg, mcDeg) {
  const ic = rev(mcDeg + 180);
  const dc = rev(ascDeg + 180);
  const arc = (from, to) => rev(to - from);
  const a1 = arc(ascDeg, ic);
  const a2 = arc(ic, dc);
  const a3 = arc(dc, mcDeg);
  const a4 = arc(mcDeg, ascDeg);
  const c = {};
  c[1] = ascDeg;
  c[2] = rev(ascDeg + a1 / 3);
  c[3] = rev(ascDeg + (2 * a1) / 3);
  c[4] = ic;
  c[5] = rev(ic + a2 / 3);
  c[6] = rev(ic + (2 * a2) / 3);
  c[7] = dc;
  c[8] = rev(dc + a3 / 3);
  c[9] = rev(dc + (2 * a3) / 3);
  c[10] = mcDeg;
  c[11] = rev(mcDeg + a4 / 3);
  c[12] = rev(mcDeg + (2 * a4) / 3);
  return c;
}

// Composite chart — midpoints of all points between two charts (the relationship as a third entity)
function computeCompositeChart(chartA, chartB) {
  const compositePlanets = {};
  for (const key of Object.keys(chartA.planets)) {
    compositePlanets[key] = makePoint(midpoint(chartA.planets[key].longitude, chartB.planets[key].longitude));
  }
  const compositeAsteroids = {};
  for (const key of Object.keys(chartA.asteroids)) {
    compositeAsteroids[key] = makePoint(midpoint(chartA.asteroids[key].longitude, chartB.asteroids[key].longitude));
  }
  const compositeAngles = {};
  for (const key of Object.keys(chartA.angles)) {
    compositeAngles[key] = makePoint(midpoint(chartA.angles[key].longitude, chartB.angles[key].longitude));
  }
  const houses = porphyriusHouses(compositeAngles.Ascendant.longitude, compositeAngles.Midheaven.longitude);
  const assignHouse = (obj) => {
    for (const key of Object.keys(obj)) obj[key].house = houseOf(obj[key].longitude, houses);
  };
  assignHouse(compositePlanets);
  assignHouse(compositeAsteroids);
  assignHouse(compositeAngles);
  const allPoints = { ...compositePlanets, ...compositeAsteroids, ...compositeAngles };
  return {
    planets: compositePlanets,
    asteroids: compositeAsteroids,
    angles: compositeAngles,
    houses,
    aspects: computeInternalAspects(allPoints),
    risingSign: compositeAngles.Ascendant?.sign
  };
}

async function computeKarmicChart(person) {
  let geo;
  if (person.lat != null && person.lon != null) {
    geo = { lat: person.lat, lon: person.lon, timezone: person.timezone || null };
    // Coordinates without a zone would cast the whole chart in UTC, which moves
    // the Ascendant and every house by hours — a chart that looks precise and is
    // simply wrong. The place is asked for its own zone rather than assumed.
    if (!geo.timezone && person.place) {
      const looked = await geocode(person.place).catch(() => null);
      if (looked?.timezone) geo.timezone = looked.timezone;
    }
  } else {
    geo = await geocode(person.place);
  }
  const tz = geo.timezone;

  const timeStr = person.time || '12:00';
  let birthUTC;
  if (tz) {
    birthUTC = DateTime.fromISO(`${person.date}T${timeStr}`, { zone: tz }).toUTC();
    if (!birthUTC.isValid) throw new Error(`Invalid date/time for ${person.name || 'person'}: ${person.date} ${timeStr}`);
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
  const mcLongitude = midheaven(lstDeg);
  const planets = computePlanets(JD);
  const asteroids = computeAsteroids(JD);
  const houses = placidusHouses(lstDeg, geo.lat, ascLongitude);

  // Vertex
  planets.Vertex = makePoint(vertex(lstDeg, geo.lat));

  // South Node
  planets.SouthNode = makePoint(southNode(JD));

  // Part of Fortune — day chart if Sun is in houses 7–12 (above horizon)
  const sunHouse = houseOf(planets.Sun.longitude, houses);
  const isDayChart = sunHouse >= 7;
  planets.PartOfFortune = makePoint(
    partOfFortune(ascLongitude, planets.Sun.longitude, planets.Moon.longitude, isDayChart)
  );

  // Angles
  const angles = {
    Ascendant: makePoint(ascLongitude),
    Midheaven: makePoint(mcLongitude),
    Descendant: makePoint(rev(ascLongitude + 180)),
    ImumCoeli: makePoint(rev(mcLongitude + 180))
  };

  return {
    name: person.name || 'the wanderer',
    place: person.place,
    latitude: Math.round(geo.lat * 10000) / 10000,
    longitude: Math.round(geo.lon * 10000) / 10000,
    timezone: tz,
    birthUTC: birthUTC.toISO(),
    timeProvided: !!person.time,
    risingSign: ZODIAC[Math.floor(ascLongitude / 30) % 12],
    ascendantLongitude: Math.round(ascLongitude * 100) / 100,
    sunSign: planets.Sun.sign,
    isDayChart,
    planets,
    asteroids,
    angles,
    houses
  };
}

function computeKarmicAspects(pointsA, pointsB) {
  const aspects = [];
  const filed = new Set();
  for (const [nameA, posA] of Object.entries(pointsA)) {
    for (const [nameB, posB] of Object.entries(pointsB)) {
      const diff = angularDiff(posA.longitude, posB.longitude);
      for (const aspect of ASPECTS) {
        const orbLimit = (KARMIC_SENSITIVE.has(nameA) || KARMIC_SENSITIVE.has(nameB))
          ? Math.min(aspect.orb, 3)
          : aspect.orb;
        const orb = Math.abs(diff - aspect.angle);
        if (orb > orbLimit) continue;
        const key = contactKey(nameA, nameB);
        if (filed.has(key)) break;
        filed.add(key);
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
  return aspects;
}

// The narrative reading is now composed in the frontend from pre-written
// interpretation libraries (src/lib/twinFlamesReading.js) — no LLM call,
// no integration-credit cost. The backend returns chart data only.

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (!(await hasFullAccess(base44, user))) {
      return Response.json({ error: 'Subscription required' }, { status: 403 });
    }

    // Twin Flames unlocks at 250 reckonings. Derive from the caller's own
    // Analysis records server-side so a user-writable flag can't bypass it.
    const analysisCount = await base44.entities.Analysis.count({}) || 0;
    if (analysisCount < 250 && !(await hasAllFeatures(base44, user))) {
      return Response.json({ error: 'Twin Flames is sealed until 250 reckonings are complete.' }, { status: 403 });
    }

    const body = await req.json();
    const { you, them } = body;
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";
    const readingMode = body.readingMode === "composite" ? "composite" : "karmic";

    if (!you?.date || !you?.place || !them?.date || !them?.place) {
      return Response.json({ error: 'Date and place of birth are required for both people' }, { status: 400 });
    }

    const [yourChart, theirChart] = await Promise.all([
      computeKarmicChart(you),
      computeKarmicChart(them)
    ]);

    // Merge all karmic points for cross-chart aspect computation
    const karmicPointsYou = { ...yourChart.planets, ...yourChart.asteroids, ...yourChart.angles };
    const karmicPointsThem = { ...theirChart.planets, ...theirChart.asteroids, ...theirChart.angles };
    const karmicAspects = computeKarmicAspects(karmicPointsYou, karmicPointsThem);

    // Composite chart — midpoints of all points between the two charts
    const composite = computeCompositeChart(yourChart, theirChart);

    const chartData = {
      you: yourChart,
      them: theirChart,
      karmicAspects,
      composite
    };

    // Reading is composed in the frontend from pre-written interpretations.
    return Response.json({ ...chartData, reading: "" });
  } catch (error) {
    console.error('Twin Flames error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}