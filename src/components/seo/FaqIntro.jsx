import React from "react";
import { useLanguage } from "@/lib/i18n/LanguageContext";

// The lead the questions sit under: what the page answers, and how a score is
// meant to be read. Written for this page alone — nothing here repeats the
// analyser's own copy — so the page carries original text of its own.
const TEXT = {
  en: {
    coversTitle: "What these answers cover",
    covers:
      "This page collects the questions that come up before someone trusts a reading: what the truth and deceit scores actually measure, which wording the analysis reacts to, what happens to a message once it has been read, what the service costs, and where it stops short. Each answer is written to be read on its own, so you can start at whichever question brought you here.",
    scoreTitle: "How to read a score",
    score:
      "A reading describes how a message is put together; it is not a verdict on a person. Hedging such as \"I think\" or \"maybe\", distance such as \"you know how I am\", long detours around a simple fact, and pressure to be believed all push the deceit score up. Plain, specific, checkable statements keep it down. Two messages can score very differently and both be honest, so treat the score as a list of wording to look at again rather than a conclusion.",
  },
  it: {
    coversTitle: "Che cosa trovi in queste risposte",
    covers:
      "Le domande che vengono prima di fidarsi di una lettura: che cosa misurano davvero i punteggi di verità e di inganno, a quali parole reagisce l'analisi, che fine fa un messaggio dopo essere stato letto, quanto costa il servizio e dove si ferma. Ogni risposta si legge da sola, quindi puoi partire dalla domanda che ti ha portato qui.",
    scoreTitle: "Come si legge un punteggio",
    score:
      "Una lettura descrive come è costruito un messaggio; non è un verdetto su una persona. Le cautele come «penso» o «forse», la distanza come «lo sai come sono fatto», i giri lunghi attorno a un fatto semplice e la pressione a farsi credere alzano il punteggio di inganno. Le frasi piane, precise e verificabili lo tengono basso. Due messaggi possono avere punteggi molto diversi ed essere entrambi onesti, quindi prendi il punteggio come un elenco di parole da rileggere, non come una conclusione.",
  },
  es: {
    coversTitle: "Qué encontrarás en estas respuestas",
    covers:
      "Las preguntas que aparecen antes de fiarse de una lectura: qué miden de verdad las puntuaciones de verdad y de engaño, a qué palabras reacciona el análisis, qué pasa con un mensaje después de leerse, cuánto cuesta el servicio y dónde se detiene. Cada respuesta se lee por separado, así que puedes empezar por la pregunta que te trajo aquí.",
    scoreTitle: "Cómo se lee una puntuación",
    score:
      "Una lectura describe cómo está construido un mensaje; no dicta un veredicto sobre una persona. Las cautelas como «creo» o «quizá», la distancia como «ya sabes cómo soy», las vueltas largas alrededor de un hecho simple y la presión por que te crean suben la puntuación de engaño. Las frases llanas, concretas y comprobables la mantienen baja. Dos mensajes pueden puntuar muy distinto y ser ambos honestos, así que toma la puntuación como una lista de palabras que conviene releer, no como una conclusión.",
  },
};

export default function FaqIntro() {
  const { lang } = useLanguage();
  const L = TEXT[lang] || TEXT.en;

  return (
    <div className="mt-6 space-y-6">
      <section>
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">{L.coversTitle}</h2>
        <p className="mt-2 text-[14.5px] leading-[1.8] text-neutral-300">{L.covers}</p>
      </section>
      <section>
        <h2 className="text-lg sm:text-xl font-semibold tracking-tight text-white">{L.scoreTitle}</h2>
        <p className="mt-2 text-[14.5px] leading-[1.8] text-neutral-300">{L.score}</p>
      </section>
    </div>
  );
}