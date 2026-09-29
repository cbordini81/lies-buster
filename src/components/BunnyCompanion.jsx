import React, { useState, useMemo } from "react";
import { drawRunes } from "@/lib/elderFuthark";

// A small, charming SVG bunny companion that appears every 27 analyses and
// offers the user a draw from the Elder Futhark — pick a rune, read its meaning.
export default function BunnyCompanion({ onClose }) {
  const runes = useMemo(() => drawRunes(6), []);
  const [picked, setPicked] = useState(null);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl bg-gradient-to-b from-amber-50 to-white border border-amber-200 shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-300">
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center text-lg leading-none"
          aria-label="Dismiss"
        >
          ×
        </button>

        {/* Bunny */}
        <div className="flex justify-center mb-1">
          <Bunny />
        </div>

        {!picked ? (
          <>
            <h3 className="text-center text-lg font-semibold text-slate-800">
              The bunny has a gift for you
            </h3>
            <p className="text-center text-sm text-slate-500 mt-1 mb-5 leading-relaxed">
              Every 27th reading, a little companion hops in with the old runes.
              Choose one stone — let it speak to where you are.
            </p>

            <div className="grid grid-cols-3 gap-3">
              {runes.map((rune, i) => (
                <button
                  key={i}
                  onClick={() => setPicked(rune)}
                  className="group aspect-square rounded-2xl bg-gradient-to-b from-stone-200 to-stone-400 border border-stone-500/30 shadow-md hover:shadow-lg hover:-translate-y-0.5 transition-all flex items-center justify-center"
                >
                  <div className="w-10 h-12 rounded-lg bg-stone-700/20 group-hover:bg-stone-700/30 transition-colors" />
                </button>
              ))}
            </div>
            <p className="text-center text-xs text-slate-400 mt-4">Tap a stone to turn it</p>
          </>
        ) : (
          <div className="text-center animate-in fade-in duration-500">
            <div className="mx-auto mb-3 w-24 h-28 rounded-2xl bg-gradient-to-b from-amber-100 to-amber-200 border-2 border-amber-400/60 shadow-lg flex items-center justify-center">
              <span className="text-5xl text-stone-700 font-serif">{picked.symbol}</span>
            </div>
            <p className="text-xs uppercase tracking-widest text-amber-600 font-medium">{picked.keyword}</p>
            <h3 className="text-xl font-semibold text-slate-800 mt-0.5 mb-3">{picked.name}</h3>
            <p className="text-sm text-slate-600 leading-relaxed px-2">{picked.meaning}</p>
            <button
              onClick={onClose}
              className="mt-5 px-5 py-2 rounded-full bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 transition"
            >
              Thank you, little one
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Bunny() {
  return (
    <svg viewBox="0 0 120 130" className="w-28 h-32" aria-hidden="true">
      {/* Ears */}
      <ellipse cx="42" cy="28" rx="9" ry="24" fill="#f5f0e6" stroke="#d6cdb8" strokeWidth="1.5" />
      <ellipse cx="78" cy="28" rx="9" ry="24" fill="#f5f0e6" stroke="#d6cdb8" strokeWidth="1.5" />
      <ellipse cx="42" cy="30" rx="4" ry="16" fill="#f4c8c8" />
      <ellipse cx="78" cy="30" rx="4" ry="16" fill="#f4c8c8" />
      {/* Head */}
      <ellipse cx="60" cy="68" rx="26" ry="24" fill="#fbf7ee" stroke="#d6cdb8" strokeWidth="1.5" />
      {/* Cheeks */}
      <circle cx="48" cy="74" r="6" fill="#fbd5d5" opacity="0.7" />
      <circle cx="72" cy="74" r="6" fill="#fbd5d5" opacity="0.7" />
      {/* Eyes */}
      <circle cx="51" cy="66" r="3" fill="#3a3a3a" />
      <circle cx="69" cy="66" r="3" fill="#3a3a3a" />
      <circle cx="52" cy="65" r="1" fill="#fff" />
      <circle cx="70" cy="65" r="1" fill="#fff" />
      {/* Nose */}
      <path d="M60 71 L56 75 L64 75 Z" fill="#e89a9a" />
      {/* Mouth */}
      <path d="M60 76 Q57 79 54 78 M60 76 Q63 79 66 78" fill="none" stroke="#b89a8a" strokeWidth="1.2" strokeLinecap="round" />
      {/* Whiskers */}
      <line x1="40" y1="73" x2="28" y2="71" stroke="#c9bea8" strokeWidth="1" />
      <line x1="40" y1="76" x2="28" y2="77" stroke="#c9bea8" strokeWidth="1" />
      <line x1="80" y1="73" x2="92" y2="71" stroke="#c9bea8" strokeWidth="1" />
      <line x1="80" y1="76" x2="92" y2="77" stroke="#c9bea8" strokeWidth="1" />
      {/* Body */}
      <ellipse cx="60" cy="108" rx="22" ry="18" fill="#fbf7ee" stroke="#d6cdb8" strokeWidth="1.5" />
      {/* Feet */}
      <ellipse cx="48" cy="122" rx="7" ry="5" fill="#f0e9d8" />
      <ellipse cx="72" cy="122" rx="7" ry="5" fill="#f0e9d8" />
    </svg>
  );
}