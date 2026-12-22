import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import { Check, ShieldCheck, Sparkles, History, Orbit } from "lucide-react";
import { getAccessStatus, hasAccess } from "@/lib/accessCheck";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LOGO_URL } from "@/components/BrandMark";

// Where a buyer lands the moment their payment goes through. Stripe and PayPal
// both return to this page, so it has to do three things: say thank you and
// mean it, confirm that access is actually open (the webhook that grants it can
// land a second or two after the redirect), and hand the member the two things
// they came for — the analyser and the chart they were given.
const COPY = {
  en: {
    eyebrow: "Payment received",
    heading: "Thank you. You are in.",
    lead: "That is the whole of it. Nothing else is asked of you tonight.",
    opening: "Opening your access…",
    open: "Your access is open. Start whenever you are ready.",
    planWeek: "Your week pass is running. One payment, seven days, nothing to cancel.",
    planMonth: "Your monthly membership is open, with the free seven days at the start of it.",
    planYear: "Your yearly membership is open, with the free seven days at the start of it.",
    planAny: "Your membership is open.",
    haveHeading: "What is yours now",
    items: [
      ["Every message you bring", "Paste what was written to you and the full analysis opens: every marker, the score, and the plain-English why."],
      ["Your own history", "Every analysis you run is kept, so the pattern shows itself instead of hiding."],
      ["Astro, from today", "The welcome gift: your chart is open now, without waiting for the twenty analyses."],
      ["And as you go", "Twin Flames, Full Moon and Soul open as your analyses add up."],
    ],
    primary: "Read a message now",
    secondary: "Open my chart",
    footer: "Every parameter set by a working professional.",
  },
  it: {
    eyebrow: "Pagamento ricevuto",
    heading: "Grazie. Sei dentro.",
    lead: "Tutto qui. Stasera non ti viene chiesto altro.",
    opening: "Stiamo aprendo il tuo accesso…",
    open: "Il tuo accesso è aperto. Inizia quando vuoi.",
    planWeek: "Il tuo pass settimanale è attivo. Un pagamento, sette giorni, niente da disdire.",
    planMonth: "Il tuo abbonamento mensile è aperto, con i sette giorni gratuiti all'inizio.",
    planYear: "Il tuo abbonamento annuale è aperto, con i sette giorni gratuiti all'inizio.",
    planAny: "Il tuo abbonamento è aperto.",
    haveHeading: "Cosa è tuo adesso",
    items: [
      ["Ogni messaggio che porti", "Incolla quello che ti è stato scritto e si apre l'analisi completa: ogni indicatore, il punteggio e il perché in parole semplici."],
      ["La tua cronologia", "Ogni analisi che fai resta, così lo schema si mostra invece di nascondersi."],
      ["Astro, da oggi", "Il regalo di benvenuto: il tuo tema è aperto subito, senza aspettare le venti analisi."],
      ["E man mano", "Twin Flames, Full Moon e Soul si aprono con le tue analisi."],
    ],
    primary: "Leggi un messaggio ora",
    secondary: "Apri il mio tema",
    footer: "Ogni parametro è stato definito da una professionista.",
  },
  es: {
    eyebrow: "Pago recibido",
    heading: "Gracias. Estás dentro.",
    lead: "Eso es todo. Esta noche no se te pide nada más.",
    opening: "Estamos abriendo tu acceso…",
    open: "Tu acceso está abierto. Empieza cuando quieras.",
    planWeek: "Tu pase semanal está activo. Un pago, siete días, nada que cancelar.",
    planMonth: "Tu suscripción mensual está abierta, con los siete días gratis al principio.",
    planYear: "Tu suscripción anual está abierta, con los siete días gratis al principio.",
    planAny: "Tu suscripción está abierta.",
    haveHeading: "Lo que ya es tuyo",
    items: [
      ["Cada mensaje que traes", "Pega lo que te escribieron y se abre el análisis completo: cada indicador, la puntuación y el porqué en palabras claras."],
      ["Tu propio historial", "Cada análisis que haces se guarda, así el patrón se muestra en vez de esconderse."],
      ["Astro, desde hoy", "El regalo de bienvenida: tu carta está abierta ya, sin esperar los veinte análisis."],
      ["Y con el tiempo", "Twin Flames, Full Moon y Soul se abren a medida que sumas análisis."],
    ],
    primary: "Leer un mensaje ahora",
    secondary: "Abrir mi carta",
    footer: "Cada parámetro definido por una profesional.",
  },
};

const ICONS = [ShieldCheck, History, Orbit, Sparkles];

export default function ThankYou() {
  const { lang } = useLanguage();
  const copy = COPY[lang] || COPY.en;
  const location = useLocation();
  const [access, setAccess] = useState(null);

  const plan = String(new URLSearchParams(location.search).get("plan") || "").toLowerCase();
  const planLine = /week|pass/.test(plan)
    ? copy.planWeek
    : /year|annual/.test(plan)
      ? copy.planYear
      : /month/.test(plan)
        ? copy.planMonth
        : copy.planAny;

  useEffect(() => {
    // The purchase conversion is counted here, on the page the buyer actually
    // lands on — and only once per browser, so a reload is not a second sale.
    try {
      if (!window.sessionStorage.getItem("lb_purchase_counted")) {
        window.sessionStorage.setItem("lb_purchase_counted", "1");
        if (typeof window.gtag === "function") {
          window.gtag("event", "conversion", { send_to: "AW-18594958662/yFRZCJaBkr8dEMaa4qJF" });
        }
      }
    } catch (_e) { /* tracking must never block the page */ }
  }, []);

  useEffect(() => {
    // The grant comes from the provider's webhook, which can arrive a moment
    // after the browser does. Read until it lands, then stop.
    let tries = 0;
    let timer = null;
    let cancelled = false;
    const read = async () => {
      const status = await getAccessStatus({ force: true });
      if (cancelled) return;
      setAccess(status);
      tries += 1;
      if (!hasAccess(status) && tries < 6) timer = setTimeout(read, 3000);
    };
    read();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const open = hasAccess(access);

  return (
    <div className="min-h-screen bg-neutral-950">
      <div className="mx-auto max-w-2xl px-4 py-12 sm:py-20">
        <div className="mb-8 flex items-center gap-2.5">
          <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl ring-1 ring-amber-500/20">
            <Image src={LOGO_URL} alt="Lies Buster logo" className="h-full w-full" fittingType="fill" />
          </div>
          <div className="text-lg font-semibold leading-none tracking-tight text-red-500">Lies Buster™</div>
        </div>

        <p className="text-[12px] font-semibold uppercase tracking-[0.16em] text-gold">{copy.eyebrow}</p>
        <h1 className="mt-3 text-4xl font-semibold leading-[1.08] tracking-tight text-amber-300 sm:text-5xl">
          {copy.heading}
        </h1>
        <p className="mt-4 max-w-[54ch] text-[17px] leading-relaxed text-neutral-400">{copy.lead}</p>

        <Card className="mt-8 rounded-2xl border-neutral-800 bg-neutral-900 p-6 ring-1 ring-white/5">
          <div className="flex items-start gap-2.5 text-sm">
            <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${open ? "bg-emerald-400" : "bg-amber-400 animate-pulse"}`} />
            <div>
              <p className="font-medium text-neutral-100">{open ? copy.open : copy.opening}</p>
              <p className="mt-1 text-neutral-400">{planLine}</p>
            </div>
          </div>

          <div className="mt-6 border-t border-neutral-800 pt-5">
            <h2 className="text-[12px] font-semibold uppercase tracking-[0.14em] text-neutral-400">{copy.haveHeading}</h2>
            <ul className="mt-4 space-y-4">
              {copy.items.map(([title, body], i) => {
                const Icon = ICONS[i];
                return (
                  <li key={title} className="flex gap-3">
                    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                    <div>
                      <p className="text-[15px] font-medium text-neutral-100">{title}</p>
                      <p className="mt-0.5 text-sm leading-relaxed text-neutral-400">{body}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-7 flex flex-col gap-2.5 sm:flex-row">
            <Button asChild className="h-12 flex-1 rounded-xl bg-red-600 px-6 text-white shadow-lg shadow-red-900/30 hover:bg-red-500">
              <Link to="/analyze">
                <ShieldCheck className="mr-2 h-4 w-4" /> {copy.primary}
              </Link>
            </Button>
            <Button asChild variant="outline" className="h-12 flex-1 rounded-xl border-gold/40 text-gold-light hover:border-gold/70 hover:bg-neutral-800">
              <Link to="/astro">
                <Orbit className="mr-2 h-4 w-4" /> {copy.secondary}
              </Link>
            </Button>
          </div>

          {open && (
            <p className="mt-4 flex items-center gap-1.5 text-xs text-emerald-400">
              <Check className="h-3.5 w-3.5" /> {copy.eyebrow}
            </p>
          )}
        </Card>

        <p className="mt-8 text-center text-xs text-neutral-500">{copy.footer}</p>
      </div>
    </div>
  );
}