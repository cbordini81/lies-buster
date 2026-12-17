import React, { useState, useRef, useEffect } from "react";
import localize from "@/lib/i18n/localize";
import { base44 } from "@/api/base44Client";
import { Loader2 } from "lucide-react";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

// What the atlas has already answered for each query, so going back over letters
// already typed is instant instead of another trip to the server.
const CACHE = new Map();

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
  // The label whose coordinates are already in the form, so a place that has
  // been confirmed is never looked up again when the field is left.
  const resolved = useRef("");
  // The lookup that runs once the field is left. A tap on a suggestion cancels
  // it, so choosing a place by hand is never overridden by the first match for
  // what was typed.
  const settle = useRef(null);
  // The text the list on screen was fetched for, so a place is never confirmed
  // from matches that belong to letters already changed.
  const resultsFor = useRef("");

  useEffect(() => {
    const q = value.trim();
    // A place that is already confirmed needs no second lookup.
    if (q.length < 3 || q === resolved.current) {
      setResults([]);
      resultsFor.current = "";
      setLoading(false);
      return;
    }
    const known = CACHE.get(q.toLowerCase());
    if (known) {
      resultsFor.current = q;
      setResults(known);
      setLoading(false);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await base44.functions.invoke("geocode-city", { query: q });
        const found = res.data?.results || [];
        if (found.length && CACHE.size < 80) CACHE.set(q.toLowerCase(), found);
        resultsFor.current = q;
        setResults(found);
      } catch {
        setResults([]);
      }
      setLoading(false);
    }, 250);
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
      clearTimeout(settle.current);
      document.removeEventListener("mousedown", h);
      document.removeEventListener("touchstart", h);
    };
  }, []);

  const show = focused && value.trim().length >= 3 && (loading || results.length > 0);

  const pick = (c) => {
    const label = `${c.city}, ${c.country}`;
    clearTimeout(settle.current);
    resolved.current = label;
    onChange(label);
    onCoords({ lat: c.lat, lon: c.lon, timezone: c.timezone });
    setResults([]);
    setFocused(false);
  };

  // Leaving the field with a place typed and nothing chosen looks that place up
  // as it stands and takes its first match, so spelling a town is enough to go
  // on with: nobody has to find it in the world atlas to be allowed a reading.
  // A place already confirmed, or a tap on a suggestion, is left alone.
  const confirmTyped = async () => {
    const q = value.trim();
    if (q.length < 2 || q === resolved.current) return;
    if (results.length && resultsFor.current === q) {
      pick(results[0]);
      return;
    }
    const known = CACHE.get(q.toLowerCase());
    if (known?.length) {
      pick(known[0]);
      return;
    }
    setLoading(true);
    try {
      const res = await base44.functions.invoke("geocode-city", { query: q });
      const first = (res.data?.results || [])[0];
      if (first) pick(first);
    } catch {
      // The field keeps what was typed, and the atlas is still there to choose from.
    }
    setLoading(false);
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
        onBlur={() => {
          clearTimeout(settle.current);
          // A moment's grace, so a tap on a suggestion in the list is the pick
          // and not the first match for the letters typed before it.
          settle.current = setTimeout(confirmTyped, 200);
        }}
        placeholder={placeholder}
        className={inputClass}
        style={inputStyle}
      />
      {loading && (
        <Loader2 className="w-3.5 h-3.5 animate-spin absolute right-0 top-1.5" style={{ color: mute }} />
      )}
      {show && (
        <div
          className="absolute z-30 left-0 right-0 mt-1 rounded-lg shadow-lg overflow-hidden"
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