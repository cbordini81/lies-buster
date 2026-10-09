import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, vertex, computePlanets, placidusHouses,
  computeAsteroids, southNode, partOfFortune, midheaven, houseOf
} from './astronomy.ts';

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
  'Psyche', 'Chiron', 'Lust', 'Isis', 'Destinn', 'A111111'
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

// Compute internal aspects within a single set of points (used for the composite chart)
function computeInternalAspects(points) {
  const names = Object.keys(points);
  const aspects = [];
  for (let i = 0; i < names.length; i++) {
    for (let j = i + 1; j < names.length; j++) {
      const diff = angularDiff(points[names[i]].longitude, points[names[j]].longitude);
      for (const aspect of ASPECTS) {
        const orbLimit = (KARMIC_SENSITIVE.has(names[i]) || KARMIC_SENSITIVE.has(names[j]))
          ? Math.min(aspect.orb, 3)
          : aspect.orb;
        const orb = Math.abs(diff - aspect.angle);
        if (orb <= orbLimit) {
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
  for (const [nameA, posA] of Object.entries(pointsA)) {
    for (const [nameB, posB] of Object.entries(pointsB)) {
      const diff = angularDiff(posA.longitude, posB.longitude);
      for (const aspect of ASPECTS) {
        const orbLimit = (KARMIC_SENSITIVE.has(nameA) || KARMIC_SENSITIVE.has(nameB))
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

const fmtPoints = (points) =>
  Object.entries(points).map(([n, p]) => `${n} in ${p.sign} (${p.degree}°)`).join(", ");
const fmtAspects = (aspects) =>
  aspects.map((a) => `${a.planetA} ${a.aspect} ${a.planetB} (orb ${a.orb}°)`).join(", ");

async function generateReading(base44, lang, you, them, readingMode, chartData) {
  const youLine = `${you.name || "The seeker"} was born on ${you.date} at ${you.time || "an unrecorded hour"} in ${you.place || "an unrecorded place"}.`;
  const themLine = `${them.name || "The other"} was born on ${them.date} at ${them.time || "an unrecorded hour"} in ${them.place || "an unrecorded place"}.`;

  let chartLine = "";
  let promptFocus = "";

  if (readingMode === "composite" && chartData?.composite) {
    chartLine = `\n\nCOMPOSITE CHART (midpoints of both natal charts — the relationship as a third entity):\nPlanets: ${fmtPoints(chartData.composite.planets)}\nAsteroids: ${fmtPoints(chartData.composite.asteroids)}\nAngles: ${fmtPoints(chartData.composite.angles)}\n\nINTERNAL COMPOSITE ASPECTS:\n${fmtAspects(chartData.composite.aspects)}\n\nUse these computed composite positions as the factual foundation. Name the specific signs, degrees, and aspects. Do not guess — use the computed ones.`;
    promptFocus = `Write a composite chart reading — the astrology of the relationship itself as a living third entity. The composite chart is built from the midpoints between two natal charts and reveals the nature, purpose, and destiny of the relationship as a whole. Focus on: the composite Sun (the core identity of the relationship), composite Moon (its emotional atmosphere), composite Venus and Mars (love and passion), composite Saturn (commitment and endurance), composite Ascendant (how the relationship appears to the world), composite MC (the relationship's calling), and the internal aspects between composite planets. Also speak of the karmic asteroids in composite — Karma, Valentino, Destiny, Juno, Vesta, Ceres, Pallas — and what they say about the relationship's soul contract. Use the computed composite positions to name each placement and aspect. `;
  } else if (chartData) {
    chartLine = `\n\nKARMIC CHART DATA:\n\nSEEKER'S KARMIC POINTS:\nPlanets: ${fmtPoints(chartData.you.planets)}\nAsteroids: ${fmtPoints(chartData.you.asteroids)}\nAngles: ${fmtPoints(chartData.you.angles)}\n\nTHE OTHER'S KARMIC POINTS:\nPlanets: ${fmtPoints(chartData.them.planets)}\nAsteroids: ${fmtPoints(chartData.them.asteroids)}\nAngles: ${fmtPoints(chartData.them.angles)}\n\nCROSS-CHART KARMIC ASPECTS:\n${fmtAspects(chartData.karmicAspects)}\n\nUse these computed positions as the factual foundation. Name the specific signs, degrees, and aspects. Do not guess — use the computed ones.`;
    promptFocus = `Write a karmic twin flame reading that explores the spiritual and karmic dimensions of this connection. Focus on: the Vertex points (fateful encounters), Moon aspects (emotional bond), Saturn's reciprocal aspects to personal planets (karmic lessons), the Nodes (past-life and future destiny), Asteroid Karma (karmic debts), Asteroid Valentino (romantic destiny), Asteroid Amour (the heart's true longing), Asteroid Psyche (the soul's wound and becoming), Asteroid Nessus (the dark tutor of obsession and the wound to be healed), Part of Fortune (mutual fortune), the Angles — Ascendant, IC, Descendant, MC (identity, roots, partnership, calling), Juno (commitment), Vesta (devotion), Ceres (nurturing), Pallas (wisdom), and Asteroid Destiny (shared purpose). Use the computed karmic chart positions to name each person's specific placements and the cross-chart aspects. Speak of how the Vertex, Nodes, Karma asteroid, and other karmic points interact between the two charts. `;
  }

  const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `You are a wise, compassionate karmic astrologer with a deep understanding of twin flame connections and soul contracts. ${youLine} ${themLine}${chartLine}\n\n${promptFocus}Address the seeker in the second person by name. Be compassionate, insightful, and grounded — never bleak. About 300 words. No disclaimers, no headings, one flowing passage. Use precise grammar: "your" is possessive (your chart, your Moon); when you mean "you are", always write "you are" or "you're" — never substitute "your" for "you are". ${lang === "it" ? "Write the ENTIRE reading in Italian." : ""}`,
  });
  return typeof res === "string" ? res : String(res);
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // Twin Flames unlocks at 400 reckonings. Derive from the caller's own
    // Analysis records server-side so a user-writable flag can't bypass it.
    const analysisCount = await base44.entities.Analysis.count({}) || 0;
    if (analysisCount < 400) {
      return Response.json({ error: 'Twin Flames is sealed until 400 reckonings are complete.' }, { status: 403 });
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

    let reading = "";
    try {
      reading = await generateReading(base44, lang, you, them, readingMode, chartData);
    } catch (e) {
      // Reading is optional — the chart data still displays
    }

    return Response.json({ ...chartData, reading });
  } catch (error) {
    console.error('Twin Flames error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}