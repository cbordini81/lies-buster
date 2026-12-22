import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import VerdictPlate from "@/components/verdict/VerdictPlate";
import GoldSeal from "@/components/verdict/GoldSeal";
import BrandMark from "@/components/BrandMark";
import { Loader2 } from "lucide-react";

// The idea, working, in front of you.
//
// This is not a mock-up with invented numbers: every score and every marker on
// this page comes from the app's own engine, called live, exactly as the Android
// service calls it from inside another app's chat. The plate is the shipped
// design of what the service draws over WhatsApp — the geometry, the ring, the
// count-up, the two strongest markers, and the gold seal that stays on the
// message afterwards.

const MESSAGES = [
  { id: "m1", from: "them", text: "I was asleep. My phone died. I don't even know what you're talking about." },
  { id: "m2", from: "me", text: "You texted me at 11:40." },
  { id: "m3", from: "them", text: "Honestly, I never said that. You're imagining things again." },
  { id: "m4", from: "them", text: "Everyone agrees with me, ask anyone. I would never lie to you." },
];

export default function VerdictLens() {
  const [active, setActive] = useState(null); // { id, phase, result, error }
  const [seals, setSeals] = useState({});

  const read = async (msg) => {
    if (active?.id === msg.id && active.phase !== "error") return;
    setActive({ id: msg.id, phase: "reading" });
    try {
      const res = await base44.functions.invoke("deceptionAnalyze", { text: msg.text, lang: "en" });
      const d = res?.data || res;
      if (d?.error) {
        const line = d.code === "guest_limit"
          ? "Your free reads are used. Open the app to keep going."
          : d.code === "subscription_required"
            ? "A membership is needed to read further."
            : d.error;
        setActive({ id: msg.id, phase: "error", error: line });
        return;
      }
      setActive({ id: msg.id, phase: "verdict", result: d });
      setSeals((s) => ({ ...s, [msg.id]: d.deceit_score }));
    } catch (e) {
      setActive({ id: msg.id, phase: "error", error: "The engine could not be reached." });
    }
  };

  return (
    <div className="min-h-screen bg-background px-5 py-10 text-foreground">
      <div className="mx-auto grid max-w-5xl gap-10 md:grid-cols-[minmax(0,1fr)_380px] md:items-start">
        <div className="md:pt-10">
          <BrandMark />
          <h1 className="mt-4 font-heading text-3xl font-semibold leading-tight sm:text-4xl">
            The verdict <span className="text-gold">inside the chat</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Tap a message. No app opens, nothing is copied — the reading happens on the
            message itself, and a gold seal stays on it afterwards.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted-foreground">
            Every number here comes from your own engine, called live. Measured: <span className="text-foreground">554 ms warm</span>,
            {" "}<span className="text-foreground">1.37 s cold</span>.
          </p>
          <p className="mt-6 text-xs uppercase tracking-[0.2em] text-gold/60">
            Tap a bubble on the right
          </p>
        </div>

        {/* The phone */}
        <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-[2.2rem] border border-border bg-card shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]">
          <div className="flex items-center gap-3 border-b border-border px-4 py-3">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-gold-light via-gold to-gold-deep text-sm font-bold text-black">
              S
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">Sofia</p>
              <p className="text-[11px] text-muted-foreground">online</p>
            </div>
          </div>

          <div className="space-y-2.5 px-3 py-4">
            {MESSAGES.map((msg) => {
              const mine = msg.from === "me";
              const isActive = active?.id === msg.id;
              return (
                <div key={msg.id} className={mine ? "flex justify-end" : "flex justify-start"}>
                  <div className="max-w-[85%]">
                    <button
                      type="button"
                      onClick={() => read(msg)}
                      className={[
                        "relative block w-full rounded-2xl px-3.5 py-2.5 text-left text-[13px] leading-snug transition-all duration-200",
                        mine
                          ? "rounded-br-md bg-secondary text-secondary-foreground"
                          : "rounded-bl-md bg-secondary text-secondary-foreground",
                        isActive
                          ? "ring-1 ring-gold/70 shadow-[0_0_0_1px_rgba(249,231,174,0.28),0_0_30px_-4px_rgba(220,178,100,0.45)]"
                          : "hover:ring-1 hover:ring-gold/25",
                      ].join(" ")}
                    >
                      {msg.text}
                      <GoldSeal score={seals[msg.id]} />
                    </button>

                    {isActive && (
                      <VerdictPlate
                        quote={msg.text}
                        phase={active.phase}
                        result={active.result}
                        error={active.error}
                        onClose={() => setActive(null)}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center gap-2 border-t border-border px-4 py-3 text-[11px] text-muted-foreground">
            {active?.phase === "reading" ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" />
                Reading the words…
              </>
            ) : (
              <>One message, or the whole thread. Nothing else.</>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}