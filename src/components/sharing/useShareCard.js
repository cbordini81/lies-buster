import { useEffect, useState } from "react";
import { buildShareImage } from "@/lib/buildShareImage";

export default function useShareCard(open, cardRef, filename, ready = true) {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let cancelled = false;
    let url;
    setImage(null);
    setError("");
    if (!open || !ready) return;
    buildShareImage(cardRef.current, filename).then((file) => {
      if (cancelled) return;
      url = URL.createObjectURL(file);
      setImage({ file, url });
    }).catch((failure) => {
      if (!cancelled) setError(failure.message || "Could not prepare the image.");
    });
    return () => {
      cancelled = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, [open, cardRef, filename, attempt, ready]);
  return { image, error, retry: () => setAttempt((value) => value + 1) };
}