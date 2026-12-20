import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { base44 } from "@/api/base44Client";
import { takeSharedText } from "@/lib/shareHandoff";
import { buildShareImage, canSendToShareSheet, shareImageCard } from "@/lib/buildShareImage";
import ReceiptCard from "@/components/share/ReceiptCard";
import MoveReading from "@/components/share/MoveReading";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { Button } from "@/components/ui/button";
import { ArrowRight, Loader2, Share2 } from "lucide-react";

// What a share does, which nothing else does.
//
// Every other analyser makes you paste the message and press a button. Here the
// share IS the request: the message arrives, and the reading has already started
// before the person has lifted their thumb. It comes back as a stamp — the score
// struck on the message — and then as a receipt they can send straight back into
// the chat the message came from.
//
// It spends one reading, exactly as pressing Analyze would. Nothing is shared
// anywhere by itself: the receipt leaves only when the person taps Send.

export default function ShareReceipt() {
  const navigate = useNavigate();
  // The reading is asked for in the language the app is in, so an Italian or
  // Spanish member gets their markers named in their own words. Read once, at
  // mount: the reading is spent once, so a later change of language must never
  // ask again.
  const { lang } = useLanguage();
  // The reading is spent once, so it is asked for in the language the app was in
  // when the receipt opened, and a later change of language never asks again.
  const readingLang = useRef(lang).current;
  const [text, setText] = useState("");
  const [phase, setPhase] = useState("idle");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [sharing, setSharing] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const cardRef = useRef(null);

  useEffect(() => {
    const staged = takeSharedText();
    if (!staged || !staged.trim()) {
      setPhase("empty");
      return;
    }
    setText(staged);
    setPhase("reading");
    base44.functions
      .invoke("deceptionAnalyze", { text: staged, lang: readingLang })
      .then((res) => {
        const d = res?.data || res;
        if (d?.error) {
          setError(
            d.code === "guest_limit"
              ? "Your free readings are used. Open the app to keep going."
              : d.code === "subscription_required"
                ? "A membership is needed to read further."
                : d.error
          );
          setPhase("error");
          return;
        }
        setResult(d);
        setPhase("done");
      })
      .catch(() => {
        setError("The reading could not be reached. Check the connection.");
        setPhase("error");
      });
  }, []);

  const sendReceipt = async () => {
    if (sharing) return;
    setSharing(true);
    setShareNote("");
    try {
      const file = await buildShareImage(cardRef.current, "lies-buster-receipt.png");
      if (canSendToShareSheet(file)) {
        await shareImageCard(file);
      } else {
        const url = URL.createObjectURL(file);
        const a = document.createElement("a");
        a.href = url;
        a.download = "lies-buster-receipt.png";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        setShareNote("Saved to your phone. Send it in the chat from your photos.");
      }
    } catch (e) {
      setShareNote("The receipt could not be prepared. Try again.");
    } finally {
      setSharing(false);
    }
  };

  const openFull = () => {
    try {
      window.__lbSharedText?.(text);
    } catch (e) {
      // The analyser opens either way; the box can be filled by hand.
    }
    navigate("/analyze");
  };

  const score = typeof result?.deceit_score === "number" ? Math.round(result.deceit_score) : 0;
  const markers = (result?.parameters || []).filter((p) => p.triggered && p.name).slice(0, 3);

  return (
    <div className="min-h-screen bg-background px-5 py-10 text-foreground">
      <div className="mx-auto w-full max-w-md">
        <p className="text-[11px] uppercase tracking-[0.24em] text-gold/70">Shared with Lies Buster</p>

        {phase === "empty" && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-6">
            <h1 className="font-heading text-xl font-semibold">Share a message to get the receipt</h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              In any chat, press and hold the message, choose Share, then Lies Buster. The reading
              starts on its own, and the receipt comes back here.
            </p>
            <Button className="mt-5 w-full" onClick={() => navigate("/analyze")}>
              Open the analyser <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        )}

        {phase !== "empty" && (
          <>
            <div className="relative mt-5 rounded-2xl border border-border bg-secondary px-4 py-3 text-[14px] leading-snug">
              {text}
            </div>

            <div className="mt-6 flex flex-col items-center">
              <div className="relative grid h-40 w-40 place-items-center">
                {phase === "done" && (
                  <motion.span
                    className="absolute inset-0 rounded-full border border-gold/50"
                    initial={{ scale: 0.7, opacity: 0.9 }}
                    animate={{ scale: 1.45, opacity: 0 }}
                    transition={{ duration: 0.9, ease: "easeOut" }}
                  />
                )}
                <motion.div
                  className="grid h-36 w-36 place-items-center rounded-full border border-gold-deep/70 bg-gradient-to-br from-gold-light via-gold to-gold-deep shadow-[0_18px_50px_-12px_rgba(220,178,100,0.65)]"
                  initial={{ scale: 1.7, opacity: 0, rotate: -16 }}
                  animate={{ scale: 1, opacity: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 240, damping: 17 }}
                >
                  {phase === "reading" ? (
                    <Loader2 className="h-8 w-8 animate-spin text-black/70" />
                  ) : (
                    <div className="text-center">
                      <span className="block text-4xl font-extrabold leading-none text-black">{score}</span>
                      <span className="mt-1 block text-[10px] font-semibold tracking-[0.2em] text-black/60">
                        OF 100
                      </span>
                    </div>
                  )}
                </motion.div>
              </div>

              {phase === "reading" && (
                <p className="mt-5 text-sm text-muted-foreground">Reading the words…</p>
              )}
              {phase === "error" && (
                <p className="mt-5 text-center text-sm text-destructive">{error}</p>
              )}
              {phase === "done" && (
                <>
                  <p className="mt-5 text-center text-sm text-muted-foreground">
                    {result?.triggeredCount ?? 0}
                    {(result?.total ?? result?.parameters?.length) ? ` of ${result?.total ?? result?.parameters?.length}` : ""} markers
                  </p>
                  <div className="mt-4 w-full space-y-1.5">
                    {markers.map((m) => (
                      <p key={m.number} className="truncate text-center text-[12px] text-muted-foreground">
                        <span className="text-gold/80">#{m.number}</span> {m.name}
                      </p>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* What the message is doing, named in plain words, and the one
                question it cannot answer. Deterministic: it comes back with the
                reading, so nothing here waits for anything. */}
            {phase === "done" && (
              <div className="mt-6">
                <MoveReading result={result} />
              </div>
            )}

            {phase === "done" && (
              <div className="mt-7 space-y-2.5">
                <Button className="w-full" onClick={sendReceipt} disabled={sharing}>
                  {sharing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Share2 className="mr-2 h-4 w-4" />}
                  Send the receipt back
                </Button>
                <Button variant="ghost" className="w-full" onClick={openFull}>
                  Open the full reading <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                {shareNote && <p className="pt-1 text-center text-[12px] text-muted-foreground">{shareNote}</p>}
              </div>
            )}
          </>
        )}
      </div>

      {/* The picture itself, kept off the screen until it is photographed. */}
      <div style={{ position: "fixed", left: -20000, top: 0, pointerEvents: "none" }} aria-hidden="true">
        {phase === "done" && <ReceiptCard ref={cardRef} text={text} result={result} />}
      </div>
    </div>
  );
}