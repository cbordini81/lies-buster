import { useEffect, useRef, useState } from "react";
import { buildShareImage } from "@/lib/buildShareImage";

// Defer the heavy capture off the critical render path so the results paint
// first and the dial animation settles before html2canvas reads it.
function schedule(fn) {
  if (typeof window !== "undefined" && typeof window.requestIdleCallback === "function") return { kind: "idle", handle: window.requestIdleCallback(fn, { timeout: 1500 }) };
  return { kind: "timeout", handle: setTimeout(fn, 350) };
}
function unschedule(h) {
  if (!h) return;
  if (h.kind === "idle" && typeof window !== "undefined" && typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(h.handle);
  else clearTimeout(h.handle);
}

export default function useShareCard(cardRef, filename, ready = true, buildKey = 0) {
  const [image, setImage] = useState(null);
  const [error, setError] = useState("");
  const [building, setBuilding] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const urlRef = useRef(null);

  useEffect(() => {
    if (!ready || !cardRef.current) return;
    let cancelled = false;
    let started = false;
    setBuilding(true);
    setError("");
    const run = () => {
      if (cancelled || started) return;
      started = true;
      buildShareImage(cardRef.current, filename).then((file) => {
        if (cancelled) return;
        const url = URL.createObjectURL(file);
        if (urlRef.current) URL.revokeObjectURL(urlRef.current);
        urlRef.current = url;
        setImage({ file, url });
        setBuilding(false);
      }).catch((failure) => {
        if (!cancelled) { setError(failure.message || "Could not prepare the image."); setBuilding(false); }
      });
    };
    const handle = schedule(run);
    return () => { cancelled = true; unschedule(handle); };
  }, [ready, buildKey, attempt]);

  // Release the object URL when the component unmounts.
  useEffect(() => () => { if (urlRef.current) URL.revokeObjectURL(urlRef.current); }, []);

  return { image, error, building, retry: () => setAttempt((v) => v + 1) };
}