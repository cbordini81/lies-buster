import React from "react";
import { Image } from "@/components/ui/image";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Shown to a visitor who has spent their three free analyses, in total. It is
// the moment the app first asks for anything, so it asks sweetly: the little
// aquamarine bunny from the app's gifts does the talking, and the two ways on —
// signing in, or the plans — sit under it.
const BUNNY_SRC =
  "https://media.base44.com/images/public/6aafd5c24c489833c29eef62/4aab35af4_generated_image.png";

const COPY = {
  en: {
    heading: "That's my three free looks",
    body: "I counted three free looks for you, and you've used all three. I'm not cross — I'm just small and I've run out.",
    again: "Create a free account, or open the gate for good:",
    signIn: "Create an account",
    plans: "See the plans",
  },
  it: {
    heading: "Sono tre, e sono finite",
    body: "Ti ho contato tre sguardi gratuiti, e li hai usati tutti. Non sono arrabbiato — sono solo piccolo e ho finito.",
    again: "Crea un account gratuito, oppure apri il cancello per sempre:",
    signIn: "Crea un account",
    plans: "Vedi i piani",
  },
  es: {
    heading: "Son tres, y ya están",
    body: "Te conté tres miradas gratis y las usaste todas. No estoy enfadado, solo soy pequeño y me quedé sin ninguna.",
    again: "Crea una cuenta gratis, o abre la puerta del todo:",
    signIn: "Crear una cuenta",
    plans: "Ver los planes",
  },
};

export default function GuestLimitNote({ onSignIn, onSeePlans }) {
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;

  return (
    <div className="mt-4 relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-b from-amber-500/10 via-neutral-900 to-neutral-900 p-5 text-center shadow-lg shadow-black/30">
      {/* A soft warm glow behind the bunny, so the card reads as a friendly tap
          on the shoulder rather than a wall. */}
      <div className="pointer-events-none absolute -top-16 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full bg-amber-400/20 blur-3xl" />

      <div className="relative">
        <Image
          src={BUNNY_SRC}
          alt="The Lies Buster bunny"
          className="mx-auto h-28 w-28 object-contain drop-shadow-md"
          fittingType="fit"
        />

        <h2 className="mt-1 text-base font-semibold text-amber-200">{copy.heading}</h2>
        <p className="mx-auto mt-1.5 max-w-[19rem] text-[13px] leading-relaxed text-neutral-300">
          {copy.body}
        </p>
        <p className="mt-3 text-xs text-neutral-400">{copy.again}</p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <Button
            onClick={onSignIn}
            className="h-auto min-h-[44px] whitespace-normal rounded-full bg-amber-400 px-5 py-2.5 font-semibold text-black hover:bg-amber-300"
          >
            {copy.signIn}
          </Button>
          <Button
            variant="outline"
            onClick={onSeePlans}
            className="h-auto min-h-[44px] whitespace-normal rounded-full border-neutral-700 px-5 py-2.5 text-neutral-300 hover:text-white"
          >
            {copy.plans}
          </Button>
        </div>
      </div>
    </div>
  );
}