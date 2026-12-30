import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, Sparkles, LogIn } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LOGO_URL } from "@/components/BrandMark";
import OpenDoorsBanner from "@/components/OpenDoorsBanner";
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

// The front door. Three things only: the mark, why this is different, and one
// way in. The analyser lives behind that button, so nothing here competes with
// the tool or buries it under a page of sections.
const ACCESS = {
  en: "Access the app",
  it: "Entra nell'app",
  es: "Entrar en la app",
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
  const { lang, t } = useLanguage();

  // Each language carries its own title and description.
  useEffect(() => {
    const head = HEAD[lang] || HEAD.en;
    return applyHead({ title: head.title, description: head.description, type: "website" });
  }, [lang]);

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
        <p className="mt-3 max-w-md text-sm leading-relaxed text-neutral-400 sm:text-base">
          {t("app.tagline")}
        </p>

        {/* The open doors, said before anything else on the page: while the
            window runs, the reason to walk in right now is on the front door. */}
        <div className="mt-6 w-full text-left">
          <OpenDoorsBanner onStart={enter} />
        </div>

        {/* One way in, and it sits above the card, not under it. Measured on the
            phones the ads actually arrive on: with the button below the three
            paragraphs it began a full screen down, so a visitor who never
            scrolled never saw a door at all — which is exactly what the visitor
            records showed, one screen on the introduction and then gone. */}
        <button
          onClick={enter}
          className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-b from-gold-light via-gold to-gold-deep px-8 py-5 text-lg font-bold text-neutral-950 shadow-2xl shadow-black/50 transition hover:brightness-110 active:scale-[0.98] sm:mt-10 sm:w-auto sm:min-w-[22rem] sm:text-xl"
        >
          {ACCESS[lang] || ACCESS.en}
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>

        {/* The section that used to sit on top of the analyser, given a page of
            its own where it can be read without pushing the tool down. It now
            reads as what the button opens, rather than as the thing standing in
            front of it. */}
        <section className="mt-9 w-full rounded-3xl border border-amber-500/20 bg-neutral-900/80 p-6 text-left shadow-2xl shadow-black/40 sm:mt-11 sm:p-8">
          <h2 className="text-xl font-semibold tracking-tight text-amber-300 sm:text-2xl">
            {t("intro.title")}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-300 sm:text-base">
            {t("intro.summary")}
          </p>
          <div className="mt-5 space-y-4 text-[14px] leading-relaxed text-neutral-300 sm:text-[15px]">
            <p className="flex items-start gap-3">
              <Eye className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
              <span>{t("intro.whatItDoes")}</span>
            </p>
            <p className="flex items-start gap-3">
              <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>{t("intro.expert")}</span>
            </p>
            <p className="flex items-start gap-3">
              <LogIn className="mt-0.5 h-4 w-4 shrink-0 text-neutral-400" />
              <span className="whitespace-pre-line">{t("intro.signIn")}</span>
            </p>
          </div>
        </section>

      </div>
    </div>
  );
}