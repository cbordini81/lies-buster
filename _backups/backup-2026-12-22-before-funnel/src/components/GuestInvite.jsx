import React from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The only place a visitor is asked for anything. It never stands at the door —
// it stands where a member's own records live, because those are the only
// things an account is genuinely needed for: keeping analyses, and joining the
// community. Everything else in the app is already open to them.
const COPY = {
  history: {
    en: {
      title: "Your history lives in an account",
      body: "Every analysis you keep is stored here, so you can come back to it, put two messages side by side, and watch the pattern over time. Create an account and this screen fills up.",
    },
    it: {
      title: "La cronologia vive in un account",
      body: "Ogni analisi che conservi resta qui, così puoi tornarci, mettere due messaggi a confronto e vedere l'andamento nel tempo. Crea un account e questa schermata si riempie.",
    },
    es: {
      title: "Tu historial vive en una cuenta",
      body: "Cada análisis que guardas queda aquí, para volver a él, comparar dos mensajes uno al lado del otro y ver el patrón con el tiempo. Crea una cuenta y esta pantalla se llena.",
    },
  },
  community: {
    en: {
      title: "The community needs a name",
      body: "Members talk here under their own name, which is why reading and joining need an account. Your analyses stay yours either way.",
    },
    it: {
      title: "La community chiede un nome",
      body: "Qui si parla con il proprio nome, per questo leggere e partecipare richiedono un account. Le tue analisi restano tue in ogni caso.",
    },
    es: {
      title: "La comunidad pide un nombre",
      body: "Aquí se habla con el propio nombre, por eso leer y participar piden una cuenta. Tus análisis siguen siendo tuyos en cualquier caso.",
    },
  },
};

const ACTIONS = {
  en: { create: "Create an account", signIn: "I already have one" },
  it: { create: "Crea un account", signIn: "Ne ho già uno" },
  es: { create: "Crear una cuenta", signIn: "Ya tengo una" },
};

export default function GuestInvite({ kind = "history" }) {
  const { lang } = useLanguage();
  const copy = (COPY[kind] || COPY.history)[lang] || (COPY[kind] || COPY.history).en;
  const actions = ACTIONS[lang] || ACTIONS.en;

  return (
    <div className="rounded-2xl p-6 sm:p-8 bg-neutral-900 border border-neutral-800 text-center">
      <div className="w-12 h-12 rounded-full bg-amber-500/10 ring-1 ring-amber-500/30 flex items-center justify-center mx-auto">
        <UserPlus className="w-5 h-5 text-amber-300" aria-hidden="true" />
      </div>
      <h2 className="mt-4 text-xl font-semibold tracking-tight text-white">{copy.title}</h2>
      <p className="mt-2 text-sm text-neutral-400 leading-relaxed max-w-md mx-auto">{copy.body}</p>
      <div className="mt-5 flex flex-col sm:flex-row items-center justify-center gap-2">
        <Button asChild className="w-full sm:w-auto h-11 rounded-full bg-amber-400 text-black hover:bg-amber-300 font-semibold">
          <Link to="/register">{actions.create}</Link>
        </Button>
        <Button asChild variant="ghost" className="w-full sm:w-auto h-11 rounded-full text-neutral-300 hover:text-white">
          <Link to="/login">{actions.signIn}</Link>
        </Button>
      </div>
    </div>
  );
}