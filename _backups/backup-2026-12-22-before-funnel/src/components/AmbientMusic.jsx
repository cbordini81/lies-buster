import React, { useState, useEffect, useRef } from "react";
import { Volume2, VolumeX } from "lucide-react";

// Royalty-free music from Mixkit (Mixkit License — free for commercial use,
// no attribution required). Each section gets its own ambient track.
const TRACKS = {
  tarot: {
    src: "https://assets.mixkit.co/music/139/139.mp3",
    label: "Spirit in the Woods",
  },
  astro: {
    src: "https://assets.mixkit.co/music/571/571.mp3",
    label: "Voxscape",
  },
  fullmoon: {
    src: "https://assets.mixkit.co/music/583/583.mp3",
    label: "Cancion de Crystal",
  },
  soul: {
    src: "https://assets.mixkit.co/music/127/127.mp3",
    label: "Valley Sunset",
  },
  twinflames: {
    src: "https://assets.mixkit.co/music/114/114.mp3",
    label: "Kodama Night Town",
  },
  // Dailies is the light, practical half of the app, so it gets the one bright,
  // happy-go-lucky tune of the set rather than the Astro meditation it used to
  // borrow.
  dailies: {
    src: "https://assets.mixkit.co/music/5/5.mp3",
    label: "Feeling Happy",
  },
};

/**
 * AmbientMusic — a small, self-contained looping background-music toggle.
 * @param {string} track — one of "tarot" | "astro" | "fullmoon" | "soul" | "twinflames" | "dailies"
 * @param {string} tone — "light" (for dark surfaces) or "dark" (for light surfaces)
 */
export default function AmbientMusic({ track = "tarot", tone = "dark" }) {
  const audioRef = useRef(null);
  const [playing, setPlaying] = useState(false);

  const def = TRACKS[track] || TRACKS.tarot;

  useEffect(() => {
    const audio = new Audio(def.src);
    audio.loop = true;
    audio.volume = 0.35;
    // Nothing is fetched until the toggle is used. Preloading the track meant
    // every screen carrying this widget pulled megabytes of music over the
    // phone's own connection before the page could settle, for music that is
    // off by default and that most people never start.
    audio.preload = "none";
    audioRef.current = audio;

    // Respect saved preference — default to off (browsers block autoplay anyway).
    const saved = localStorage.getItem(`ambient_music_${track}`);
    if (saved === "on") {
      audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }

    return () => {
      audio.pause();
      audio.src = "";
      audioRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [track]);

  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) {
      audio.pause();
      setPlaying(false);
      localStorage.setItem(`ambient_music_${track}`, "off");
    } else {
      audio.play().then(() => {
        setPlaying(true);
        localStorage.setItem(`ambient_music_${track}`, "on");
      }).catch(() => setPlaying(false));
    }
  };

  const colors =
    tone === "light"
      ? "bg-white/15 hover:bg-white/25 text-white border-white/30"
      : "bg-black/5 hover:bg-black/10 text-slate-700 border-slate-300/60";

  return (
    <button
      onClick={toggle}
      title={playing ? `Pause ambient music — ${def.label}` : `Play ambient music — ${def.label}`}
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition disabled:opacity-40 ${colors}`}
    >
      {playing ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
      <span className="hidden sm:inline">{playing ? "On" : "Off"}</span>
    </button>
  );
}