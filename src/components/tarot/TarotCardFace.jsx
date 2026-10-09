import React from "react";
import { Image } from "@/components/ui/image";

export default function TarotCardFace({ card }) {
  return (
    <div className={`relative my-2 mx-auto w-24 h-36 rounded-lg overflow-hidden border border-border bg-card shadow-inner ${card.orientation === "reversed" ? "rotate-180" : ""}`}>
      {card.artwork && (
        <Image
          src={card.artwork}
          alt={`${card.name}, ${card.orientation}`}
          className="w-full h-full object-contain"
          fittingType="fit"
        />
      )}
      {!card.artwork && (
        <div className="absolute bottom-0 inset-x-0 bg-primary/80 text-primary-foreground p-1.5 text-center text-[11px] font-semibold leading-tight">
          {card.name}
        </div>
      )}
    </div>
  );
}