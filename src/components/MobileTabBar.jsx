import React from "react";
import { Link, useLocation } from "react-router-dom";
import { Search, Orbit, MessagesSquare, Info } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The app tabs, as a fixed bar at the foot of the screen on phones.
// Tabs are still routes, but a tap replaces the current entry rather than
// adding one: switching tabs must not pile up history, so the back gesture
// only ever walks the stack inside the tab in view.
const TABS = [
  { key: "analyze", Icon: Search, labelKey: "tab.analyze", color: "text-red-500" },
  { key: "trends", Icon: Orbit, labelKey: "tab.trends", color: "text-amber-300" },
  { key: "community", Icon: MessagesSquare, labelKey: "tab.community", color: "text-teal-300" },
];

// Every astrology and tarot screen lives behind the Features tab, so it stays lit.
const TRENDS_TABS = ["trends", "astro", "twinflames", "fullmoon", "soul", "tarot", "dailies"];

export default function MobileTabBar({ tab, onSelect, onPlay }) {
  const { t, lang } = useLanguage();
  const { pathname } = useLocation();
  const aboutActive = pathname === "/features";
  const aboutLabel = lang === "it" ? "Chi siamo" : lang === "es" ? "Nosotros" : "About";

  // No backdrop blur on the bar, and no transparency either: at 95% black the
  // words scrolling underneath showed through it, so a form's last field and
  // the bar's own labels read on top of each other. It is solid, so whatever
  // passes behind it is simply hidden.
  return (
    <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-black border-t border-amber-500/15 pb-safe">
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

        {/* The tour of everything the app does, one tap from any screen: the
            phone's own "About us" button, always in the thumb zone. */}
        <Link
          to="/features"
          onClick={() => onPlay?.()}
          className={`relative flex-1 min-h-[56px] flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold text-gold transition ${
            aboutActive ? "" : "opacity-70"
          }`}
        >
          {aboutActive && <span className="absolute top-0 inset-x-4 h-0.5 rounded-full bg-current" />}
          <Info className="w-5 h-5" />
          <span className="truncate max-w-full px-1">{aboutLabel}</span>
        </Link>
      </div>
    </nav>
  );
}