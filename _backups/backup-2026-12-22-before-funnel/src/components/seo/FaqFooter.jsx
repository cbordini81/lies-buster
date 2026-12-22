import React from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// Who is behind the answers, and the way on from this page: a reader landing
// here from a search result needs to see that a real team runs the tool and
// where to go next, not a dead end with two links on it.
const TEXT = {
  en: {
    whoTitle: "Who runs Lies Buster",
    who:
      "Lies Buster is an independent tool built by a small team. It reads language patterns and reports what it finds; it is not a lie detector and cannot know what actually happened. If something in a reading does not look right, or you need help with a membership, write to the team from the support page — a person reads every message.",
    nav: [
      { to: "/features", label: "What Lies Buster does" },
      { to: "/plans", label: "Plans and pricing" },
      { to: "/support", label: "Support" },
      { to: "/blog", label: "Blog" },
      { to: "/privacy", label: "Privacy" },
      { to: "/terms", label: "Terms" },
    ],
  },
  it: {
    whoTitle: "Chi c'è dietro Lies Buster",
    who:
      "Lies Buster è uno strumento indipendente, fatto da una piccola squadra. Legge schemi linguistici e riporta quello che trova; non è una macchina della verità e non può sapere che cosa è successo davvero. Se qualcosa in una lettura non ti torna, o ti serve aiuto con l'abbonamento, scrivi alla squadra dalla pagina di supporto: ogni messaggio lo legge una persona.",
    nav: [
      { to: "/features", label: "Che cosa fa Lies Buster" },
      { to: "/plans", label: "Piani e prezzi" },
      { to: "/support", label: "Assistenza" },
      { to: "/blog", label: "Blog" },
      { to: "/privacy", label: "Privacy" },
      { to: "/terms", label: "Termini" },
    ],
  },
  es: {
    whoTitle: "Quién está detrás de Lies Buster",
    who:
      "Lies Buster es una herramienta independiente, hecha por un equipo pequeño. Lee patrones del lenguaje e informa de lo que encuentra; no es un detector de mentiras y no puede saber qué pasó de verdad. Si algo de una lectura no te cuadra, o necesitas ayuda con la membresía, escribe al equipo desde la página de soporte: cada mensaje lo lee una persona.",
    nav: [
      { to: "/features", label: "Qué hace Lies Buster" },
      { to: "/plans", label: "Planes y precios" },
      { to: "/support", label: "Soporte" },
      { to: "/blog", label: "Blog" },
      { to: "/privacy", label: "Privacidad" },
      { to: "/terms", label: "Términos" },
    ],
  },
};

export default function FaqFooter() {
  const { lang } = useLanguage();
  const L = TEXT[lang] || TEXT.en;

  return (
    <div className="mt-8">
      <section className="rounded-2xl border border-neutral-800 bg-neutral-900 p-5 sm:p-6">
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">{L.whoTitle}</h2>
        <p className="mt-2 text-[14.5px] leading-[1.8] text-neutral-300">{L.who}</p>
      </section>

      <nav className="mt-6 flex flex-wrap justify-center gap-x-5 gap-y-2 border-t border-neutral-800 pt-6 text-sm">
        {L.nav.map((item) => (
          <Link key={item.to} to={item.to} className="text-neutral-400 transition-colors hover:text-amber-300">
            {item.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}