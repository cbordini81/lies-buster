import { useEffect, useState } from "react";
import { isNativeMobileApp } from "@/lib/nativeApp";
import OneTapDisclosure from "@/components/OneTapDisclosure";

// Play reviews the prominent disclosure by opening the app and looking for it.
// In the Android build the disclosure used to live one scroll away, behind a
// button on the analyser, so a reviewer could open the app and never meet it —
// which is how it came back rejected for not declaring the data it collects.
//
// So the Android app now shows it once, on its own, the first time it opens:
// the same words as the card on the analyser and the page at
// /accessibility-disclosure, read before anything is switched on.
const SEEN_KEY = "lb-a11y-disclosure-seen";

export default function AccessibilityDisclosureGate() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!isNativeMobileApp()) return;
    if (!/Android/i.test(navigator.userAgent || "")) return;

    let seen = false;
    try { seen = window.localStorage.getItem(SEEN_KEY) === "1"; } catch (e) { /* storage blocked */ }
    if (seen) return;

    // Already switched on: the permission was given from the card, which shows
    // this same disclosure first, so there is nothing left to ask.
    let chipOn = false;
    try { chipOn = !!window.LiesBusterOneTap?.chipEnabled(); } catch (e) { /* no bridge */ }
    if (chipOn) {
      try { window.localStorage.setItem(SEEN_KEY, "1"); } catch (e) { /* storage blocked */ }
      return;
    }

    // A build older than the chip has no bridge to switch it on with, so the
    // disclosure's gold button would open nothing at all. The card on the
    // analyser says to update the app; this one stays out of the way instead of
    // putting a dead button in front of the person on every launch.
    if (!window.LiesBusterOneTap?.openChipSettings) return;

    setOpen(true);
  }, []);

  const close = () => {
    try { window.localStorage.setItem(SEEN_KEY, "1"); } catch (e) { /* storage blocked */ }
    setOpen(false);
  };

  if (!open) return null;

  return (
    <OneTapDisclosure
      onCancel={close}
      onDone={close}
      onAgree={() => {
        // The tap is the consent, written down with its moment so it can be
        // shown rather than assumed: the disclosure was read and accepted
        // before the phone's Accessibility screen was ever opened. The card
        // stays up on the guide, and closes itself once the switch is on.
        try { window.localStorage.setItem("lb-a11y-consent", new Date().toISOString()); } catch (e) { /* storage blocked */ }
        // The switch is not opened from this tap: the guide that follows says
        // the three taps first, and its own button opens Settings.
      }}
    />
  );
}