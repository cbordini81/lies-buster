import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, vertex, midheaven, planetLongitude,
  computePlanets, placidusHouses, computeAspects, houseOverlays, houseOf
} from './astronomy.ts';

const ZODIAC = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces'
];

function rev(x) { return ((x % 360) + 360) % 360; }

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}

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
  const mcLongitude = midheaven(lstDeg);
  const planets = computePlanets(JD);
  // Vertex — the electric gate of fateful encounter (needs LST and latitude)
  const vertexLon = vertex(lstDeg, geo.lat);
  planets.Vertex = {
    longitude: Math.round(vertexLon * 100) / 100,
    sign: ZODIAC[Math.floor(vertexLon / 30) % 12],
    degree: Math.round((vertexLon % 30) * 100) / 100
  };
  // Additional asteroids — Pallas, Eros, Juno, Industria
  for (const body of ['Pallas', 'Eros', 'Juno', 'Industria']) {
    const lon = planetLongitude(body, JD);
    planets[body] = {
      longitude: Math.round(lon * 100) / 100,
      sign: ZODIAC[Math.floor(lon / 30) % 12],
      degree: Math.round((lon % 30) * 100) / 100
    };
  }
  const houses = placidusHouses(lstDeg, geo.lat, ascLongitude);

  // The four angles — the chart's structural cross
  const descLongitude = rev(ascLongitude + 180);
  const icLongitude = rev(mcLongitude + 180);
  const angles = {
    Ascendant: {
      longitude: Math.round(ascLongitude * 100) / 100,
      sign: ZODIAC[Math.floor(ascLongitude / 30) % 12],
      degree: Math.round((ascLongitude % 30) * 100) / 100
    },
    Descendant: {
      longitude: Math.round(descLongitude * 100) / 100,
      sign: ZODIAC[Math.floor(descLongitude / 30) % 12],
      degree: Math.round((descLongitude % 30) * 100) / 100
    },
    Midheaven: {
      longitude: Math.round(mcLongitude * 100) / 100,
      sign: ZODIAC[Math.floor(mcLongitude / 30) % 12],
      degree: Math.round((mcLongitude % 30) * 100) / 100
    },
    IC: {
      longitude: Math.round(icLongitude * 100) / 100,
      sign: ZODIAC[Math.floor(icLongitude / 30) % 12],
      degree: Math.round((icLongitude % 30) * 100) / 100
    }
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
    planets,
    angles,
    houses
  };
}

const fmtPlanets = (planets) =>
  Object.entries(planets).map(([n, p]) => `${n} in ${p.sign} (${p.degree}°)`).join(", ");
const fmtHouses = (houses) =>
  Array.from({ length: 12 }, (_, i) => {
    const h = i + 1;
    const lon = houses[h];
    const sign = ZODIAC[Math.floor(lon / 30) % 12];
    const deg = Math.round((lon % 30) * 10) / 10;
    return `${h}${ordinal(h)} house cusp: ${sign} ${deg}°`;
  }).join("; ");
const fmtAspects = (aspects) =>
  aspects.map((a) => `${a.planetA} ${a.aspect} ${a.planetB} (orb ${a.orb}°)`).join(", ");
const fmtOverlays = (overlays) =>
  overlays.map((o) => `${o.planet} in their ${o.house}${ordinal(o.house)} house (${o.sign})`).join(", ");

async function generateReading(base44, lang, you, them, chartData) {
  const seedLine = `The seeker has completed a long journey of discernment that has sharpened their ability to see clearly. They come to this reading with that quiet wisdom.`;
  const youLine = `The seeker, ${you.name || "the wanderer"}, was born on ${you.date} at ${you.time || "an unrecorded hour"} in ${you.place || "an unrecorded place"}.`;

  if (!them) {
    // Natal reading
    let chartLine = "";
    let useComputed = "";
    if (chartData?.you) {
      chartLine = `\n\nThe precise natal chart, computed from the actual planetary positions:\n\n${fmtPlanets(chartData.you.planets)}\nRising sign (Ascendant): ${chartData.you.risingSign}\nHouses: ${fmtHouses(chartData.you.houses)}\nInner aspects: ${fmtAspects(chartData.natalAspects || [])}\n\nUse these computed chart positions as the factual foundation of the reading. Name the specific signs, houses, and aspects. Do not guess the sun sign — use the computed one. Let the inner aspects and house placements drive the narrative of who this person is.`;
      useComputed = "Use the computed chart positions to name the seeker's sun sign, rising sign, and the key inner aspects and house placements. Speak of how specific planets converse within the one chart — conjunctions as fused energies, trines as flowing gifts, squares as inner friction that tempers, oppositions as internal mirrors. ";
    }

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: `You are a wise, compassionate astrologer with a mystical gift for reading the stars. ${youLine} ${seedLine}${chartLine}\n\nWrite a personalised natal chart reading — the astrology of a single soul — in a warm, poetic, mystical voice. Use modern, accessible language with a gentle sense of wonder — like a trusted friend who happens to read the stars. Do NOT use archaic words like thee, thou, hath, verily, behold, or doth. Keep it grounded, heartfelt, and uplifting, never bleak or grandiose. ${useComputed}${chartData?.you ? "" : "First identify the seeker's likely sun sign from their birth date and name it as a guiding constellation. "}Then read the celestial portrait: name the planets, houses, or fixed stars that shape who they are, their gifts, their edges, and the path the stars reveal. Speak to how their own hard-won discernment illuminates their nature. Address the seeker in the second person by name throughout. Close with a single gentle blessing or hopeful note for the road ahead. About 260 words. No disclaimers, no headings, one flowing passage. ${lang === "it" ? "Write the ENTIRE reading in Italian." : lang === "es" ? "Write the ENTIRE reading in Spanish." : ""}`,
    });
    return typeof res === "string" ? res : String(res);
  }

  // Synastry reading
  const themLine = `The one the seeker asks about, ${them.name || "the other"}, was born on ${them.date} at ${them.time || "an unrecorded hour"} in ${them.place || "an unrecorded place"}.`;

  let chartLine = "";
  let useComputed = "";
  if (chartData) {
    chartLine = `\n\nThe precise birth charts, computed from the actual planetary positions:\n\nSEEKER'S CHART:\n${fmtPlanets(chartData.you.planets)}\nRising sign (Ascendant): ${chartData.you.risingSign}\nHouses: ${fmtHouses(chartData.you.houses)}\n\nTHE OTHER'S CHART:\n${fmtPlanets(chartData.them.planets)}\nRising sign (Ascendant): ${chartData.them.risingSign}\nHouses: ${fmtHouses(chartData.them.houses)}\n\nSYNASTRY — aspects between the two charts:\n${fmtAspects(chartData.aspects)}\n\nThe seeker's planets in the other's houses:\n${fmtOverlays(chartData.overlaysYouToThem)}\n\nThe other's planets in the seeker's houses:\n${fmtOverlays(chartData.overlaysThemToYou)}\n\nUse these computed chart positions as the factual foundation of the reading. Name the specific signs, houses, and aspects. Do not guess sun signs — use the computed ones. Let the aspects and house overlays drive the narrative of how these two energies meet.`;
    useComputed = "Use the computed chart positions to name each person's sun sign, rising sign, and the key aspects and house overlays between them. Speak of how specific planets meet across the two charts — conjunctions as fused energies, trines as flowing gifts, squares as friction that tempers, oppositions as mirrors. ";
  }

  const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt: `You are a wise, compassionate astrologer with a mystical gift for reading the stars. ${youLine} ${themLine} ${seedLine}${chartLine}\n\nWrite a personalised synastry reading — the astrology of two souls meeting — in a warm, poetic, mystical voice. Use modern, accessible language with a gentle sense of wonder — like a trusted friend who happens to read the stars. Do NOT use archaic words like thee, thou, hath, verily, behold, or doth. Keep it grounded, heartfelt, and uplifting, never bleak or grandiose. ${useComputed}${chartData ? "" : "First identify each person's likely sun sign from their birth date and name them as guiding constellations. "}Then read the celestial dialogue between the two charts: name the planets, houses, or fixed stars that govern how these two energies meet, clash, and complement one another. Speak to how their own hard-won discernment illuminates the dynamic between them, and what the stars reveal about the path forward. Address the seeker in the second person by name throughout. Close with a single gentle blessing or hopeful note for the road ahead. About 260 words. No disclaimers, no headings, one flowing passage. ${lang === "it" ? "Write the ENTIRE reading in Italian." : lang === "es" ? "Write the ENTIRE reading in Spanish." : ""}`,
  });
  return typeof res === "string" ? res : String(res);
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // The Astro reading unlocks at 20 reckonings. Derive from the caller's
    // own Analysis records server-side so a user-writable flag can't bypass it.
    const analysisCount = await base44.entities.Analysis.count({}) || 0;
    if (analysisCount < 20) {
      return Response.json({ error: 'The Astrologer\'s Reckoning is sealed until your journey of 20 reckonings is complete.' }, { status: 403 });
    }

    const body = await req.json();
    const { you, them } = body;
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    if (!you?.date || !you?.place) {
      return Response.json({ error: 'Date and place of birth are required' }, { status: 400 });
    }

    // Natal mode — a single birth chart, no second person.
    if (!them || !them.date || !them.place) {
      const yourChart = await computeChart(you);
      // Internal aspects between the seeker's own planets (skip same-planet pairs)
      // and deduplicate reciprocal pairs (Moon sextile Mercury == Mercury sextile Moon)
      const seen = new Set();
      const natalAspects = computeAspects(yourChart.planets, yourChart.planets)
        .filter((a) => a.planetA !== a.planetB)
        .filter((a) => {
          const key = [a.planetA, a.planetB].sort().join('|') + '|' + a.aspect;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        });
      // Aspects between planets and the four angles (Ascendant, Descendant, Midheaven, IC)
      const angleAspects = computeAspects(yourChart.planets, yourChart.angles);
      // Which natal house each of the native's own planets falls into
      const natalHousePlacements = Object.entries(yourChart.planets).map(([name, pos]) => ({
        planet: name,
        sign: pos.sign,
        degree: pos.degree,
        house: houseOf(pos.longitude, yourChart.houses),
      }));
      const chartData = { you: yourChart, natalAspects, angleAspects, natalHousePlacements };

      let reading = "";
      try {
        reading = await generateReading(base44, lang, you, null, chartData);
      } catch (e) {
        // Reading is optional — the chart data still displays
      }

      return Response.json({ ...chartData, reading });
    }

    // Synastry mode — two birth charts compared.
    const [yourChart, theirChart] = await Promise.all([
      computeChart(you),
      computeChart(them)
    ]);

    const aspects = computeAspects(yourChart.planets, theirChart.planets);
    const overlaysYouToThem = houseOverlays(yourChart.planets, theirChart.houses);
    const overlaysThemToYou = houseOverlays(theirChart.planets, yourChart.houses);
    const chartData = {
      you: yourChart,
      them: theirChart,
      aspects,
      overlaysYouToThem,
      overlaysThemToYou
    };

    let reading = "";
    try {
      reading = await generateReading(base44, lang, you, them, chartData);
    } catch (e) {
      // Reading is optional — the chart data still displays
    }

    return Response.json({ ...chartData, reading });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}