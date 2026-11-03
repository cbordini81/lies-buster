import { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { getAccessStatus, hasAccess } from "@/lib/accessCheck";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// One Expert Opinion request per analysis.
//
// The opinion belongs to paying members and running trials only, and it is the
// model's text or nothing at all: a member past their trial gets no opinion, and
// no locally written substitute ever stands in for the model. A refused or
// failed call leaves the card empty rather than filling it with prewritten text.
export default function useExpertOpinion(result, subjectName) {
  const { lang } = useLanguage();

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

      base44.functions
        .invoke("expert-opinion", { result, subjectName, lang })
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
    });

    return () => {
      cancelled = true;
    };
  }, [result, lang, subjectName]);

  return { opinion, loading, failed };
}