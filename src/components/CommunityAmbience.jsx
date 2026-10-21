import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// "Whimsical" by leberch — Pixabay Content License (free to use, no attribution).
// Kept to a whisper so it only colours the Community room.
const TRACK_SRC =
  "https://cdn.pixabay.com/download/audio/2024/10/07/audio_4a66e69b7d.mp3?filename=leberch-whimsical-248036.mp3";
const TARGET_VOLUME = 0.02;
const STORAGE_KEY = "community_music";

/**
 * CommunityAmbience — a very faint, looping background track that exists only
 * while the Community view is mounted, and fades away the moment it closes.
 * It brings its own on/off control and remembers the member's choice.
 */
export default function CommunityAmbience() {
  const { t } = useLanguage();
  const audioRef = useRef(null);
  const fadeRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const fadeIn = (audio) => {
    clearInterval(fadeRef.current);
    fadeRef.current = setInterval(() => {
      const next = Math.min(TARGET_VOLUME, audio.volume + TARGET_VOLUME / 20);
      audio.volume = next;
      if (next >= TARGET_VOLUME) clearInterval(fadeRef.current);
    }, 120);
  };

  useEffect(() => {
    const audio = new Audio(TRACK_SRC);
    audio.loop = true;
    audio.preload = "auto";
    audio.volume = 0;
    audio.playsInline = true;
    audioRef.current = audio;

    // The Community tab is opened by a tap, so the gesture that permits
    // playback is already there; a refusal stays silent. A member who turned
    // the music off is never played to again.
    if (localStorage.getItem(STORAGE_KEY) !== "off") {
      audio.play().then(() => {
        setPlaying(true);
        fadeIn(audio);
      }).catch(() => {});
    }

    return () => {
      clearInterval(fadeRef.current);
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
  }, []);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      clearInterval(fadeRef.current);
      audio.pause();
      setPlaying(false);
      localStorage.setItem(STORAGE_KEY, "off");
    } else {
      audio.play().then(() => {
        setPlaying(true);
        fadeIn(audio);
        localStorage.setItem(STORAGE_KEY, "on");
      }).catch(() => {});
    }
  };

  return (
    <div className="flex justify-end mb-3">
      <button
        onClick={toggle}
        title={playing ? t("community.musicOn") : t("community.musicOff")}
        className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-medium text-teal-100 transition active:scale-95"
      >
        {playing ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
        <span>{playing ? t("community.musicOn") : t("community.musicOff")}</span>
      </button>
    </div>
  );
}