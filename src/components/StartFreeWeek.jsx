import React from "react";
import localize from "@/lib/i18n/localize";
import { CreditCard, CalendarClock, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Shown to a signed-in member who has not started their free week yet. The week
// now begins at checkout, where the card is saved and nothing is charged: Stripe
// takes the first payment by itself when the seven days end. The exact day is
// named, because "free week" alone leaves people expecting a charge today.
const LOCALES = { en: "en-GB", it: "it-IT", es: "es-ES" };

const COPY = {
  en: {
    heading: "Your free week starts with a card",
    body: "We save your card today and take nothing. Your first payment is collected automatically on {date}, when the seven days are up. Cancel before then and you are never charged.",
    cardNote: "Card required · 7 days free · cancel any time",
    button: "Add a card and start free",
    support: "Something wrong? Contact us",
  },
  it: {
    heading: "La tua settimana gratis inizia con una carta",
    body: "Salviamo la carta oggi e non prendiamo nulla. Il primo pagamento viene prelevato automaticamente il {date}, quando i sette giorni sono finiti. Disdici prima e non paghi nulla.",
    cardNote: "Carta richiesta · 7 giorni gratis · disdici quando vuoi",
    button: "Aggiungi una carta e inizia gratis",
    support: "Qualcosa non va? Contattaci",
  },
  es: {
    heading: "Tu semana gratis empieza con una tarjeta",
    body: "Guardamos tu tarjeta hoy y no cobramos nada. El primer pago se toma automáticamente el {date}, cuando terminen los siete días. Cancela antes y no pagas nada.",
    cardNote: "Tarjeta obligatoria · 7 días gratis · cancela cuando quieras",
    button: "Añadir una tarjeta y empezar gratis",
    support: "¿Algo va mal? Escríbenos",
  },
};

export default function StartFreeWeek({ firstChargeDate, onStart, onSupport }) {
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;

  const date = firstChargeDate
    ? new Date(firstChargeDate).toLocaleDateString(LOCALES[lang] || LOCALES.en, {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  return localize(
    <div className="rounded-2xl p-8 bg-neutral-900 border border-neutral-800 shadow-xl shadow-black/20 text-center">
      <div className="w-12 h-12 rounded-full bg-neutral-800 flex items-center justify-center mx-auto mb-4">
        <CreditCard className="w-6 h-6 text-amber-400" />
      </div>
      <h2 className="text-2xl font-semibold tracking-tight text-white">{copy.heading}</h2>
      <p className="mt-2 text-neutral-400 text-[15px] leading-relaxed max-w-md mx-auto">
        {date ? copy.body.replace("{date}", date) : copy.body.replace(" on {date}", "").replace(" il {date}", "").replace(" el {date}", "")}
      </p>

      <p className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1.5 text-xs font-medium text-emerald-300">
        <ShieldCheck className="w-3.5 h-3.5" /> {copy.cardNote}
      </p>

      <Button
        onClick={onStart}
        className="mt-6 h-11 bg-red-600 hover:bg-red-500 text-white rounded-full px-6 shadow-lg shadow-red-900/30 active:scale-95"
      >
        {copy.button}
      </Button>

      {onSupport && (
        <button
          onClick={onSupport}
          className="block mx-auto mt-4 text-xs text-neutral-500 hover:text-amber-300 underline underline-offset-2"
        >
          {copy.support}
        </button>
      )}

      <p className="mt-5 flex items-center justify-center gap-1.5 text-[11px] text-neutral-500">
        <CalendarClock className="w-3.5 h-3.5" /> {copy.cardNote}
      </p>
    </div>
  );
}