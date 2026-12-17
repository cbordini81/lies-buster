import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { requireUser } from '../../shared/auth.ts';
import { DEVICE_CAP, hashDevice, listDevices } from '../../shared/deviceSessions.ts';

// 17-2: the member's own handsets, and the ceiling on them.
//
// Actions: register (the app calls this on every launch), list, remove.
// The member may only ever see and remove their own handsets; every write goes
// through the service role, so the record itself stays admin-only.
export default async function (req) {
  try {
    const base44 = createClientFromRequest(req);
    const user = await requireUser(base44);
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json().catch(() => ({}));
    const action = String(body?.action || 'register');
    const raw = String(body?.device_key || '').trim();
    // The hyphen is part of the key. iOS hands over a lowercased UUID, and
    // refusing that character is what kept the whole three-phone cap from ever
    // working on a phone: every call answered 400 and the app said nothing. The
    // value is hashed below, so the raw key is never stored.
    if (!raw || !/^[a-z0-9-]{8,64}$/i.test(raw)) {
      return Response.json({ error: 'device_key is required' }, { status: 400 });
    }
    const key = await hashDevice(raw);
    const devices = await listDevices(base44, user.id);

    if (action === 'remove') {
      const id = String(body?.id || '');
      const target = devices.find((d) => d.id === id);
      // Scoped to this member's own rows: an id from anywhere else is a 404.
      if (!target) return Response.json({ error: 'not found' }, { status: 404 });
      await base44.asServiceRole.entities.DeviceSession.delete(id);
      const left = devices.filter((d) => d.id !== id);
      return Response.json({
        allowed: left.some((d) => d.device_key === key) || left.length < DEVICE_CAP,
        cap: DEVICE_CAP,
        current: key,
        devices: left,
      });
    }

    if (action === 'list') {
      return Response.json({ allowed: true, cap: DEVICE_CAP, current: key, devices });
    }

    const mine = devices.find((d) => d.device_key === key);
    if (mine) {
      await base44.asServiceRole.entities.DeviceSession.update(mine.id, {
        last_seen: new Date().toISOString(),
        label: String(body?.label || mine.label || '').slice(0, 80),
      });
      return Response.json({ allowed: true, cap: DEVICE_CAP, current: key, devices });
    }

    // A handset that is not registered and no room left: the member is asked
    // to remove one before this phone can use the membership.
    if (devices.length >= DEVICE_CAP) {
      return Response.json({ allowed: false, cap: DEVICE_CAP, current: key, devices });
    }

    const created = await base44.asServiceRole.entities.DeviceSession.create({
      user_id: user.id,
      device_key: key,
      label: String(body?.label || '').slice(0, 80),
      last_seen: new Date().toISOString(),
    });
    return Response.json({
      allowed: true,
      cap: DEVICE_CAP,
      current: key,
      devices: [created, ...devices],
    });
  } catch (error) {
    console.error('device-session error:', error);
    return Response.json({ error: error.message }, { status: 500 });
  }
}