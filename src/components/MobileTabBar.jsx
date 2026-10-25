import React from "react";
import { Search, Orbit, MessagesSquare } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The three app tabs, as a fixed bar at the foot of the screen on phones.
// Tabs are still routes: a tap pushes a history entry, so the back gesture
// walks back through the app instead of closing it.
const TABS = [
  { key: "analyze", Icon: Search, labelKey: "tab.analyze", color: "text-red-500" },
  { key: "trends", Icon: Orbit, labelKey: "tab.trends", color: "text-amber-300" },
  { key: "community", Icon: MessagesSquare, labelKey: "tab.community", color: "text-teal-300" },
];

// Every astrology and tarot screen lives behind the Features tab, so it stays lit.
const TRENDS_TABS = ["trends", "astro", "twinflames", "fullmoon", "soul", "tarot", "dailies"];

export default function MobileTabBar({ tab, onSelect, onPlay }) {
  const { t } = useLanguage();

  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-black/95 backdrop-blur-md border-t border-amber-500/15 pb-safe">
      <div className="flex items-stretch">
        {TABS.map(({ key, Icon, labelKey, color }) => {
          const active = key === "trends" ? TRENDS_TABS.includes(tab) : tab === key;
          return (
            <button
              key={key}
              onClick={() => {
                onPlay?.();
                onSelect(key);
              }}
              className={`relative flex-1 min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition ${color} ${
                active ? "" : "opacity-60"
              }`}
            >
              {active && <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-current" />}
              <Icon className="w-5 h-5" />
              <span className="truncate max-w-full px-1">{t(labelKey)}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}