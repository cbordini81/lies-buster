import React, { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Star, Sparkles } from "lucide-react";
import { base44 } from "@/api/base44Client";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";
const INK = "#4A3728";
const MUTE = "#8B7355";

export default function AstroReading() {
  const [name, setName] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [reading, setReading] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    base44.auth
      .me()
      .then((u) => setName(u.full_name || ""))
      .catch(() => {});
  }, []);

  const generate = async () => {
    if (!birthDate) return;
    setLoading(true);
    setReading("");
    try {
      const res = await base44.integrations.Core.InvokeLLM({
        prompt: `You are a warm, insightful astrologer. The user's name is "${name || "friend"}" and their birth date is ${birthDate}. Write a personalised, uplifting astrological / natal-style reading: identify the likely sun sign, describe a few key traits, and offer gentle guidance for their journey of truth and self-discovery. Address them in the second person by name. Keep it compassionate and about 180 words. No disclaimers.`,
      });
      setReading(typeof res === "string" ? res : String(res));
    } catch (e) {
      setReading("The stars seem clouded right now — please try again in a moment.");
    }
    setLoading(false);
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-2">
        <Star className="w-6 h-6" style={{ color: "#D4A86A" }} />
        <h2 className="text-2xl font-semibold tracking-tight" style={{ fontFamily: SERIF, color: INK }}>
          Astro Reading
        </h2>
      </div>
      <p className="text-sm mb-6 italic" style={{ fontFamily: SERIF, color: MUTE }}>
        A gift for reaching the end of the ancient road. Let the stars reflect what you've already uncovered.
      </p>

      <Card
        className="p-6 rounded-2xl shadow-sm bg-[#FAF4EA] border-[#E8DCC8]"
        style={{ boxShadow: "0 2px 10px rgba(140,120,90,0.07)" }}
      >
        <div className="grid sm:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ fontFamily: SERIF, color: MUTE }}>
              Your name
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
              Birth date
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
          {loading ? "Reading the stars…" : "Reveal my reading"}
        </Button>
      </Card>

      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="w-7 h-7 border-4 border-[#E8DCC8] border-t-[#A0522D] rounded-full animate-spin" />
        </div>
      )}

      {!loading && reading && (
        <Card
          className="mt-6 p-6 rounded-2xl shadow-sm bg-[#FAF4EA] border-[#E8DCC8]"
          style={{ boxShadow: "0 2px 10px rgba(140,120,90,0.07)" }}
        >
          <p className="text-[15px] leading-relaxed whitespace-pre-line" style={{ fontFamily: SERIF, color: INK }}>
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