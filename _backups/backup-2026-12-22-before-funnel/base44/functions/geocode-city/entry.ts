import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';

// OpenStreetMap's usage policy is per-application, so one runaway account can
// get the whole app throttled. This is generous for typing (lookups are
// debounced on the client) and still caps a script.
const lookupLimitOk = createRateLimiter(150);

// Live geocoding for the birth-place atlas: any town on Earth → coordinates
// + IANA timezone. Uses OpenStreetMap Nominatim (geocoding, no key) and the
// wheretheiss.at coordinates API (timezone from lat/lon, no key).
// Keep Nominatim calls modest (debounced on the client) per their usage policy.

const NOMINATIM = "https://nominatim.openstreetmap.org/search";
const TZ_API = "https://api.wheretheiss.at/v1/coordinates";

async function timezoneFor(lat, lon) {
  try {
    const r = await fetch(`${TZ_API}/${lat},${lon}`);
    if (!r.ok) return "UTC";
    const d = await r.json();
    return d.timezone_id || "UTC";
  } catch {
    return "UTC";
  }
}

export default async function(req) {
  try {
    // Open to visitors on purpose: a person with no account still fills in their
    // place of birth for the free readings, and asking them to sign in first was
    // what left them able to pick a city from the atlas but unable to type one.
    // The per-connection limiter below is what keeps the lookup honest.
    if (!lookupLimitOk(getClientIP(req))) {
      return Response.json({ error: 'Too many lookups. Please try again later.' }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const query = (body.query || "").trim();
    if (query.length < 2) return Response.json({ results: [] });

    // Six places is more than the list ever shows, and every result costs a
    // second request for its timezone, so the list is kept short enough to answer
    // while the person is still typing.
    const url = `${NOMINATIM}?format=json&addressdetails=1&limit=6&q=${encodeURIComponent(query)}`;
    const r = await fetch(url, {
      headers: { "User-Agent": "VeriText/1.0 (birth-place atlas)" }
    });
    if (!r.ok) return Response.json({ results: [], error: "geocode failed" });
    const data = await r.json();

    const results = await Promise.all((data || []).map(async (p) => {
      const lat = parseFloat(p.lat);
      const lon = parseFloat(p.lon);
      const country = (p.address && p.address.country) || "";
      const city = p.name || (p.display_name ? p.display_name.split(",")[0].trim() : "Unknown");
      const timezone = await timezoneFor(lat, lon);
      return { city, country, lat, lon, timezone };
    }));

    return Response.json({ results });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}