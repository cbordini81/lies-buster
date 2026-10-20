import { useEffect, useRef } from "react";

// "Whimsical" by leberch — Pixabay Content License (free to use, no attribution).
// Kept to a whisper so it only colours the Community room.
const TRACK_SRC =
  "https://cdn.pixabay.com/download/audio/2024/10/07/audio_4a66e69b7d.mp3?filename=leberch-whimsical-248036.mp3";
const TARGET_VOLUME = 0.07;

/**
 * CommunityAmbience — a very faint, looping background track that exists only
 * while the Community view is mounted, and fades away the moment it closes.
 */
export default function CommunityAmbience() {
  const audioRef = useRef(null);

  useEffect(() => {
    const audio = new Audio(TRACK_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audio.playsInline = true;
    audioRef.current = audio;

    let fade;
    const fadeIn = () => {
      clearInterval(fade);
      fade = setInterval(() => {
        const next = Math.min(TARGET_VOLUME, audio.volume + TARGET_VOLUME / 20);
        audio.volume = next;
        if (next >= TARGET_VOLUME) clearInterval(fade);
      }, 120);
    };

    // The Community tab is opened by a tap, so the gesture that permits
    // playback is already there; a refusal stays silent.
    audio.play().then(fadeIn).catch(() => {});

    return () => {
      clearInterval(fade);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  return null;
}