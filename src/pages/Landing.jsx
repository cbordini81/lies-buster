import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LOGO_URL } from "@/components/BrandMark";
import OpenDoorsBanner from "@/components/OpenDoorsBanner";
import LegalLinks from "@/components/LegalLinks";
import { playClickSound } from "@/lib/clickSound";
import { applyHead } from "@/lib/blogHead";

// The installed store build opens on the tool itself. This asks the shell
// directly (its own bridge) rather than reusing the user-agent guess the
// payment code uses: that one also answers "native" inside a phone's in-app
// browser, and here it would mean the introduction flashed for a frame and
// jumped straight to the analyser.
function inStoreBuild() {
  if (typeof window === "undefined") return false;
  return !!(
    window.base44App?.platform ||
    window.LiesBusterStore ||
    window.Capacitor ||
    window.cordova ||
    window.ReactNativeWebView
  );
}

// The front door, written for someone who has never heard of the app and for a
// store reviewer opening it cold: one line saying what it does, one button, and
// three short steps. Nothing on this page needs explaining before the button,
// and nothing stands between the visitor and it.
const COPY = {
  en: {
    headline: "Paste a message. See what its words are really doing.",
    button: "Check a message",
    howTitle: "How it works",
    steps: [
      "Paste the message — theirs, not yours.",
      "All 25 markers are checked against the words.",
      "You get a truth score, a deceit score, the exact wording behind each marker, and a plain-word opinion on how to answer.",
    ],
    free: "Three readings free. No account, no card.",
  },
  it: {
    headline: "Incolla un messaggio. Scopri cosa stanno davvero facendo le sue parole.",
    button: "Controlla un messaggio",
    howTitle: "Come funziona",
    steps: [
      "Incolla il messaggio — le sue parole, non le tue.",
      "Tutti i 25 indicatori vengono confrontati con il testo.",
      "Ottieni un punteggio di verità, uno di inganno, le parole esatte dietro ogni indicatore e un parere in parole semplici su come rispondere.",
    ],
    free: "Tre letture gratuite. Nessun account, nessuna carta.",
  },
  es: {
    headline: "Pega un mensaje. Descubre qué están haciendo de verdad sus palabras.",
    button: "Revisar un mensaje",
    howTitle: "Cómo funciona",
    steps: [
      "Pega el mensaje: sus palabras, no las tuyas.",
      "Se comparan los 25 indicadores con el texto.",
      "Recibes una puntuación de verdad, una de engaño, las palabras exactas detrás de cada indicador y una opinión en palabras sencillas sobre cómo responder.",
    ],
    free: "Tres lecturas gratis. Sin cuenta y sin tarjeta.",
  },
};

const HEAD = {
  en: {
    title: "Lies Buster — what a message is really doing",
    description:
      "Paste a text, an email or a chat — only their words, not yours. Lies Buster gives you a professional linguistic and behavioural analysis, plus an expert opinion on what it was really doing.",
  },
  it: {
    title: "Lies Buster — cosa sta davvero facendo un messaggio",
    description:
      "Incolla un messaggio, un'email o una chat — solo le parole dell'altra persona, non le tue. Lies Buster ti offre un'analisi linguistica e comportamentale professionale, più un parere esperto su cosa stava davvero facendo.",
  },
  es: {
    title: "Lies Buster — qué está haciendo de verdad un mensaje",
    description:
      "Pega un mensaje, un correo o un chat — solo las palabras de la otra persona, no las tuyas. Lies Buster te ofrece un análisis lingüístico y conductual profesional, además de una opinión experta sobre qué estaba haciendo de verdad.",
  },
};

export default function Landing() {
  const navigate = useNavigate();
  const { lang } = useLanguage();
  // The front door speaks Italian to an Italian visitor and English to everyone
  // else, whatever their browser asks for. The app behind the button still
  // opens in the visitor's own language: this decides only the introduction.
  const copyLang = lang === "it" ? "it" : "en";
  const copy = COPY[copyLang] || COPY.en;

  // Each language carries its own title and description.
  useEffect(() => {
    const head = HEAD[copyLang] || HEAD.en;
    return applyHead({ title: head.title, description: head.description, type: "website" });
  }, [copyLang]);

  // A checkout return, or a link that names a tab, belongs in the app. So does
  // the installed app itself: someone who already downloaded it opens on the
  // tool, not on the introduction.
  useEffect(() => {
    const search = window.location.search;
    const params = new URLSearchParams(search);
    const returning = params.get("success") === "true" || params.get("tab");
    if (returning || inStoreBuild()) {
      navigate(`/analyze${search}`, { replace: true });
    }
  }, [navigate]);

  const enter = () => {
    playClickSound();
    navigate("/analyze");
  };

  // svh, not vh: on a phone 100vh is the height the page would have with the
  // address bar hidden, so the box was taller than the screen and the whole
  // page shifted every time the bar came and went.
  return (
    <div className="min-h-[100svh] bg-neutral-950 text-neutral-100 flex flex-col items-center px-5 pt-safe pb-[calc(2.5rem_+_env(safe-area-inset-bottom))]">
      {/* Centred only where there is room for it. On a phone the card is taller
          than the screen, and centring pushed its top off the page where no
          amount of scrolling could reach it — the page looked broken. */}
      <div className="w-full max-w-2xl flex flex-1 flex-col items-center justify-start sm:justify-center py-8 sm:py-16 text-center">
        {/* The mark, given the room it never gets in the app bar. The glow is a
            painted gradient rather than a blurred box: a filter that size is a
            second layer the phone has to composite on every frame. */}
        <div className="relative">
          <div
            className="pointer-events-none absolute left-1/2 top-1/2 h-56 w-56 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(251,191,36,0.08) 45%, transparent 70%)",
            }}
          />
          <Image
            src={LOGO_URL}
            alt="Lies Buster"
            className="relative h-32 w-32 sm:h-44 sm:w-44"
            fittingType="fit"
          />
        </div>

        <h1 className="mt-6 bg-gradient-to-b from-gold-light via-gold to-gold-deep bg-clip-text text-4xl font-semibold tracking-tight text-transparent sm:text-6xl">
          Lies Buster™
        </h1>
        <p className="mt-4 max-w-md text-base leading-relaxed text-neutral-300 sm:text-lg">
          {copy.headline}
        </p>

        {/* One way in, and it sits directly under the sentence that says what
            the app does — never under a block of text, where it began a full
            screen down and a visitor who never scrolled never saw a door. */}
        <button
          onClick={enter}
          className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-b from-gold-light via-gold to-gold-deep px-8 py-5 text-lg font-bold text-neutral-950 shadow-2xl shadow-black/50 transition hover:brightness-110 active:scale-[0.98] sm:mt-10 sm:w-auto sm:min-w-[22rem] sm:text-xl"
        >
          {copy.button}
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>

        {/* Three steps, in the order the visitor takes them. This replaces the
            essay that used to sit here: the same facts, without the paragraphs
            a reviewer or a first-time visitor has to read through. */}
        <section className="mt-9 w-full rounded-3xl border border-amber-500/20 bg-neutral-900/80 p-6 text-left shadow-2xl shadow-black/40 sm:mt-11 sm:p-8">
          <h2 className="text-lg font-semibold tracking-tight text-amber-300 sm:text-xl">
            {copy.howTitle}
          </h2>
          <ol className="mt-4 space-y-4">
            {copy.steps.map((step, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-amber-500/40 text-xs font-bold text-amber-300">
                  {i + 1}
                </span>
                <span className="text-[15px] leading-relaxed text-neutral-300">{step}</span>
              </li>
            ))}
          </ol>
          <p className="mt-5 border-t border-neutral-800 pt-4 text-sm font-medium text-neutral-200">
            {copy.free}
          </p>
        </section>

        {/* The open doors keep their place on the page, below the door itself
            rather than in front of it. */}
        <div className="mt-6 w-full text-left">
          <OpenDoorsBanner onStart={enter} />
        </div>

        {/* The stores require the privacy policy and terms to be reachable from
            inside the app, so they sit on the front door itself. */}
        <LegalLinks className="mt-9" />
      </div>
    </div>
  );
}