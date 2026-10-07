import { useEffect, useState } from "react";
import { buildShareImage } from "@/lib/buildShareImage";

// Builds the share image in the background as soon as the card is ready
// (not gated on a dialog open), so it's already prepared by the time the
// user taps Share. Rebuilds when `buildKey` changes (e.g. richer content
// arrived). Exposes `building` so callers can show a spinner only before the
// first image exists.
export default function useShareCard(cardRef, filename, ready = true, buildKey = 0) {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [building, setBuilding] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let url;
    if (!ready || !cardRef.current) return;
    setBuilding(true);
    setError("");
    buildShareImage(cardRef.current, filename).then((file) => {
      if (cancelled) return;
      url = URL.createObjectURL(file);
      setImage((prev) => {
        if (prev?.url && prev.url !== url) URL.revokeObjectURL(prev.url);
        return { file, url };
      });
      setBuilding(false);
    }).catch((failure) => {
      if (!cancelled) { setError(failure.message || "Could not prepare the image."); setBuilding(false); }
    });
    return () => { cancelled = true; };
  }, [ready, buildKey, attempt]);

  return { image, error, building, retry: () => setAttempt((v) => v + 1) };
}