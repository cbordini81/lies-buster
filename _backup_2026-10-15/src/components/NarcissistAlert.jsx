import { useEffect, useRef } from "react";
import localize from "@/lib/i18n/localize";

const HONEY_URL = "https://media.base44.com/files/public/6aafd5c24c489833c29eef62/d22d37098_speech.mp3";
const SUNNY_URL = "https://media.base44.com/files/public/6aafd5c24c489833c29eef62/3bbd71c29_speech.mp3";

// Plays a spoken alert when the deceit score crosses thresholds:
// 70–75%  → Honey (gentle warning)
// above 75% → Sunny (clear narcissistic behaviour alert)
export default function NarcissistAlert({ deceitScore }) {
  const honeyRef = useRef(null);
  const sunnyRef = useRef(null);
  const lastTierRef = useRef(null); // "none" | "honey" | "sunny"

  useEffect(() => {
    let tier = "none";
    if (deceitScore > 75) tier = "sunny";
    else if (deceitScore >= 70) tier = "honey";

    if (tier !== lastTierRef.current) {
      // Stop any currently playing alert
      if (honeyRef.current) honeyRef.current.pause();
      if (sunnyRef.current) sunnyRef.current.pause();

      if (tier === "honey") {
        const audio = honeyRef.current;
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      } else if (tier === "sunny") {
        const audio = sunnyRef.current;
        if (audio) {
          audio.currentTime = 0;
          audio.play().catch(() => {});
        }
      }
      lastTierRef.current = tier;
    }
  }, [deceitScore]);

  return localize(
    <>
      <audio ref={honeyRef} src={HONEY_URL} preload="auto" />
      <audio ref={sunnyRef} src={SUNNY_URL} preload="auto" />
    </>
  );
}