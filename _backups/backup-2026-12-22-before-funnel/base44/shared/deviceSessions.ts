// 17-2: how many handsets one membership may be open on.
//
// The rule lives here because two functions enforce it: device-session, which
// registers and removes a handset, and get-access, which decides whether the
// handset asking right now may use the paid features. Both must agree on the
// ceiling and on how a handset is named, or a phone that registered fine would
// be refused by the access check that follows it.

export const DEVICE_CAP = 3;

/** One-way name for a handset: the same phone always hashes to the same row. */
export async function hashDevice(raw: string): Promise<string> {
  const bytes = new TextEncoder().encode(`device:${raw}`);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Every handset this member has registered, newest first. */
export async function listDevices(base44: any, userId: string): Promise<any[]> {
  const res = await base44.asServiceRole.entities.DeviceSession.filter(
    { user_id: userId },
    { limit: 50 }
  );
  const items = res?.items || [];
  return items.sort(
    (a: any, b: any) =>
      new Date(b.last_seen || b.created_date || 0).getTime() -
      new Date(a.last_seen || a.created_date || 0).getTime()
  );
}

/**
 * Whether the handset asking right now is one this member may use.
 *
 * A handset that is already registered is always allowed. One that is not is
 * allowed only while there is room under the cap — which is what makes the
 * fourth phone ask the member to free a slot first.
 */
export function deviceAllowed(devices: any[], key: string): boolean {
  if (devices.some((d: any) => d.device_key === key)) return true;
  return devices.length < DEVICE_CAP;
}