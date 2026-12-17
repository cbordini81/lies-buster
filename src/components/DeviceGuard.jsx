import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { isHandset, registerHandset } from "@/lib/deviceSessions";
import ManageDevices from "@/components/ManageDevices";

// 17-2: the fourth phone.
//
// The app registers the handset it is running on once per launch. While the
// member is under three, this draws nothing at all. On a fourth phone it asks
// them to free a slot before that phone can use the membership — and it never
// blocks the free three analyses, the history or anything they already own.
//
// It is silent in a browser on purpose: a browser has no stable handset name,
// and counting a fingerprint would fill a member's three slots with phones they
// never used.
export default function DeviceGuard() {
  const [state, setState] = useState(null);

  useEffect(() => {
    if (!isHandset()) return;
    let alive = true;
    (async () => {
      const authed = await base44.auth.isAuthenticated().catch(() => false);
      if (!authed || !alive) return;
      const res = await registerHandset().catch(() => null);
      if (alive && res && res.allowed === false) setState(res);
    })();
    return () => {
      alive = false;
    };
  }, []);

  if (!state) return null;

  return (
    <ManageDevices
      open
      onOpenChange={() => {}}
      devices={state.devices}
      current={state.current}
      onChanged={(res) => {
        if (res?.allowed) setState(null);
        else setState({ ...state, devices: res?.devices || state.devices });
      }}
    />
  );
}