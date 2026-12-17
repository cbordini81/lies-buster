import { useEffect, useRef, useState } from "react";
import { base44 } from "@/api/base44Client";
import { getAccessStatus, hasAccess } from "@/lib/accessCheck";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { visitorId } from "@/lib/visitorTracking";

// One Expert Opinion request per analysis.
//
// A visitor gets the opinion for each of the three free analyses they are allowed,
// a member gets it while their trial or subscription runs, and it is the model's
// text or nothing at all: a member past their trial gets no opinion, and no
// locally written substitute ever stands in for the model. A refused or failed
// call leaves the card empty rather than filling it with prewritten text.
export default function useExpertOpinion(result, subjectName) {
  const { lang } = useLanguage();
  const { isAuthenticated, isLoadingAuth } = useAuth();

  const [opinion, setOpinion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  // The name is read through a ref so typing it after a result is on screen
  // does not re-run the request: the opinion belongs to the analysis, and one
  // analysis must cost exactly one model call.
  const nameRef = useRef(subjectName);
  nameRef.current = subjectName;

  useEffect(() => {
    let cancelled = false;
    setOpinion(null);
    setLoading(true);
    setFailed(false);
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
          visitor_key: visitorId(),
        })
        .then((res) => {
          if (cancelled) return;
          setOpinion(res?.data?.opinion || res?.opinion || null);
        })
        .catch((e) => {
          if (cancelled) return;
          console.error("expert-opinion LLM call failed:", e);
          setFailed(true);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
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
      if (!hasAccess(status)) {
        setLoading(false);
        return;
      }
      request();
    });

    return () => {
      cancelled = true;
    };
  }, [result, lang, isAuthenticated, isLoadingAuth]);

  return { opinion, loading, failed };
}