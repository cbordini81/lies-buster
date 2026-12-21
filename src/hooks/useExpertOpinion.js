import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { deviceKey, visitorId } from "@/lib/visitorTracking";

// One Expert Opinion request per analysis.
//
// A visitor gets the opinion for each of the three free analyses they are allowed,
// a member gets it while their trial or subscription runs — and, without a plan,
// for each of their three free readings, which the server counts and checks
// against their own saved reading. It is the model's text or nothing at all: a
// reading that is not theirs gets no opinion, and no locally written substitute
// ever stands in for the model.
//
// Every outcome is reported, because the opinion is the thing this app is for and
// a section that simply disappears reads as a broken app rather than as a locked
// one. So the screen is told which of these happened:
//   loading — the request is on its way
//   ready   — the model wrote it
//   empty   — there was nothing in the message to explain
//   locked  — this member has no plan that carries it
//   limited — too many asked for in the last hour, so it is a wait, not a fault
//   orphan  — there is no reading on record for it to be written about
//   failed  — the request broke, and can be asked again
const LOADING = "loading";
const READY = "ready";
const EMPTY = "empty";
const LOCKED = "locked";
const LIMITED = "limited";
const ORPHAN = "orphan";
const FAILED = "failed";

export default function useExpertOpinion(result, subjectName) {
  const { lang } = useLanguage();
  const { isLoadingAuth } = useAuth();

  const [opinion, setOpinion] = useState(null);
  const [state, setState] = useState(LOADING);
  // Asking again after a failure is the person's own act, so it re-runs the
  // request deliberately; the analysis itself is what keeps it to one call.
  const [attempt, setAttempt] = useState(0);

  // The name is read through a ref so typing it after a result is on screen
  // does not re-run the request: the opinion belongs to the analysis, and one
  // analysis must cost exactly one model call.
  const nameRef = useRef(subjectName);
  nameRef.current = subjectName;

  useEffect(() => {
    let cancelled = false;
    setOpinion(null);
    setState(LOADING);
    // The session decides who is asked to pay for the call, so nothing is
    // requested until it has answered.
    if (isLoadingAuth) return;

    const request = () =>
      base44.functions
        .invoke("expert-opinion", {
          result,
          subjectName: nameRef.current,
          lang,
          // The analysis this opinion belongs to, by its own id: a browser that
          // cannot keep a visitor key sends a different one on every call, and
          // the opinion was then refused as though no analysis had been run.
          analysis_id: result?.analysis_id || "",
          // So a visitor's own analysis is the one the opinion is written for.
          // The device is how the analyser files that analysis, so it travels
          // with the request: the opinion is read back against the same name.
          visitor_key: visitorId(),
          device_key: deviceKey(),
        })
        .then((res) => {
          if (cancelled) return;
          const text = res?.data?.opinion || res?.opinion || null;
          setOpinion(text);
          setState(text ? READY : EMPTY);
        })
        .catch((e) => {
          if (cancelled) return;
          console.error("expert-opinion call failed:", e);
          // The backend says why it refused, and each reason is a different
          // thing to the person reading it: a plan to buy, a wait, a reading to
          // run again, or a fault worth retrying. Saying "try again in a moment"
          // to all four is what made a refusal look like a broken app.
          const status = e?.response?.status || e?.status;
          const code = e?.response?.data?.errorCode;
          if (code === "subscription_required") setState(LOCKED);
          else if (code === "rate_limited" || status === 429) setState(LIMITED);
          // Only the backend's own "no reading on record" is an orphan. A bare
          // 401 is a session the request never carried — the app resumed, the
          // token expired — and calling that "the reading is gone" told people
          // their reading had been deleted when asking again would have worked.
          else if (code === "no_analysis") setState(ORPHAN);
          else setState(FAILED);
        });

    // Every reading comes with its opinion: a visitor's three free ones, and a
    // member's three. The screen no longer decides from a cached access read — a
    // member without a plan was locked out here before the server was ever asked,
    // which is exactly what took the opinion away from the three readings they are
    // entitled to. The server answers, and its answer is the one shown.
    request();
    return () => {
      cancelled = true;
    };
  }, [result, lang, isLoadingAuth, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return {
    opinion,
    loading: state === LOADING,
    failed: state === FAILED,
    locked: state === LOCKED,
    empty: state === EMPTY,
    limited: state === LIMITED,
    orphan: state === ORPHAN,
    retry,
  };
}