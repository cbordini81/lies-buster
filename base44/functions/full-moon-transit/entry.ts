import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { DateTime } from 'npm:luxon@3.5.0';
import {
  julianDay, gmst, ascendant, vertex, computePlanets, placidusHouses,
  computeAspects, houseOf, planetLongitude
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

// Compute houses and ascendant for a transit chart at a given moment and location.
// Used for the "location of reference" — where the user currently is — so the
// transit houses reflect their present surroundings, not their birth place.
function computeTransitHouses(JD, lat, lon) {
  const gstDeg = gmst(JD);
  const lstDeg = rev(gstDeg + lon);
  const ascLongitude = ascendant(lstDeg, lat);
  const houses = placidusHouses(lstDeg, lat, ascLongitude);
  return {
    houses,
    ascendantLongitude: Math.round(ascLongitude * 100) / 100,
    risingSign: ZODIAC[Math.floor(ascLongitude / 30) % 12],
  };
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
  let safety = 3000;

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
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    // The lunar path unlocks at 400 reckonings
    const analysisCount = await base44.entities.Analysis.count({}) || 0;
    if (analysisCount < 400) {
      return Response.json({ error: `The lunar path is sealed until your journey of 400 reckonings is complete. You have ${analysisCount} so far.` }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const person = body.person;
    const referenceLocation = body.referenceLocation || null;
    const langRaw = (body.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";
    if (!person?.date || !(person.place || (person.lat != null && person.lon != null))) {
      return Response.json({ error: 'Date and place of birth are required.' }, { status: 400 });
    }

    // Compute the natal chart
    const natal = await computeChart(person);

    // Resolve the reference location for transit houses.
    // If provided, transit houses are computed from where the user currently is
    // at each full moon's moment (like astro.com). Otherwise, fall back to natal houses.
    let refGeo = null;
    if (referenceLocation?.lat != null && referenceLocation?.lon != null) {
      refGeo = { lat: referenceLocation.lat, lon: referenceLocation.lon, timezone: referenceLocation.timezone || null };
    } else if (referenceLocation?.place) {
      try { refGeo = await geocode(referenceLocation.place); } catch {}
    }

    // Find the next 12 full moons from now
    const nowJD = julianDay(DateTime.utc());
    const fmJDs = findFullMoons(nowJD, 12);

    // For each full moon: position, house, aspects to natal planets
    const fullMoons = fmJDs.map((fmJD) => {
      const moonLon = planetLongitude('Moon', fmJD);
      const moonSign = ZODIAC[Math.floor(moonLon / 30) % 12];
      const moonDegree = Math.round((moonLon % 30) * 100) / 100;

      // Transit houses: from the reference location at this full moon's moment,
      // or natal houses if no reference location was given.
      let transitHouses, transitAsc, transitRising;
      if (refGeo) {
        const t = computeTransitHouses(fmJD, refGeo.lat, refGeo.lon);
        transitHouses = t.houses;
        transitAsc = t.ascendantLongitude;
        transitRising = t.risingSign;
      } else {
        transitHouses = natal.houses;
        transitAsc = natal.ascendantLongitude;
        transitRising = natal.risingSign;
      }

      const house = houseOf(moonLon, transitHouses);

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
        houses: transitHouses,
        ascendantLongitude: transitAsc,
        risingSign: transitRising,
      };
    });

    // Generate LLM interpretations for all full moons in one call
    const fmSummary = fullMoons.map((fm, i) => {
      const cuspLon = fm.houses[fm.house];
      const cuspSign = cuspLon != null ? ZODIAC[Math.floor(cuspLon / 30) % 12] : null;
      return `Full Moon ${i + 1} — ${fm.dateLabel}: Moon at ${fm.moonSign} ${fm.moonDegree}°, falling in the ${fm.house}${ordinal(fm.house)} house${cuspSign ? ` (the house with ${cuspSign} on its cusp)` : ''}. Aspects to natal planets: ${fm.aspects.length ? fm.aspects.map((a) => `${a.aspect} ${a.planet} (orb ${a.orb}°)`).join(', ') : 'no major aspects within orb'}.`;
    }).join('\n');

    const natalSummary = `Natal chart: Sun in ${natal.sunSign}, Rising sign ${natal.risingSign}. Natal planets: ${Object.entries(natal.planets).map(([n, p]) => `${n} in ${p.sign} ${p.degree}°`).join(', ')}.`;

    let interpretations = [];
    try {
      const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
        prompt: `You are a wise, compassionate astrologer. Below is a person's natal chart and the next 12 full moons. For each full moon, write a 4-5 sentence interpretation that covers three things in turn:

1. THE SIGN: the essence of a full moon in that zodiac sign — what emotional flavour and theme it carries.
2. THE HOUSE: frame the full moon as a Moon transit at full strength landing in this house. Always name the house number, the sign on its cusp, and the life area it governs (1st=identity, 2nd=values/resources, 3rd=communication/mind, 4th=home/roots, 5th=creativity/romance, 6th=daily routine/health, 7th=partnership, 8th=transformation/intimacy, 9th=beliefs/travel, 10th=calling/reputation, 11th=community/wishes, 12th=solitude/the unseen). Explain that an ordinary Moon transit through this house would be a passing mood, but at full moon it becomes a turning point: what was quietly building here under the waxing weeks now becomes visible and reaches culmination. State that this lunation opens a chapter in this house, and that the next full moon in this same sign — roughly six months from now — will close it.
3. THE ASPECTS: frame the full moon as a transit in full flood. For each major aspect to a natal planet, name the aspect type (conjunction=fusion, opposition=tension/balance, trine=flowing gift, square=friction/catalyst, sextile=gentle opportunity) and explain how the lunar light, at full strength, amplifies, tests, or supports what that planet represents — more intensely than an ordinary Moon transit would manage.

End each interpretation with one short sentence on what to watch for as this chapter unfolds toward its closing full moon.

Use warm, accessible language — no archaic words, no disclaimers, no "for entertainment purposes" lines. ${lang === "it" ? "Write ALL interpretations in Italian." : lang === "es" ? "Write ALL interpretations in Spanish." : ""}

${natalSummary}

Full Moons:
${fmSummary}

Return a JSON object with an "interpretations" array — one string per full moon, in order.`,
        response_json_schema: {
          type: "object",
          properties: {
            interpretations: {
              type: "array",
              items: { type: "string" }
            }
          },
          required: ["interpretations"]
        }
      });
      interpretations = res.interpretations || [];
    } catch (e) {
      // Interpretations are optional — the chart data still displays
    }

    fullMoons.forEach((fm, i) => {
      fm.interpretation = interpretations[i] || '';
    });

    return Response.json({ natal, fullMoons });
  } catch (error) {
    console.error('full-moon-transit error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}

function ordinal(n) {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
}