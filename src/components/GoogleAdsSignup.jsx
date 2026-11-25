import { useEffect } from "react";
import { useAuth } from "@/lib/AuthContext";

// Counts a new member once, for Google Ads. Base44 signup finishes off this
// app's own pages (the OTP flow and every social provider land back here
// authenticated), so the conversion belongs on the first authenticated render,
// gated by the account's age and remembered per member.
const SEND_TO = "AW-18594958662/JVfdCP_elr8dEMaa4qJF";

export default function GoogleAdsSignup() {
  const { user } = useAuth();

  useEffect(() => {
    if (typeof window === "undefined" || !user || !user.id) return;
    // brand-new signup, not a returning login: created_date within the
    // delayed OTP/resend window (Google/social signups are near-instant)
    const createdDate = String(user.created_date || "");
    const createdDateUtc = /(?:Z|[+-]\d{2}:?\d{2})$/.test(createdDate)
      ? createdDate
      : createdDate + "Z";
    const createdAtMs = Date.parse(createdDateUtc);
    const isNewSignup =
      Number.isFinite(createdAtMs) && Date.now() - createdAtMs < 24 * 60 * 60 * 1000;
    const key = "_aw_signup_fired_" + SEND_TO + "_" + user.id;
    if (!isNewSignup || localStorage.getItem(key)) return;
    // gtag may not exist yet, so retry briefly rather than skipping for good
    let tries = 0;
    const fire = () => {
      if (!window.gtag) {
        if (tries++ < 20) setTimeout(fire, 250);
        return;
      }
      // re-check inside the callback: a remount can start a second retry loop
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
      window.gtag("event", "conversion", {
        send_to: SEND_TO,
        transaction_id: user.id,
      });
    };
    fire();
  }, [user]);

  return null;
}