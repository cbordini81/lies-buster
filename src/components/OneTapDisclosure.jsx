import { useCallback, useEffect, useRef, useState } from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { ONE_TAP_DISCLOSURE } from "@/lib/oneTapDisclosureCopy";
import DisclosureConsent from "@/components/oneTap/DisclosureConsent";
import ChipGuide from "@/components/oneTap/ChipGuide";

// The prominent disclosure Android and Play require before an accessibility
// service is switched on, and the guide that follows it.
//
// It has two screens, and the second one exists because the first used to end
// with a closed card and the phone's own settings page: a list of services, a
// sub-page, a switch, none of them named. Now agreeing keeps this open behind
// the settings screen, says the three taps in order, and watches the phone
// until the switch is really on — then says so and closes itself.
const switchOn = () => {
  try { return !!window.LiesBusterOneTap?.chipEnabled?.(); } catch (e) { return false; }
};

const openSettings = () => {
  try { window.LiesBusterOneTap?.openChipSettings?.(); } catch (e) { /* no bridge */ }
};

export default function OneTapDisclosure({ onAgree, onCancel, onDone }) {
  const { lang } = useLanguage();
  const text = ONE_TAP_DISCLOSURE[lang] || ONE_TAP_DISCLOSURE.en;
  const [step, setStep] = useState("consent");
  const [enabled, setEnabled] = useState(false);
  // True once the person has been to the phone's settings and come back with
  // the switch still off — the moment a nudge is earned rather than guessed.
  const [returned, setReturned] = useState(false);
  const closed = useRef(false);
  // The parents pass these inline, so they change identity on every render. Held
  // here, the timers below can be set once instead of being restarted by a
  // parent that happens to paint again.
  const handlers = useRef({ onCancel, onDone });
  handlers.current = { onCancel, onDone };

  const close = useCallback((handler) => {
    if (closed.current) return;
    closed.current = true;
    (handler || handlers.current.onCancel)?.();
  }, []);

  // The person has read it: record the consent and move to the guide. Settings
  // is NOT opened here any more — it used to fire on this same tap, so the
  // settings page covered the app before a single line of the guide had been
  // read, which is the whole complaint: dropped into Accessibility with nothing
  // saying what to press. Now the three taps are on screen first, and the
  // person opens the switch themselves when they have read them.
  const agree = () => {
    setStep("guide");
    onAgree?.();
  };

  // While the guide is up, the phone is asked whether the switch is on: as the
  // app comes back to the front, and once a second in case the settings page
  // stays in front of it on a split screen.
  useEffect(() => {
    if (step !== "guide") return undefined;
    const check = () => {
      if (!switchOn()) return false;
      setEnabled(true);
      setStep("on");
      return true;
    };
    check();
    const timer = window.setInterval(check, 1200);
    const onVisible = () => {
      if (document.visibilityState !== "visible") return;
      if (!check()) setReturned(true);
    };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [step]);

  // Once it is on, the card has said what it needed to: it closes itself, and
  // the Done button does the same if the person gets there first.
  useEffect(() => {
    if (step !== "on") return undefined;
    const timer = window.setTimeout(() => close(handlers.current.onDone), 1800);
    return () => window.clearTimeout(timer);
  }, [step, close]);

  useEffect(() => {
    if (step !== "consent") return undefined;
    const onKey = (event) => { if (event.key === "Escape") close(handlers.current.onCancel); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [step, close]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="one-tap-disclosure-title"
      className="fixed inset-0 z-[100] flex items-end justify-center bg-black/85 p-4 sm:items-center"
    >
      <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-neutral-800 bg-neutral-900 p-5 shadow-2xl">
        {step === "consent" ? (
          <DisclosureConsent
            text={text}
            onAgree={agree}
            onCancel={() => close(onCancel)}
          />
        ) : (
          <ChipGuide
            text={text}
            enabled={enabled}
            returned={returned}
            onOpen={openSettings}
            onDone={() => close(onDone)}
            onSkip={() => close(onCancel)}
          />
        )}
      </div>
    </div>
  );
}