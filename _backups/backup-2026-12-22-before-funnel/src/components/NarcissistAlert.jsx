import { useEffect, useRef } from "react";
import localize from "@/lib/i18n/localize";

const HONEY_URL = "https://media.base44.com/files/public/6aafd5c24c489833c29eef62/d22d37098_speech.mp3";
const SUNNY_URL = "https://media.base44.com/files/public/6aafd5c24c489833c29eef62/3bbd71c29_speech.mp3";

// The readings the warning has already been spoken for. It lives outside the
// component on purpose: a re-render, a second mounted copy of the results, or
// the card being rebuilt can then never say the same warning twice. One
// message, one warning — that is the whole rule.
const alreadyWarned = new WeakSet();

// Plays a spoken alert when the deceit score crosses thresholds:
// 70–75%  → Honey (gentle warning)
// above 75% → Sunny (clear narcissistic behaviour alert)
export default function NarcissistAlert({ deceitScore, reading }) {
  const honeyRef = useRef(null);
  const sunnyRef = useRef(null);
  const saidOnceRef = useRef(false);

  useEffect(() => {
    let tier = "none";
    if (deceitScore > 75) tier = "sunny";
    else if (deceitScore >= 70) tier = "honey";

    if (tier === "none") return;
    // Already spoken for this reading: stay quiet however often the card
    // renders again. Without a reading object, the guard is this instance's own.
    if (reading ? alreadyWarned.has(reading) : saidOnceRef.current) return;
    if (reading) alreadyWarned.add(reading);
    saidOnceRef.current = true;

    const audio = tier === "sunny" ? sunnyRef.current : honeyRef.current;
    const other = tier === "sunny" ? honeyRef.current : sunnyRef.current;

    // The other warning stops at once, so the two are never heard together.
    if (other) {
      other.pause();
      other.currentTime = 0;
    }

    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.play().catch(() => {});
    }
  }, [deceitScore, reading]);

  // Leaving the reading takes its voice with it: nothing keeps speaking after
  // the result has gone from the screen.
  useEffect(() => () => {
    [honeyRef.current, sunnyRef.current].forEach((audio) => {
      if (!audio) return;
      audio.pause();
      audio.currentTime = 0;
    });
  }, []);

  return localize(
    <>
      <audio ref={honeyRef} src={HONEY_URL} preload="auto" />
      <audio ref={sunnyRef} src={SUNNY_URL} preload="auto" />
    </>
  );
}