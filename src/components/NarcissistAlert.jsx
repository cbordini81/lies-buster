import { useEffect, useRef } from "react";

const ALERT_URL = "https://media.base44.com/files/public/6aafd5c24c489833c29eef62/8a03dd660_speech.mp3";

// Plays a "Narcissist alert" ringtone when the deceit score exceeds 75%.
export default function NarcissistAlert({ deceitScore }) {
  const audioRef = useRef(null);
  const firedRef = useRef(false);

  useEffect(() => {
    if (deceitScore > 75 && !firedRef.current) {
      firedRef.current = true;
      const audio = audioRef.current;
      if (audio) {
        audio.currentTime = 0;
        audio.play().catch(() => {});
      }
    }
    if (deceitScore <= 75) {
      firedRef.current = false;
    }
  }, [deceitScore]);

  return <audio ref={audioRef} src={ALERT_URL} preload="auto" />;
}