import { useCallback, useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { getAccessStatus } from "@/lib/accessCheck";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { deviceKey, visitorId } from "@/lib/visitorTracking";

// One Expert Opinion request per analysis.
//
// A visitor gets the opinion for each of the three free analyses they are allowed,
// a member gets it while their trial or subscription runs, and it is the model's
// text or nothing at all: a member past their trial gets no opinion, and no
// locally written substitute ever stands in for the model.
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
  const { isAuthenticated, isLoadingAuth } = useAuth();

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
          else if (code === "no_analysis" || status === 401) setState(ORPHAN);
          else setState(FAILED);
        });

    // A visitor's three free analyses each come with their opinion: it is the
    // heart of what the app does, and they see it before being asked for
    // anything.
    if (!isAuthenticated) {
      request();
      return () => {
        cancelled = true;
      };
    }

    getAccessStatus().then((status) => {
      if (cancelled) return;
      // Only a member we know has no access is answered here without a request.
      // An unreadable access status still asks: the server is the gate, and it
      // answers with its own code, so a failed read never hides the opinion.
      if (status?.access === "expired" || status?.access === "trial_required") {
        setState(LOCKED);
        return;
      }
      request();
    });

    return () => {
      cancelled = true;
    };
  }, [result, lang, isAuthenticated, isLoadingAuth, attempt]);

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