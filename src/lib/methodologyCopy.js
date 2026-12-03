// The methodology, in the three languages the app is read in.
//
// It lives here rather than inside the component so the same words reach the
// tour page, the questions page and the analyser: one source, no drifting
// copies. Written to be quoted — a search engine or an assistant needs the
// method in plain terms before it will cite a page over a competitor that only
// says "paste your text here".

export const METHODOLOGY_COPY = {
  en: {
    title: "What the analysis actually reads",
    intro:
      "Every result comes from the same place: the wording of the message itself. Nothing is inferred from tone of voice, from who the person is, or from what happened before. The text is checked for specific patterns, and each pattern that fires is shown back to you with the exact phrase that triggered it, so you can judge the finding rather than take it on trust.",
    markers: [
      {
        title: "Distancing and hedging",
        body:
          "Wording that steps away from the action: “I think maybe it was sort of handled” instead of “I handled it”, “the money was moved” instead of “I moved the money”. Hedges such as sort of, kind of, I guess and I believe soften a claim until it can be withdrawn. A short, direct account usually owns its verbs.",
      },
      {
        title: "Over-explaining and detail that does not fit",
        body:
          "Detail that answers a question nobody asked, a timeline padded with irrelevant precision, or an explanation that arrives before any accusation. Statement-analysis work treats unrequested elaboration as worth a second look — never as proof of anything on its own.",
      },
      {
        title: "Minimising and unprompted reassurance",
        body:
          "“The usual stuff”, “it’s not a big deal”, “you’re overreacting” — language that shrinks the subject rather than answering it. Alongside it: reassurance nobody asked for, such as “I would never lie to you”. A denial offered before the question is a pattern, not a confession.",
      },
      {
        title: "Timeline, framing and the opening words",
        body:
          "Conflicting time references inside one account; injured-party framing, where the person answering becomes the one wronged (“why are you doing this to me?”); and the first few words of a reply, where pronouns and curses place the emphasis before the explanation has started.",
      },
    ],
    scoreTitle: "How the score is built",
    score:
      "Each pattern carries a weight. The ones that fire are counted, weighted and combined into a truth score and a deceit score, then written up in plain language: what was found, where in the message it sits, and how to answer it. It is arithmetic on wording, not a probability that a person is lying.",
    cannotTitle: "What it cannot do",
    cannot:
      "It cannot check facts, and it cannot tell whether a claim is true. A confident liar can pass it while an honest, anxious writer trips it — nerves look a great deal like deception on the page. Read the result as one more piece of evidence, and give the person the chance to explain.",
    more: "More on the scores and what they mean:",
    faqLink: "the questions and answers",
    examples: "Worked examples:",
    ex1: "how to tell if someone is lying through text",
    and: "and",
    ex2: "10 signs of gaslighting in text messages",
  },

  it: {
    title: "Che cosa legge davvero l'analisi",
    intro:
      "Ogni risultato nasce dallo stesso punto: le parole del messaggio stesso. Nulla viene dedotto dal tono della voce, da chi sia la persona o da ciò che è successo prima. Il testo viene controllato alla ricerca di schemi precisi, e ogni schema che scatta ti viene mostrato con la frase esatta che lo ha attivato, così puoi valutare tu il risultato invece di doverti fidare.",
    markers: [
      {
        title: "Prendere le distanze e attenuare",
        body:
          "Parole che si allontanano dall'azione: «credo che forse sia stato gestito» invece di «l'ho gestito io», «i soldi sono stati spostati» invece di «ho spostato i soldi». Le attenuazioni come più o meno, in un certo senso, penso e credo ammorbidiscono un'affermazione finché non diventa ritirabile. Un racconto breve e diretto di solito si prende i suoi verbi.",
      },
      {
        title: "Spiegare troppo e dettagli che non tornano",
        body:
          "Dettagli che rispondono a una domanda che nessuno ha fatto, una cronologia riempita di precisione superflua, o una spiegazione che arriva prima di qualsiasi accusa. L'analisi delle dichiarazioni considera l'elaborazione non richiesta un motivo per guardare due volte — mai una prova da sola.",
      },
      {
        title: "Minimizzare e rassicurare senza che sia stato chiesto",
        body:
          "«Le solite cose», «non è un problema», «stai esagerando»: un linguaggio che rimpicciolisce l'argomento invece di rispondere. E accanto, rassicurazioni che nessuno ha chiesto, come «non ti mentirei mai». Una smentita offerta prima della domanda è uno schema, non una confessione.",
      },
      {
        title: "Cronologia, inquadratura e le prime parole",
        body:
          "Riferimenti temporali in contrasto dentro lo stesso racconto; l'inquadratura della parte lesa, dove chi risponde diventa quello che ha subito il torto («perché mi fai questo?»); e le prime parole di una risposta, dove pronomi e imprecazioni mettono l'accento prima che la spiegazione sia iniziata.",
      },
    ],
    scoreTitle: "Come si costruisce il punteggio",
    score:
      "Ogni schema ha un peso. Quelli che scattano vengono contati, pesati e combinati in un punteggio di verità e uno di inganno, poi raccontati in parole semplici: che cosa è stato trovato, dove si trova nel messaggio e come rispondere. È aritmetica sulle parole, non la probabilità che una persona menta.",
    cannotTitle: "Quello che non può fare",
    cannot:
      "Non verifica i fatti e non può dire se un'affermazione è vera. Un bugiardo sicuro di sé può passare il controllo mentre una persona onesta e ansiosa lo fa scattare: sulla pagina il nervosismo somiglia molto all'inganno. Leggi il risultato come un elemento in più, e dai alla persona la possibilità di spiegare.",
    more: "Altro sui punteggi e sul loro significato:",
    faqLink: "le domande e le risposte",
    examples: "Esempi pratici:",
    ex1: "come capire se qualcuno mente per messaggio",
    and: "e",
    ex2: "10 segnali di gaslighting nei messaggi",
  },

  es: {
    title: "Qué lee realmente el análisis",
    intro:
      "Cada resultado nace del mismo lugar: las palabras del propio mensaje. No se deduce nada del tono de voz, de quién es la persona ni de lo que ocurrió antes. El texto se revisa en busca de patrones concretos, y cada patrón que se activa se te muestra con la frase exacta que lo provocó, para que juzgues el hallazgo en lugar de fiarte de él.",
    markers: [
      {
        title: "Tomar distancia y matizar",
        body:
          "Palabras que se apartan de la acción: «creo que quizá se gestionó» en lugar de «lo gestioné», «el dinero se movió» en lugar de «moví el dinero». Los matices como más o menos, en cierto modo, supongo y creo suavizan una afirmación hasta que puede retirarse. Un relato breve y directo suele hacerse cargo de sus verbos.",
      },
      {
        title: "Explicar de más y detalles que no encajan",
        body:
          "Detalles que responden a una pregunta que nadie hizo, una cronología rellena de precisión irrelevante o una explicación que llega antes de cualquier acusación. El análisis de declaraciones considera la elaboración no solicitada motivo para mirar dos veces, nunca una prueba por sí sola.",
      },
      {
        title: "Minimizar y tranquilizar sin que nadie lo pida",
        body:
          "«Lo de siempre», «no es para tanto», «estás exagerando»: un lenguaje que encoge el asunto en lugar de responder. Y junto a ello, tranquilidad que nadie pidió, como «nunca te mentiría». Una negación ofrecida antes de la pregunta es un patrón, no una confesión.",
      },
      {
        title: "Cronología, encuadre y las primeras palabras",
        body:
          "Referencias de tiempo que se contradicen dentro de un mismo relato; el encuadre de parte agraviada, donde quien responde pasa a ser el perjudicado («¿por qué me haces esto?»); y las primeras palabras de una respuesta, donde los pronombres y las palabrotas ponen el acento antes de que empiece la explicación.",
      },
    ],
    scoreTitle: "Cómo se construye la puntuación",
    score:
      "Cada patrón tiene un peso. Los que se activan se cuentan, se ponderan y se combinan en una puntuación de verdad y otra de engaño, y luego se explican en lenguaje llano: qué se encontró, dónde está en el mensaje y cómo responder. Es aritmética sobre palabras, no la probabilidad de que alguien mienta.",
    cannotTitle: "Lo que no puede hacer",
    cannot:
      "No comprueba hechos ni puede decir si una afirmación es cierta. Un mentiroso seguro de sí mismo puede pasarlo mientras una persona honesta y ansiosa lo hace saltar: en el papel, los nervios se parecen mucho al engaño. Lee el resultado como una prueba más y dale a la persona la oportunidad de explicarse.",
    more: "Más sobre las puntuaciones y lo que significan:",
    faqLink: "las preguntas y respuestas",
    examples: "Ejemplos prácticos:",
    ex1: "cómo saber si alguien miente por mensaje",
    and: "y",
    ex2: "10 señales de gaslighting en los mensajes",
  },
};