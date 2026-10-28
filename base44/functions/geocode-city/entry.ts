import { createClientFromRequest } from 'npm:@base44/sdk@0.8.49';
import { requireUser } from '../../shared/auth.ts';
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
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    if (!lookupLimitOk(getClientIP(req))) {
      return Response.json({ error: 'Too many lookups. Please try again later.' }, { status: 429 });
    }

    const body = await req.json().catch(() => ({}));
    const query = (body.query || "").trim();
    if (query.length < 2) return Response.json({ results: [] });

    const url = `${NOMINATIM}?format=json&addressdetails=1&limit=8&q=${encodeURIComponent(query)}`;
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