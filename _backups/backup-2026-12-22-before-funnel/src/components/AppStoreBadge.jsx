import React from "react";
import AppleIcon from "@/components/AppleIcon";
import { playClickSound } from "@/lib/clickSound";

// The live App Store listing. One constant, so the badge and the phone prompt
// can never drift to different addresses.
export const APP_STORE_URL = "https://apps.apple.com/us/app/lies-buster/id6826083571";

// A "Download on the App Store" badge, drawn in the app's own dark palette so
// it sits with the page instead of punching a white rectangle into it. The
// wording is Apple's, kept in English as the badge itself is.
export default function AppStoreBadge({ className = "" }) {
  return (
    <a
      href={APP_STORE_URL}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => playClickSound()}
      aria-label="Download Lies Buster on the App Store"
      className={`inline-flex items-center gap-2.5 rounded-xl border border-neutral-700 bg-black px-3.5 py-2 text-white transition hover:border-neutral-500 hover:bg-neutral-900 active:scale-95 ${className}`}
    >
      <AppleIcon className="w-6 h-6 shrink-0" />
      <span className="text-left leading-none">
        <span className="block text-[10px] font-medium uppercase tracking-wide text-neutral-300">Download on the</span>
        <span className="mt-1 block text-[15px] font-semibold tracking-tight">App Store</span>
      </span>
    </a>
  );
}