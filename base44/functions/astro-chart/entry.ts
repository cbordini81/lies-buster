import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, vertex, computePlanets, placidusHouses,
  computeAspects, houseOverlays
} from './astronomy.ts';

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
    if (!birthUTC.isValid) throw new Error(`Invalid date/time for ${person.name || 'person'}: ${person.date} ${timeStr}`);
  } else {
    birthUTC = DateTime.fromISO(`${person.date}T${timeStr}`, { zone: 'utc' });
  }

  const JD = julianDay(birthUTC);
  const gstDeg = gmst(JD);
  const lstDeg = rev(gstDeg + geo.lon);
  const ascLongitude = ascendant(lstDeg, geo.lat);
  const planets = computePlanets(JD);
  // Vertex — the electric gate of fateful encounter (needs LST and latitude)
  const vertexLon = vertex(lstDeg, geo.lat);
  planets.Vertex = {
    longitude: Math.round(vertexLon * 100) / 100,
    sign: ZODIAC[Math.floor(vertexLon / 30) % 12],
    degree: Math.round((vertexLon % 30) * 100) / 100
  };
  const houses = placidusHouses(lstDeg, geo.lat, ascLongitude);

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
    planets,
    houses
  };
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // The Astro reading is a capstone reward, unlocked only when the user
    // completes a full cycle of 111 analyses. Enforce this server-side so
    // the function can't be called directly before the milestone is reached.
    if (!user.astro_unlocked) {
      return Response.json({ error: 'The Astrologer\'s Reckoning is sealed until your journey of 111 reckonings is complete.' }, { status: 403 });
    }

    const body = await req.json();
    const { you, them } = body;

    if (!you?.date || !you?.place) {
      return Response.json({ error: 'Date and place of birth are required' }, { status: 400 });
    }

    // Natal mode — a single birth chart, no second person.
    if (!them || !them.date || !them.place) {
      const yourChart = await computeChart(you);
      // Internal aspects between the seeker's own planets (skip same-planet pairs)
      const natalAspects = computeAspects(yourChart.planets, yourChart.planets)
        .filter((a) => a.planetA !== a.planetB);
      return Response.json({ you: yourChart, natalAspects });
    }

    // Synastry mode — two birth charts compared.
    const [yourChart, theirChart] = await Promise.all([
      computeChart(you),
      computeChart(them)
    ]);

    const aspects = computeAspects(yourChart.planets, theirChart.planets);
    const overlaysYouToThem = houseOverlays(yourChart.planets, theirChart.houses);
    const overlaysThemToYou = houseOverlays(theirChart.planets, yourChart.houses);

    return Response.json({
      you: yourChart,
      them: theirChart,
      aspects,
      overlaysYouToThem,
      overlaysThemToYou
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}