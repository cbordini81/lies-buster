import React from "react";
import { playClickSound } from "@/lib/clickSound";

// The live Google Play listing. One constant, so the badge and any other place
// that points to the Android app can never drift to different addresses.
export const GOOGLE_PLAY_URL = "https://play.google.com/store/apps/details?id=com.liesbuster.app";

// A "Get it on Google Play" badge, drawn in the same dark palette as the App
// Store badge beside it, so the two sit together instead of one of them punching
// a white rectangle into the page.
export default function GooglePlayBadge({ className = "" }) {
  return (
    <a
      href={GOOGLE_PLAY_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => playClickSound()}
      aria-label="Get Lies Buster on Google Play"
      className={`inline-flex items-center gap-2.5 rounded-xl border border-neutral-700 bg-black px-3.5 py-2 text-white transition hover:border-neutral-500 hover:bg-neutral-900 active:scale-95 ${className}`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 shrink-0" fill="currentColor">
        <path d="M4.9 2.3 20.2 12 4.9 21.7c-.35-.3-.5-.8-.5-1.5V3.8c0-.7.15-1.2.5-1.5z" />
      </svg>
      <span className="text-left leading-none">
        <span className="block text-[10px] font-medium uppercase tracking-wide text-neutral-300">Get it on</span>
        <span className="mt-1 block text-[15px] font-semibold tracking-tight">Google Play</span>
      </span>
    </a>
  );
}