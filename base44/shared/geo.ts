// Where a visitor is, read from the address their connection actually came from.
//
// The edge's own country header was the wrong answer: it describes the hop that
// reached the platform rather than the person, so every visitor was filed in the
// United States. The address the request came from is looked up instead, once
// per address and kept for a while, so a visitor reading ten screens costs one
// lookup rather than ten.
//
// The lookup service matters: the free keyless ones that answer from a home
// connection refuse the platform's own shared address outright (rate limited or
// challenged), so this asks the two that answer from it. Nothing here can break
// a visit — a lookup that is slow, refused or rate limited answers nothing, and
// the visit is recorded with the place left empty rather than with a wrong one.

export type Place = { country: string; region: string; city: string };

const KEEP_MS = 6 * 60 * 60 * 1000;
const TIMEOUT_MS = 2500;
const MOST_REMEMBERED = 5000;
const AGENT = 'LiesBuster/1.0 (+https://liesbuster.com)';
const known = new Map<string, { at: number; place: Place | null }>();

// An address inside a network — the phone's own, a carrier's, this machine's —
// describes nobody, and asking a public service about it returns the service's
// own idea of "private", so it is never asked.
function notPublic(ip: string): boolean {
  if (!ip || ip === 'unknown') return true;
  const address = ip.replace(/^::ffff:/i, '');
  if (address.includes(':')) return true;
  const parts = address.split('.');
  if (parts.length !== 4) return true;
  if (parts.some((part) => !/^\d{1,3}$/.test(part))) return true;
  const [a, b] = parts.map(Number);
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 192 && b === 168) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 169 && b === 254) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function clean(value: unknown): string {
  return typeof value === 'string' ? value.trim().slice(0, 80) : '';
}

async function read(url: string): Promise<Record<string, unknown> | null> {
  try {
    const res = await fetch(url, {
      headers: { accept: 'application/json', 'user-agent': AGENT },
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const body = await res.json().catch(() => null);
    return body && typeof body === 'object' ? (body as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

// The country as its two-letter code, which is what the visitor list has always
// shown beside the city.
async function withCity(ip: string): Promise<Place | null> {
  const body = await read(`https://get.geojs.io/v1/ip/geo/${encodeURIComponent(ip)}.json`);
  const country = clean(body?.country_code);
  if (!country) return null;
  return { country, region: clean(body?.region), city: clean(body?.city) };
}

// The country alone, from a second service: a visitor still shows on the map
// when the fuller lookup is having a bad day.
async function countryOnly(ip: string): Promise<Place | null> {
  const body = await read(`https://api.country.is/${encodeURIComponent(ip)}`);
  const country = clean(body?.country);
  return country ? { country, region: '', city: '' } : null;
}

export async function locate(ip: string): Promise<Place | null> {
  if (notPublic(ip)) return null;

  const remembered = known.get(ip);
  if (remembered && Date.now() - remembered.at < KEEP_MS) return remembered.place;

  // A failed lookup is remembered too, so a bad address is not asked about
  // again on every screen.
  const place = (await withCity(ip)) || (await countryOnly(ip));

  if (known.size >= MOST_REMEMBERED) known.clear();
  known.set(ip, { at: Date.now(), place });
  return place;
}