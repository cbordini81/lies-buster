import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Eye, Sparkles, LogIn } from "lucide-react";
import { Image } from "@/components/ui/image";
import { useLanguage } from "@/lib/i18n/LanguageContext";
import { LOGO_URL } from "@/components/BrandMark";
import { playClickSound } from "@/lib/clickSound";
import ReturnPasteOffer from "@/components/ReturnPasteOffer";
import { applyHead } from "@/lib/blogHead";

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

  // An older checkout return, or a link that names a tab, still reaches the app
  // instead of stopping here.
  useEffect(() => {
    const search = window.location.search;
    if (!search) return;
    const params = new URLSearchParams(search);
    if (params.get("success") === "true" || params.get("tab")) {
      navigate(`/analyze${search}`, { replace: true });
    }
  }, [navigate]);

  const enter = () => {
    playClickSound();
    navigate("/analyze");
  };

  return (
    <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col items-center px-5 pt-safe pb-[calc(2.5rem+env(safe-area-inset-bottom))]">
      <div className="w-full max-w-2xl flex flex-1 flex-col items-center justify-center py-10 sm:py-16 text-center">
        {/* The mark, given the room it never gets in the app bar. */}
        <div className="relative">
          <div className="pointer-events-none absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400/20 blur-3xl" />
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

        {/* This page is the app's front door, so it is also where a person
            arrives after copying a message somewhere else. The card was on the
            analyser only, two screens further in, which is why it was seen
            nowhere: the copy, open the app, look — and the first screen said
            nothing about it. Here it is one tap, and the analyser opens with the
            message already in the box. */}
        <div className="mt-6 w-full max-w-md text-left">
          <ReturnPasteOffer
            onUse={(copied) => {
              try { window.__lbSharedText?.(copied); } catch (e) { /* the analyser still opens */ }
              navigate("/analyze");
            }}
            hasText={false}
          />
        </div>

        {/* The section that used to sit on top of the analyser, given a page of
            its own where it can be read without pushing the tool down. */}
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

        {/* One way in, and it is impossible to miss. */}
        <button
          onClick={enter}
          className="mt-8 inline-flex w-full items-center justify-center gap-3 rounded-2xl bg-gradient-to-b from-gold-light via-gold to-gold-deep px-8 py-5 text-lg font-bold text-neutral-950 shadow-2xl shadow-black/50 transition hover:brightness-110 active:scale-[0.98] sm:mt-10 sm:w-auto sm:min-w-[22rem] sm:text-xl"
        >
          {ACCESS[lang] || ACCESS.en}
          <ArrowRight className="h-5 w-5 shrink-0" />
        </button>
      </div>
    </div>
  );
}