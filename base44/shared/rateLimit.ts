// Shared, secure IP-based rate limiter for public backend functions.
//
// The client IP is derived ONLY from headers the platform's own edge sets and
// overwrites (cf-connecting-ip, x-real-ip). x-forwarded-for is append-based and
// its leftmost entry is fully client-controlled, so when it is the only source
// we trust only the RIGHTMOST hop (the edge's own observation), never the
// client-supplied leftmost value. This prevents an attacker from rotating a
// spoofed x-forwarded-for to defeat per-IP caps.

const WINDOW_MS = 60 * 60 * 1000; // 1 hour

export function getClientIP(req: Request): string {
  const headers = req.headers;
  const cf = headers.get('cf-connecting-ip');
  if (cf && cf.trim()) return cf.trim();
  const real = headers.get('x-real-ip');
  if (real && real.trim()) return real.trim();
  const fwd = headers.get('x-forwarded-for');
  if (fwd) {
    const parts = fwd.split(',').map((s) => s.trim()).filter(Boolean);
    if (parts.length) return parts[parts.length - 1]; // rightmost = edge's hop
  }
  return 'unknown';
}

// The window is a parameter so a caller that needs a daily ceiling (the paid
// model, for one) can ask for one. Everything that does not ask keeps the hour.
export function createRateLimiter(maxPerWindow: number, windowMs: number = WINDOW_MS) {
  const hits = new Map<string, number[]>();
  return function allow(ip: string): boolean {
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < windowMs);
    if (recent.length >= maxPerWindow) {
      hits.set(ip, recent);
      return false;
    }
    recent.push(now);
    hits.set(ip, recent);
    return true;
  };
}