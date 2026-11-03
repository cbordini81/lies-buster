import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { composeExpertOpinion } from "@/lib/expertOpinionComposer";
import { getAccessStatus, hasAccess } from "@/lib/accessCheck";
import { displayName } from "@/lib/userName";
import { useAuth } from "@/lib/AuthContext";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// One Expert Opinion request per analysis.
//
// The opinion card and the hidden share card used to invoke the LLM
// independently, and the card re-invoked it whenever the shared user object was
// refreshed (which happens after every analysis, via the milestone check). A
// single analysis could therefore spend three of the ten hourly requests and
// silently fall back to the shorter local composer. The results screen now owns
// the one call and passes the same text to both.
//
// The opinion belongs to paying members and running trials only: a member past
// their trial gets no opinion at all, not even the local composer's text.
export default function useExpertOpinion(result, subjectName) {
  const { lang } = useLanguage();
  const { user } = useAuth();
  // A display-name string, not the user object: refreshing the profile (which
  // produces a new object with the same contents) no longer re-asks the model.
  const userName = displayName(user);

  const [opinion, setOpinion] = useState(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setOpinion(null);
    setLoading(true);
    setFailed(false);

    getAccessStatus().then((status) => {
      if (cancelled) return;
      if (!hasAccess(status)) {
        setLoading(false);
        return;
      }

      const fallback = composeExpertOpinion({
        parameters: result?.parameters || [],
        truthScore: result?.truth_score ?? 0,
        deceitScore: result?.deceit_score ?? 0,
        subjectName: subjectName || "",
        userName,
        lang,
      });

      // The local composer fills in while the model is thinking, so the share
      // image always carries an expert section (the on-screen card shows its
      // skeleton instead of this text).
      setOpinion(fallback);

      base44.functions
        .invoke("expert-opinion", { result, subjectName, lang })
        .then((res) => {
          if (cancelled) return;
          const opinionText = res?.data?.opinion || res?.opinion;
          // LLM returned null (clean result, no markers) — use the local composer.
          setOpinion(opinionText || fallback);
        })
        .catch((e) => {
          if (cancelled) return;
          console.error("expert-opinion LLM call failed:", e);
          setFailed(true);
          setOpinion(fallback);
        })
        .finally(() => {
          if (!cancelled) setLoading(false);
        });
    });

    return () => {
      cancelled = true;
    };
  }, [result, lang, subjectName, userName]);

  return { opinion, loading, failed };
}