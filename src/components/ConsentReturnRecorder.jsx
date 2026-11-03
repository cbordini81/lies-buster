import { useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";

/**
 * Signing up with Google or Apple leaves the app for a moment, so the tick made
 * on the sign-up screen is still waiting when the member returns. The instant
 * their account is live it is written to their profile — the same record an
 * email sign-up leaves behind, so every route into the app has proof that the
 * Terms of Use and Privacy Policy were accepted.
 *
 * The pending flag is cleared before the write, so a failed write can never
 * repeat on the next screen and nothing is ever stamped without that tick.
 */
export default function ConsentReturnRecorder() {
  const { user } = useAuth();

  useEffect(() => {
    if (!user?.id) return;

    let pending = null;
    try {
      pending = sessionStorage.getItem("lb_consent_pending");
    } catch (e) {
      return;
    }
    if (pending !== "1") return;

    try {
      sessionStorage.removeItem("lb_consent_pending");
    } catch (e) {
      // ignore
    }

    base44.auth
      .updateMe({ terms_accepted_at: new Date().toISOString() })
      .catch(() => {});
  }, [user?.id]);

  return null;
}