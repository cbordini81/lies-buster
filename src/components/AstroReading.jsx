import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#4A3728";
const MUTE = "#8B7355";
const GOLD = "#A0522D";

export default function AstroReading() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [seed, setSeed] = useState(null);
  const [reading, setReading] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44
      .auth
      .me()
      .then((u) => {
        setName(u.full_name || "");
        if (u.astro_seed) setSeed(u.astro_seed);
      })
      .catch(() => {});
  }, []);

  const generate = async () => {
    if (!birthDate) return;
    setLoading(true);
    setReading("");
    try {
      const seedLine = seed
        ? `The seeker has just completed their long road of one hundred and eleven reckonings. The final text they faced bore a truth-light of ${seed.truth_score} and a shadow of deceit measuring ${seed.deceit_score}, with ${seed.triggered_count} marks of falsehood surfaced${seed.markers && seed.markers.length ? ` (among them: ${seed.markers.join(", ")})` : ""}. The essence of that final reckoning: "${seed.summary}". Weave the patterns of this final reckoning into the reading — let the stars speak to what the seeker has already learned about truth, shadow, and their own discernment.`
        : `The seeker has walked the ancient road of one hundred and eleven reckonings to earn this reading.`;

      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are an ancient oracle and mystic astrologer, speaking in the voice of old parchment and starlight. The seeker's name is "${name || "wanderer"}" and their birth date is ${birthDate}. ${seedLine}

Write a personalised natal-style reading in an archaic, mystical, poetic voice — as though inscribed long ago by candlelight. Use timeless, ceremonial language (thee, thou, hath, behold, verily) but keep it warm and uplifting, never bleak. Identify the likely sun sign and speak of it as a guiding constellation. Then weave in what the seeker uncovered at the end of their road of reckonings — how their discernment has grown, what the surfaced shadows taught, and the light that now guides them onward. Address them in the second person by name. Close with a single benediction or prophecy for the road ahead. About 200 words. No disclaimers, no headings, one flowing passage.`,
      });
      setReading(typeof res === "string" ? res : String(res));
    } catch (e) {
      setReading("The veil grows thick and the stars are dim — return when the night has cleared, and ask again.");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <Star className="w-6 h-6" style={{ color: "#D4A86A" }} />
        <h2 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: SERIF, color: INK }}>
          The Astrologer&apos;s Reckoning
        </h2>
      </div>
      <p className="text-sm mb-6 italic" style={{ fontFamily: SERIF, color: MUTE }}>
        A gift for those who have walked the full ancient road of one hundred and eleven reckonings. The stars shall mirror what thy own discernment hath already uncovered.
      </p>

      <Card
        className="p-6 rounded-2xl shadow-sm bg-[#FAF4EA] border-[#E8DCC8]"
        style={{ boxShadow: "0 2px 10px rgba(140,120,90,0.07)" }}
      >
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: SERIF, color: MUTE }}>
              Thy name
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Alex"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4C0] bg-white/70 text-[15px] text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#D4A86A]/30"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: SERIF, color: MUTE }}>
              Thy birth date
            </label>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E0D4C0] bg-white/70 text-[15px] text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#D4A86A]/30"
            />
          </div>
        </div>

        <Button
          onClick={generate}
          disabled={!birthDate || loading}
          className="w-full rounded-full bg-[#4A3728] hover:bg-[#3a2a1f] text-[#FAF4EA]"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          {loading ? "The stars are aligning…" : "Reveal my reckoning"}
        </Button>
      </Card>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-7 h-7 border-4 border-[#E8DCC8] border-t-[#A0522D] rounded-full animate-spin" />
        </div>
      )}

      {!loading && reading && (
        <Card
          className="mt-6 p-6 rounded-2xl shadow-sm bg-[#FAF4EA] border-[#E8DCC8] relative overflow-hidden"
          style={{ boxShadow: "0 2px 10px rgba(140,120,90,0.07)" }}
        >
          <div className="absolute top-3 right-4 text-2xl select-none" style={{ color: "#D4A86A", opacity: 0.5 }}>✦</div>
          <p className="text-[15px] leading-relaxed whitespace-pre-line italic" style={{ fontFamily: SERIF, color: INK }}>
            {reading}
          </p>
        </Card>
      )}

      <p className="mt-6 text-center text-[10px] leading-relaxed select-none" style={{ color: "#B8A78A" }} title="For entertainment purposes only">
        For entertainment purposes only
      </p>
    </div>
  );
}