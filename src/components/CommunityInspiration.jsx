import React, { useState, useRef, useCallback } from "react";
import localize from "@/lib/i18n/localize";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Quote, Sparkles } from "lucide-react";
import { INSPIRATION_QUOTES } from "@/lib/inspirationQuotes";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

// Deep magical chime — synthesized via Web Audio API (no external files).
// A low resonant chord (C2 + G2) with a slow shimmer overtone and long decay.
function playDeepMagic() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    const now = ctx.currentTime;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0, now);
    master.gain.linearRampToValueAtTime(0.85, now + 0.04);
    master.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
    master.connect(ctx.destination);

    // gentle lowpass for warmth
    const filter = ctx.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, now);
    filter.Q.value = 0.6;
    filter.connect(master);

    // deep root chord: C2, G2, C3 — warm and resonant
    const chord = [65.41, 98.0, 130.81];
    chord.forEach((freq) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      // slow detune wobble for a "magical" breath
      osc.detune.setValueAtTime(0, now);
      osc.detune.linearRampToValueAtTime(6, now + 1.6);
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.0);
      osc.connect(gain);
      gain.connect(filter);
      osc.start(now);
      osc.stop(now + 3.2);
    });

    // high shimmer overtone (E6) — the "magic" sparkle riding the deep tone
    const shimmer = ctx.createOscillator();
    const shimmerGain = ctx.createGain();
    shimmer.type = "triangle";
    shimmer.frequency.setValueAtTime(1318.51, now);
    shimmerGain.gain.setValueAtTime(0, now);
    shimmerGain.gain.linearRampToValueAtTime(0.05, now + 0.5);
    shimmerGain.gain.exponentialRampToValueAtTime(0.0001, now + 2.6);
    shimmer.connect(shimmerGain);
    shimmerGain.connect(master);
    shimmer.start(now);
    shimmer.stop(now + 2.8);
  } catch {
    /* audio not available — silently ignore */
  }
}

export default function CommunityInspiration() {
  const { lang } = useLanguage();
  const [quote, setQuote] = useState(null);
  const [pressed, setPressed] = useState(false);

  const generate = useCallback(() => {
    playDeepMagic();
    // haptic feedback on supported mobile devices
    try { if (navigator.vibrate) navigator.vibrate(18); } catch { /* ignore */ }

    let idx = Math.floor(Math.random() * INSPIRATION_QUOTES.length);
    // avoid repeating the same quote twice in a row
    if (quote && INSPIRATION_QUOTES.length > 1) {
      while (INSPIRATION_QUOTES[idx].text === quote.text) {
        idx = Math.floor(Math.random() * INSPIRATION_QUOTES.length);
      }
    }
    setQuote(INSPIRATION_QUOTES[idx]);

    // replay the press animation
    setPressed(false);
    requestAnimationFrame(() => setPressed(true));
  }, [quote]);

  return localize(
    <div className="mb-6">
      <button
        onClick={generate}
        aria-label={lang === "it" ? "Genera una citazione" : lang === "es" ? "Generar una cita" : "Generate a quote"}
        className="w-full flex items-center justify-center gap-2.5 px-6 py-4 rounded-2xl border border-slate-200 bg-gradient-to-br from-white to-slate-50 shadow-sm hover:shadow-md active:scale-[0.97] transition-all duration-200 select-none touch-manipulation"
      >
        <Sparkles className={`w-5 h-5 text-amber-500 transition-transform duration-500 ${pressed ? "scale-125 rotate-12" : "scale-100"}`} />
        <span className="text-base font-medium text-slate-700">
          {lang === "it" ? "Per te" : lang === "es" ? "Para ti" : "For you"}
        </span>
        <Quote className="w-4 h-4 text-slate-300" />
      </button>

      {quote && (
        <div
          key={quote.text}
          className="mt-3 relative p-5 rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-50 to-white shadow-sm animate-[fadeInUp_0.5s_ease-out]"
        >
          <span
            className="absolute top-3 left-3 text-3xl leading-none text-slate-200 select-none"
            style={{ fontFamily: SERIF }}
          >
            &ldquo;
          </span>
          <p
            className="relative pl-6 text-[15px] leading-relaxed text-slate-700"
            style={{ fontFamily: SERIF }}
          >
            {quote.text}
          </p>
          <p className="mt-3 text-[10px] uppercase tracking-wider text-slate-400 pl-6">
            {quote.author} — {quote.theme}
          </p>
        </div>
      )}

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}