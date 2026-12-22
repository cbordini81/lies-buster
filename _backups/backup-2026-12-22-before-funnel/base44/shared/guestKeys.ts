// The names a visitor's free use is filed under.
//
// A visitor is never identified by their address: every function that has to
// recognise a browser it has already met derives the same hash from the device
// or the browser that asked, and only the hash is stored. Kept in one place so
// the analyser that files a visitor's reading and the opinion that reads it back
// can never drift apart and disagree about who they are.

export async function hashKey(seed: string): Promise<string> {
  const bytes = new TextEncoder().encode(seed);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .slice(0, 16)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

// The seeds a guest record is filed under for this caller, in the order the
// analyser writes them: the device when it can be named, the browser otherwise.
// Both are offered so a caller that has one but not the other is still
// recognised as the person who ran the reading.
export function guestSeeds(deviceKey: string, visitorKey: string): string[] {
  const seeds: string[] = [];
  if (deviceKey) seeds.push(`guest-device:${deviceKey}`);
  if (visitorKey) seeds.push(`guest-browser:${visitorKey}`);
  return seeds;
}