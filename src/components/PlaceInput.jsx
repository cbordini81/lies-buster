import React, { useState, useRef, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

function formatCoord(lat, lon) {
  const ns = lat >= 0 ? "N" : "S";
  const ew = lon >= 0 ? "E" : "W";
  return `${Math.abs(lat).toFixed(2)}°${ns}, ${Math.abs(lon).toFixed(2)}°${ew}`;
}

// A birth-place text input that live-resolves any town on Earth via the
// geocode-city backend function. Typing a place shows suggestions inline;
// picking one sets the place label and its coordinates/timezone.
export default function PlaceInput({
  value,
  onChange,
  onCoords,
  placeholder,
  inputClass,
  inputStyle,
  parchment = "#f0e6d2",
  parchmentShadow = "#d3bfa0",
  ink = "#2b211a",
  mute = "#6b5a45",
  gold = "#c5a059",
}) {
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);
  const wrapRef = useRef(null);

  useEffect(() => {
    const q = value.trim();
    if (q.length < 3) {
      setResults([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke("geocode-city", { query: q });
        setResults(res.data?.results || []);
      } catch {
        setResults([]);
      }
      setLoading(false);
    }, 600);
    return () => clearTimeout(t);
  }, [value]);

  useEffect(() => {
    const h = (e) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setFocused(false);
    };
    document.addEventListener("mousedown", h);
    // A tap on a phone fires no mousedown, so the suggestions would never close.
    document.addEventListener("touchstart", h);
    return () => {
      document.removeEventListener("mousedown", h);
      document.removeEventListener("touchstart", h);
    };
  }, []);

  const show = focused && value.trim().length >= 3 && (loading || results.length > 0);

  const pick = (c) => {
    const label = `${c.city}, ${c.country}`;
    onChange(label);
    onCoords({ lat: c.lat, lon: c.lon, timezone: c.timezone });
    setResults([]);
    setFocused(false);
  };

  return localize(
    <div ref={wrapRef} className="relative">
      <input
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          onCoords(null);
        }}
        onFocus={() => setFocused(true)}
        placeholder={placeholder}
        className={inputClass}
        style={inputStyle}
      />
      {loading && (
        <Loader2 className="w-3.5 h-3.5 animate-spin absolute right-0 top-1.5" style={{ color: mute }} />
      )}
      {show && (
        <div
          className="absolute z-50 left-0 right-0 mt-1 rounded-lg shadow-lg overflow-hidden"
          style={{ background: parchment, border: `1px solid ${gold}`, boxShadow: "0 4px 16px rgba(80,60,30,0.2)" }}
        >
          {results.map((c, i) => {
            const label = `${c.city}, ${c.country}`;
            const isSel = value === label;
            return localize(
              <button
                key={i}
                type="button"
                onClick={() => pick(c)}
                className="w-full text-left px-3 py-2.5 flex items-center justify-between gap-2 transition-colors sm:py-2"
                style={{
                  fontFamily: SERIF,
                  color: ink,
                  background: isSel ? `${gold}25` : "transparent",
                  borderBottom: i < results.length - 1 ? `1px solid ${gold}20` : "none",
                }}
                onMouseEnter={(e) => { if (!isSel) e.currentTarget.style.background = `${parchmentShadow}50`; }}
                onMouseLeave={(e) => { if (!isSel) e.currentTarget.style.background = "transparent"; }}
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-medium truncate sm:text-[13px]">{c.city}</p>
                  <p className="text-[10px] truncate" style={{ color: mute }}>{c.country}</p>
                </div>
                <span className="text-[10px] shrink-0 tabular-nums" style={{ color: mute, fontVariantNumeric: "tabular-nums" }}>
                  {formatCoord(c.lat, c.lon)}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}