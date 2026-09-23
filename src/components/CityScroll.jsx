import React, { useState, useMemo, useRef, useEffect } from "react";
import { WORLD_CITIES } from "@/lib/worldCities";
import { MapPin, Search } from "lucide-react";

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

export default function CityScroll({ selectedPlace, onSelect }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORLD_CITIES;
    return WORLD_CITIES.filter(
      (c) =>
        c.city.toLowerCase().includes(q) ||
        c.country.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div ref={containerRef} className="relative mt-1.5">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 text-[11px] transition-colors hover:opacity-70"
        style={{ fontFamily: SERIF, color: MUTE }}
      >
        <MapPin className="w-3 h-3" style={{ color: GOLD }} />
        <span>{open ? "Close city atlas" : "Choose from the world atlas"}</span>
      </button>

      {open && (
        <div
          className="absolute z-50 mt-2 w-full rounded-lg shadow-lg overflow-hidden"
          style={{
            background: PARCHMENT,
            border: `1px solid ${GOLD}`,
            boxShadow: "0 4px 16px rgba(80,60,30,0.2)",
          }}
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
              placeholder="Search cities…"
              className="flex-1 bg-transparent border-0 outline-none text-[13px] placeholder:text-[#b8a78a]"
              style={{ fontFamily: SERIF, color: INK }}
              autoFocus
            />
          </div>

          {/* Scrollable city list */}
          <div
            className="overflow-y-auto"
            style={{ maxHeight: "220px", scrollbarWidth: "thin" }}
          >
            {filtered.length === 0 ? (
              <p
                className="px-3 py-4 text-center text-[12px] italic"
                style={{ fontFamily: SERIF, color: MUTE }}
              >
                No cities found in the atlas.
              </p>
            ) : (
              filtered.map((c, i) => {
                const label = `${c.city}, ${c.country}`;
                const isSelected = selectedPlace === label;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      onSelect(label, c.lat, c.lon, c.timezone);
                      setOpen(false);
                      setQuery("");
                    }}
                    className="w-full text-left px-3 py-2 transition-colors flex items-center justify-between gap-2"
                    style={{
                      fontFamily: SERIF,
                      color: INK,
                      background: isSelected ? `${GOLD}25` : "transparent",
                      borderBottom: i < filtered.length - 1 ? `1px solid ${GOLD}20` : "none",
                    }}
                    onMouseEnter={(e) => {
                      if (!isSelected) e.currentTarget.style.background = `${PARCHMENT_SHADOW}50`;
                    }}
                    onMouseLeave={(e) => {
                      if (!isSelected) e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <div className="min-w-0">
                      <p className="text-[13px] font-medium truncate">{c.city}</p>
                      <p className="text-[10px] truncate" style={{ color: MUTE }}>
                        {c.country}
                      </p>
                    </div>
                    <span
                      className="text-[10px] shrink-0 tabular-nums"
                      style={{ color: MUTE, fontVariantNumeric: "tabular-nums" }}
                    >
                      {formatCoord(c.lat, c.lon)}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}