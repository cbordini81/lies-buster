import React, { useState, useMemo, useRef, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { WORLD_CITIES } from "@/lib/worldCities";
import { base44 } from "@/api/base44Client";
import { MapPin, Search, Loader2, Globe } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#2b211a";
const MUTE = "#6b5a45";
const GOLD = "#c5a059";
const PARCHMENT = "#f0e6d2";
const PARCHMENT_SHADOW = "#d3bfa0";

function formatCoord(lat, lon) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lon).toFixed(2)}°${ew}`;
}

function Row({ c, isSelected, isLast, onSelect }) {
  return localize(
    <button
      type="button"
      onClick={onSelect}
      className="w-full text-left px-3 py-2.5 transition-colors flex items-center justify-between gap-2 sm:py-2"
      style={{
        fontFamily: SERIF,
        color: INK,
        background: isSelected ? `${GOLD}25` : "transparent",
        borderBottom: isLast ? "none" : `1px solid ${GOLD}20`,
      }}
      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.background = `${PARCHMENT_SHADOW}50`; }}
      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.background = "transparent"; }}
    >
      <div className="min-w-0">
        <p className="text-[14px] font-medium truncate sm:text-[13px]">{c.city}</p>
        <p className="text-[10px] truncate" style={{ color: MUTE }}>{c.country}</p>
      </div>
      <span className="text-[10px] shrink-0 tabular-nums" style={{ color: MUTE, fontVariantNumeric: "tabular-nums" }}>
        {formatCoord(c.lat, c.lon)}
      </span>
    </button>
  );
}

export default function CityScroll({ selectedPlace, onSelect }) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [liveResults, setLiveResults] = useState([]);
  const [liveLoading, setLiveLoading] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    // On a phone a tap outside fires no mousedown, so the panel would stay open.
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, []);

  // Debounced live geocoding — any town on Earth not in the offline atlas.
  useEffect(() => {
    const q = query.trim();
    if (q.length < 3) {
      setLiveResults([]);
      setLiveLoading(false);
      return;
    }
    // A name the offline atlas already holds exactly needs no server round-trip.
    if (WORLD_CITIES.some((c) => c.city.toLowerCase() === q.toLowerCase())) {
      setLiveResults([]);
      setLiveLoading(false);
      return;
    }
    setLiveLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke("geocode-city", { query: q });
        setLiveResults(res.data?.results || []);
      } catch {
        setLiveResults([]);
      }
      setLiveLoading(false);
    }, 600);
    return () => clearTimeout(t);
  }, [query]);

  const offline = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_CITIES;
    return WORLD_CITIES.filter(
      (c) => c.city.toLowerCase().includes(q) || c.country.toLowerCase().includes(q)
    );
  }, [query]);

  const pick = (c) => {
    const label = `${c.city}, ${c.country}`;
    onSelect(label, c.lat, c.lon, c.timezone);
    setOpen(false);
    setQuery("");
    setLiveResults([]);
  };

  const showLive = query.trim().length >= 3;
  const hasOffline = offline.length > 0;
  const hasLive = liveResults.length > 0;

  return localize(
    <div ref={containerRef} className="relative mt-1.5">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 py-1 text-[12px] transition-colors hover:opacity-70 sm:py-0 sm:text-[11px]"
        style={{ fontFamily: SERIF, color: MUTE }}
      >
        <MapPin className="w-3 h-3" style={{ color: GOLD }} />
        <span>{open ? t("city.close") : t("city.open")}</span>
      </button>

      {open && (
        <div
          className="absolute z-50 mt-2 w-full rounded-lg shadow-lg overflow-hidden"
          style={{ background: PARCHMENT, border: `1px solid ${GOLD}`, boxShadow: "0 4px 16px rgba(80,60,30,0.2)" }}
        >
          {/* Search bar */}
          <div
            className="flex items-center gap-2 px-3 py-2 border-b"
            style={{ borderColor: `${GOLD}40`, background: `${PARCHMENT_SHADOW}40` }}
          >
            <Search className="w-3.5 h-3.5 shrink-0" style={{ color: MUTE }} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("city.search")}
              className="flex-1 min-w-0 bg-transparent border-0 outline-none text-[16px] placeholder:text-[#b8a78a] sm:text-[13px]"
              style={{ fontFamily: SERIF, color: INK }}
              autoFocus
            />
            {liveLoading && <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" style={{ color: MUTE }} />}
          </div>

          {/* Scrollable list */}
          <div className="overflow-y-auto" style={{ maxHeight: "300px", scrollbarWidth: "thin", WebkitOverflowScrolling: "touch" }}>
            {!hasOffline && !hasLive && !liveLoading && (
              <p className="px-3 py-4 text-center text-[12px] italic" style={{ fontFamily: SERIF, color: MUTE }}>
                {t("city.empty")}
              </p>
            )}

            {/* Offline atlas picks */}
            {hasOffline && (
              <>
                {!showLive && (
                  <p className="px-3 pt-2 pb-1 text-[9px] uppercase tracking-wider" style={{ color: MUTE }}>
                    {t("city.fromAtlas")}
                  </p>
                )}
                {offline.slice(0, 60).map((c, i) => {
                  const label = `${c.city}, ${c.country}`;
                  return localize(
                    <Row
                      key={`off_${i}`}
                      c={c}
                      isSelected={selectedPlace === label}
                      isLast={!showLive && i === Math.min(offline.length, 60) - 1}
                      onSelect={() => pick(c)}
                    />
                  );
                })}
              </>
            )}

            {/* Live worldwide results */}
            {showLive && (
              <div>
                <div
                  className="flex items-center gap-1.5 px-3 py-1.5"
                  style={{ background: `${PARCHMENT_SHADOW}30`, borderTop: `1px solid ${GOLD}30`, borderBottom: `1px solid ${GOLD}30` }}
                >
                  <Globe className="w-3 h-3" style={{ color: GOLD }} />
                  <span className="text-[9px] uppercase tracking-wider" style={{ color: MUTE }}>
                    {t("city.worldwide")} {liveLoading ? t("city.searching") : hasLive ? "" : t("city.noExtra")}
                  </span>
                </div>
                {liveResults.map((c, i) => {
                  const label = `${c.city}, ${c.country}`;
                  return localize(
                    <Row
                      key={`live_${i}`}
                      c={c}
                      isSelected={selectedPlace === label}
                      isLast={i === liveResults.length - 1}
                      onSelect={() => pick(c)}
                    />
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}