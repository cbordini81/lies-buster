import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, computePlanets, placidusHouses, northNode, vertex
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

// Build a chart object (planets, angles, houses) from birth data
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

  const JD = julianDay(birthUTC);
  const gstDeg = gmst(JD);
  const lstDeg = rev(gstDeg + geo.lon);
  const ascLongitude = ascendant(lstDeg, geo.lat);
  const mcLongitude = midheaven(lstDeg);
  const planets = computePlanets(JD);
  const houses = placidusHouses(lstDeg, geo.lat, ascLongitude);

  // Vertex — the western prime-vertical / ecliptic crossing (a fated point)
  const vertexLon = vertex(lstDeg, geo.lat);
  planets.Vertex = {
    longitude: Math.round(vertexLon * 100) / 100,
    sign: ZODIAC[Math.floor(vertexLon / 30) % 12],
    degree: Math.round((vertexLon % 30) * 100) / 100
  };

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

function midheaven(RAMC) {
  const RAD = Math.PI / 180;
  const DEG = 180 / Math.PI;
  const OBLIQUITY = 23.4397;
  const ramcRad = RAMC * RAD;
  const oblRad = OBLIQUITY * RAD;
  return rev(Math.atan2(Math.sin(ramcRad), Math.cos(ramcRad) * Math.cos(oblRad)) * DEG);
}

// Derive the draconic chart from the natal chart.
// The draconic zodiac shifts all longitudes so the North Node lands at 0° Aries.
function toDraconic(natal) {
  const nodeLon = natal.planets.NorthNode.longitude;
  const offset = rev(360 - nodeLon); // shift so NorthNode → 0°

  const shift = (lon) => rev(lon + offset);
  const make = (lon) => {
    const s = Math.round(lon * 100) / 100;
    return {
      longitude: s,
      sign: ZODIAC[Math.floor(s / 30) % 12],
      degree: Math.round((s % 30) * 100) / 100
    };
  };

  const planets = {};
  for (const [name, p] of Object.entries(natal.planets)) {
    planets[name] = make(shift(p.longitude));
  }

  const angles = {};
  for (const [name, a] of Object.entries(natal.angles)) {
    angles[name] = make(shift(a.longitude));
  }

  const houses = {};
  for (let h = 1; h <= 12; h++) {
    houses[h] = Math.round(shift(natal.houses[h]) * 100) / 100;
  }

  const ascLongitude = shift(natal.ascendantLongitude);

  return {
    name: natal.name,
    place: natal.place,
    latitude: natal.latitude,
    longitude: natal.longitude,
    timezone: natal.timezone,
    birthUTC: natal.birthUTC,
    timeProvided: natal.timeProvided,
    risingSign: ZODIAC[Math.floor(ascLongitude / 30) % 12],
    ascendantLongitude: Math.round(ascLongitude * 100) / 100,
    sunSign: planets.Sun.sign,
    planets,
    angles,
    houses
  };
}

// Build a per-planet comparison: natal sign vs draconic sign
function buildComparison(natal, draconic) {
  const order = ['Sun', 'Moon', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune', 'Pluto', 'NorthNode', 'Vertex', 'Pallas', 'Juno', 'Amor', 'Destinn', 'Valentine', 'Karma'];
  return order.map((name) => {
    const np = natal.planets[name];
    const dp = draconic.planets[name];
    if (!np || !dp) return null;
    const shifted = np.sign !== dp.sign;
    return {
      planet: name,
      natalSign: np.sign,
      natalDegree: np.degree,
      draconicSign: dp.sign,
      draconicDegree: dp.degree,
      shifted
    };
  }).filter(Boolean);
}

async function generateInterpretations(base44, lang, natal, draconic, comparison) {
  // Per-planet comparison interpretations
  const rows = comparison
    .map((r) => `- ${r.planet}: natal ${r.natalSign} (${r.natalDegree}°), draconic ${r.draconicSign} (${r.draconicDegree}°)`)
    .join("\n");

  const compPrompt = `You are a soulful astrologer interpreting the Draconic chart (the soul blueprint, North Node anchored at 0° Aries) against the Natal chart (the conscious personality expression at birth).
For each celestial body below, the natal sign (personality) and draconic sign (soul-level evolutionary intent) are given.
Write a 2-3 sentence interpretation for EACH body explaining what the shift from the natal sign to the draconic sign means at a soul level — the karmic lesson and the soul's deeper expression of that planetary energy. Use the example phrasing pattern: "Your natal [body] in [natal sign] ... but your draconic [body] in [draconic sign] means ...".
Tone: warm, insightful, poetic yet grounded. Address the reader directly as "you".
Write entirely in ${lang === "it" ? "Italian" : lang === "es" ? "Spanish" : "English"}.
Bodies:
${rows}`;

  let comparisonInterpretations = [];
  try {
    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt: compPrompt,
      response_json_schema: {
        type: "object",
        properties: {
          interpretations: {
            type: "array",
            items: {
              type: "object",
              properties: {
                planet: { type: "string" },
                explanation: { type: "string" }
              }
            }
          }
        }
      }
    });
    comparisonInterpretations = res.interpretations || [];
  } catch (e) {
    // Interpretations are optional — the chart data still displays
  }

  // Ascendant interpretation
  const natalAsc = natal?.angles?.Ascendant;
  const dracAsc = draconic?.angles?.Ascendant;
  let ascendantInterpretation = "";
  if (natalAsc && dracAsc) {
    const ascPrompt = `You are a soulful astrologer interpreting the Ascendant (the rising sign — the mask, first impression, and way the soul meets the world).
A person has:
- Natal Ascendant in ${natalAsc.sign} (${natalAsc.degree}°) — the personality's rising mask in this lifetime.
- Draconic Ascendant in ${dracAsc.sign} (${dracAsc.degree}°) — the soul's original rising identity, with the North Node anchored at 0° Aries.
Write 3-4 sentences explaining the shift from the natal Ascendant to the draconic Ascendant: what the personality projects consciously versus the soul's deeper rising essence, and the karmic invitation in that difference. Use the phrasing pattern: "Your natal Ascendant in ${natalAsc.sign} ... but your draconic Ascendant in ${dracAsc.sign} means ...".
Tone: warm, insightful, poetic yet grounded. Address the reader directly as "you".
Write entirely in ${lang === "it" ? "Italian" : "English"}.`;

    try {
      const res = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt: ascPrompt });
      ascendantInterpretation = typeof res === "string" ? res : res.text || "";
    } catch (e) {
      // Interpretation is optional
    }
  }

  return { comparisonInterpretations, ascendantInterpretation };
}

// --- Rate limiting: 5 calls per IP per hour (2 LLM calls each = 10 LLM credits max) ---
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 5;
const ipHits = new Map<string, number[]>();

function getClientIP(req: Request): string {
  const headers = req.headers;
  const fwd = headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const real = headers.get('x-real-ip');
  if (real) return real.trim();
  const cf = headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  return 'unknown';
}

function rateLimitOk(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    ipHits.set(ip, hits);
    return false;
  }
  hits.push(now);
  ipHits.set(ip, hits);
  return true;
}

export default async function(req) {
  try {
    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const base44 = createClientFromRequest(req);

    const body = await req.json();
    const { you } = body;
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    if (!you?.date || !you?.place) {
      return Response.json({ error: 'Date and place of birth are required' }, { status: 400 });
    }

    const natal = await computeChart(you);
    const draconic = toDraconic(natal);
    const comparison = buildComparison(natal, draconic);
    const nodeOffset = rev(360 - natal.planets.NorthNode.longitude);

    const { comparisonInterpretations, ascendantInterpretation } =
      await generateInterpretations(base44, lang, natal, draconic, comparison);

    return Response.json({
      natal,
      draconic,
      comparison,
      nodeOffset: Math.round(nodeOffset * 100) / 100,
      northNodeLongitude: natal.planets.NorthNode.longitude,
      comparisonInterpretations,
      ascendantInterpretation
    });
  } catch (error) {
    console.error('soul error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}