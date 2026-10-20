import React, { useEffect, useRef } from "react";
import localize from "@/lib/i18n/localize";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/lib/i18n/LanguageContext";

const SERIF = "Georgia, 'Goudy Old Style', 'Times New Roman', serif";

export default function MilestoneRewardPopup({ reward, onClose }) {
  const { t } = useTranslation();
  const firedRef = useRef(false);

  useEffect(() => {
    if (!reward) return;
    if (reward.type === "fireworks" && !firedRef.current) {
      firedRef.current = true;
      const end = Date.now() + 2600;
      const colors = ["#D4A86A", "#A0522D", "#E8DCC8", "#B8A78A"];
      let raf = 0;
      const frame = () => {
        confetti({ particleCount: 5, angle: 60, spread: 75, origin: { x: 0, y: 0.7 }, colors });
        confetti({ particleCount: 5, angle: 120, spread: 75, origin: { x: 1, y: 0.7 }, colors });
        if (Date.now() < end) raf = requestAnimationFrame(frame);
      };
      frame();
      // Without this the burst kept painting for its full 2.6s after the popup
      // was gone (e.g. dismissed straight away), leaving a full-screen confetti
      // canvas animating over the app at z-index 100.
      return () => cancelAnimationFrame(raf);
    }
  }, [reward]);

  if (!reward) return null;

  const pulse = reward.type === "heart";
  const hop = reward.type === "bunny";

  return localize(
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-5"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 120, damping: 14 }}
        className="relative max-w-sm w-full rounded-3xl border border-[#E8DCC8] bg-[#FAF4EA] p-8 text-center shadow-2xl"
        style={{ boxShadow: "0 20px 60px rgba(74,55,40,0.35)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <motion.div
          className="text-6xl mb-4 select-none"
          animate={pulse ? { scale: [1, 1.15, 1] } : hop ? { y: [0, -8, 0] } : { scale: 1 }}
          transition={pulse ? { repeat: Infinity, duration: 1.1 } : hop ? { repeat: Infinity, duration: 0.9 } : {}}
        >
          {reward.emoji}
        </motion.div>
        <h3 className="text-xl font-semibold mb-2" style={{ fontFamily: SERIF, color: "#4A3728" }}>
          {reward.title}
        </h3>
        <p className="text-sm leading-relaxed mb-6 italic" style={{ fontFamily: SERIF, color: "#6B5A4A" }}>
          {reward.message}
        </p>
        <Button
          onClick={onClose}
          className="rounded-full bg-[#4A3728] hover:bg-[#3a2a1f] text-[#FAF4EA]"
        >
          {t("milestone.continue")}
        </Button>
      </motion.div>
    </div>
  );
}