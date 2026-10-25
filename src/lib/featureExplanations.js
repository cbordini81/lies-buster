// The "what is this for" popup for each astrology feature. One self-contained
// block per language (no shared fragments across languages), so each reads as
// something written rather than translated word for word.

const LABELS = {
  en: { open: "What is this?", eyebrow: "What this is", dismiss: "Understood" },
  it: { open: "Cos'è questo?", eyebrow: "Di cosa si tratta", dismiss: "Ho capito" },
  es: { open: "¿Qué es esto?", eyebrow: "De qué se trata", dismiss: "Entendido" },
};

const FEATURES = {
  dailies: {
    accent: "#c4813a",
    en: {
      title: "Dailies",
      tagline: "The day, said plainly — what to do with it, not what it means.",
      intro:
        "Every morning the sky has moved a little further on, and it brushes against the chart of your first breath in a way that is entirely its own. Dailies reads that brush and hands the day back to you in ordinary language: where to put your weight, where to slow down, and which small mishap is worth heading off before it happens. No planets, no aspects, no jargon — the brief arrives already translated into daily life.",
      points: [
        {
          label: "Each day",
          text: "A fresh brief every day, about a hundred and fifty words, cast from your own birth details and turned over at your own midnight.",
        },
        {
          label: "Plain speech",
          text: "The astrology stays behind the curtain. You read about the pan left on the heat, the message worth re-reading, the walk that settles a restless mood — never about a body or a degree.",
        },
        {
          label: "Yours alone",
          text: "The brief is read from your day and your chart, kept for you, and can be shared as a card if you want to pass its line to someone who needs it.",
        },
      ],
      closing: "The sky only ever describes the weather. What you carry into it is still your choosing.",
    },
    it: {
      title: "Il Giorno",
      tagline: "La giornata, detta semplice: cosa farne, non cosa significhi.",
      intro:
        "Ogni mattina il cielo si è spostato di un poco, e sfiora il tema del tuo primo respiro in un modo che è soltanto suo. Il Giorno legge quel contatto e ti riconsegna la giornata in parole comuni: dove mettere il peso, dove rallentare e quale piccolo contrattempo conviene prevenire. Nessun pianeta, nessun aspetto, nessun gergo — il testo arriva già tradotto in vita quotidiana.",
      points: [
        {
          label: "Ogni giorno",
          text: "Un testo nuovo ogni giorno, circa centocinquanta parole, calcolato dai tuoi dati di nascita e rinnovato alla tua mezzanotte.",
        },
        {
          label: "Parole comuni",
          text: "L'astrologia resta dietro il sipario. Leggi della pentola lasciata sul fuoco, del messaggio da rileggere, della camminata che calma l'irrequietezza — mai di un corpo celeste o di un grado.",
        },
        {
          label: "Solo per te",
          text: "Il testo nasce dalla tua giornata e dalla tua carta, resta tuo, e si può condividere come immagine se vuoi passarne una riga a chi ne ha bisogno.",
        },
      ],
      closing: "Il cielo descrive solo il tempo che fa. Con cosa affrontarlo resta una tua scelta.",
    },
    es: {
      title: "El Día",
      tagline: "El día, dicho sin rodeos: qué hacer con él, no qué significa.",
      intro:
        "Cada mañana el cielo se ha movido un poco más, y roza la carta de tu primer aliento de una manera que es solo suya. El Día lee ese roce y te devuelve la jornada en palabras corrientes: dónde poner el peso, dónde bajar el ritmo y qué pequeño contratiempo conviene evitar antes de que ocurra. Sin planetas, sin aspectos, sin jerga: el parte llega ya traducido a la vida común.",
      points: [
        {
          label: "Cada día",
          text: "Un parte nuevo cada día, unas ciento cincuenta palabras, calculado con tus datos de nacimiento y renovado a tu medianoche.",
        },
        {
          label: "Lenguaje llano",
          text: "La astrología se queda detrás del telón. Lees sobre la olla que quedó al fuego, el mensaje que conviene releer, el paseo que calma la inquietud; nunca sobre un astro ni un grado.",
        },
        {
          label: "Solo tuyo",
          text: "El parte nace de tu día y de tu carta, se guarda para ti y puede compartirse como tarjeta si quieres pasarle una línea a quien la necesite.",
        },
      ],
      closing: "El cielo solo describe el tiempo que hace. Con qué lo enfrentas sigue siendo tu decisión.",
    },
  },
  astro: {
    accent: "#c5a059",
    en: {
      title: "Astro Reading",
      tagline: "Two skies, one story — read in the light of your own discernment.",
      intro:
        "This is the chart of you: the sky exactly as it stood at your first breath, and — when you bring another soul to it — the way your two skies meet. It is not a fortune told to you, but a mirror held up: what your instinct already sensed about yourself, about your love, about the pattern the two of you keep living, spoken in the language of the planets.",
      points: [
        {
          label: "Natal",
          text: "Your own chart, read whole — Sun, Moon and rising sign, every planet in the house it occupies, and the aspects that shape how you love, argue, work and withdraw.",
        },
        {
          label: "Synastry",
          text: "Two charts laid over one another: where your planets fall in the other's houses — the section you will know as Thy Light in Their Houses — and the aspects that bind two people, the easy and the difficult alike.",
        },
        {
          label: "What you receive",
          text: "A full written reading, the wheel of each chart, the foundations of both skies, and a glossary for every body and angle named — so nothing is spoken over you in a language you cannot answer.",
        },
      ],
      closing:
        "Read it slowly, and let it confirm what you already knew rather than tell you what to do.",
    },
    it: {
      title: "Lettura Astro",
      tagline: "Due cieli, una storia — letta alla luce del tuo discernimento.",
      intro:
        "Questo è il tema di te: il cielo esattamente com'era al tuo primo respiro e, quando ci porti un'altra anima, il modo in cui i vostri due cieli si incontrano. Non è un destino che ti viene detto, ma uno specchio che ti viene teso: ciò che il tuo istinto ha già intuito di te, del tuo amore, dello schema che voi due continuate a vivere, tradotto nella lingua dei pianeti.",
      points: [
        {
          label: "Natale",
          text: "Il tuo tema, letto per intero — Sole, Luna e ascendente, ogni pianeta nella casa che occupa, e gli aspetti che modellano come ami, discuti, lavori e ti ritiri.",
        },
        {
          label: "Sinastria",
          text: "Due temi sovrapposti: dove i tuoi pianeti cadono nelle case dell'altro — la sezione che conoscerai come La Tua Luce nelle Loro Case — e gli aspetti che legano due persone, facili e difficili.",
        },
        {
          label: "Cosa ricevi",
          text: "Una lettura scritta completa, la ruota di ogni tema, le fondamenta di entrambi i cieli e un glossario per ogni corpo e angolo nominato — perché nulla ti venga detto in una lingua a cui non puoi rispondere.",
        },
      ],
      closing:
        "Leggila lentamente, e lascia che confermi ciò che già sapevi invece di dirti cosa fare.",
    },
    es: {
      title: "Lectura Astro",
      tagline: "Dos cielos, una historia — leída a la luz de tu propio discernimiento.",
      intro:
        "Esta es la carta de ti: el cielo exactamente como estaba en tu primer aliento y, cuando traes a otra alma, el modo en que vuestros dos cielos se encuentran. No es un destino que se te dicta, sino un espejo que se te tiende: lo que tu instinto ya intuía sobre ti, sobre tu amor, sobre el patrón que ustedes dos siguen viviendo, dicho en el lenguaje de los planetas.",
      points: [
        {
          label: "Natal",
          text: "Tu propia carta, leída entera — Sol, Luna y ascendente, cada planeta en la casa que ocupa, y los aspectos que dan forma a cómo amas, discutes, trabajas y te retiras.",
        },
        {
          label: "Sinastría",
          text: "Dos cartas superpuestas: dónde caen tus planetas en las casas del otro — la sección que conocerás como Tu Luz en Sus Casas — y los aspectos que unen a dos personas, los fáciles y los difíciles.",
        },
        {
          label: "Qué recibes",
          text: "Una lectura escrita completa, la rueda de cada carta, los cimientos de ambos cielos y un glosario para cada cuerpo y ángulo nombrado — para que nada se te diga en un idioma al que no puedas responder.",
        },
      ],
      closing:
        "Léela despacio, y deja que confirme lo que ya sabías en lugar de decirte qué hacer.",
    },
  },

  fullmoon: {
    accent: "#9aa6b2",
    en: {
      title: "Lunar Path",
      tagline: "Twelve full moons, and what each one asks of you.",
      intro:
        "Every month the full moon falls somewhere in your birth chart, and that house is the room of your life it lights up — where feeling runs high, where something finally comes to light, where something is released. This reading plots your next twelve full moons against your own chart, so you can see the month ahead instead of being carried by it.",
      points: [
        {
          label: "Where it lands",
          text: "The house each full moon touches, and the realm of your life that answers to it — love, money, home, work, or the hidden self.",
        },
        {
          label: "What it touches",
          text: "The planets of your chart the moon speaks to that month, and the tone of that conversation: a flowing trine, or an angle that asks for effort.",
        },
        {
          label: "How to use it",
          text: "A monthly compass rather than a verdict — where to release, reflect or act — with the dates, the houses and a glossary for every aspect named.",
        },
      ],
      closing:
        "The moon asks nothing of you but honesty; the rest is yours to choose.",
    },
    it: {
      title: "Sentiero Lunare",
      tagline: "Dodici lune piene, e ciò che ciascuna ti chiede.",
      intro:
        "Ogni mese la luna piena cade in un punto del tuo tema di nascita, e quella casa è la stanza della tua vita che si accende — dove il sentire si alza, dove qualcosa viene finalmente alla luce, dove qualcosa si lascia andare. Questa lettura traccia le tue prossime dodici lune piene sul tuo tema, così puoi vedere il mese che arriva invece di esserne portato.",
      points: [
        {
          label: "Dove cade",
          text: "La casa che ogni luna piena tocca, e l'ambito della tua vita che le risponde — amore, denaro, casa, lavoro, o il sé nascosto.",
        },
        {
          label: "Cosa tocca",
          text: "I pianeti del tuo tema con cui la luna parla quel mese, e il tono di quella conversazione: un trigono che scorre, o un angolo che chiede impegno.",
        },
        {
          label: "Come usarlo",
          text: "Una bussola mensile più che un verdetto — dove lasciare andare, riflettere o agire — con le date, le case e un glossario per ogni aspetto nominato.",
        },
      ],
      closing:
        "La luna non ti chiede altro che onestà; il resto è tuo da scegliere.",
    },
    es: {
      title: "Sendero Lunar",
      tagline: "Doce lunas llenas, y lo que cada una te pide.",
      intro:
        "Cada mes la luna llena cae en algún punto de tu carta natal, y esa casa es la habitación de tu vida que se ilumina — donde el sentir se alza, donde algo sale por fin a la luz, donde algo se suelta. Esta lectura traza tus próximas doce lunas llenas sobre tu propia carta, para que puedas ver el mes que llega en lugar de que te lleve.",
      points: [
        {
          label: "Dónde cae",
          text: "La casa que toca cada luna llena, y el ámbito de tu vida que le responde — amor, dinero, hogar, trabajo, o el yo oculto.",
        },
        {
          label: "Qué toca",
          text: "Los planetas de tu carta con los que habla la luna ese mes, y el tono de esa conversación: un trígono que fluye, o un ángulo que pide esfuerzo.",
        },
        {
          label: "Cómo usarlo",
          text: "Una brújula mensual más que un veredicto — dónde soltar, reflexionar o actuar — con las fechas, las casas y un glosario para cada aspecto nombrado.",
        },
      ],
      closing:
        "La luna no te pide más que honestidad; el resto es tuyo para elegir.",
    },
  },

  twinflames: {
    accent: "#c05a4a",
    en: {
      title: "Twin Flames",
      tagline: "For the bond that feels older than this life.",
      intro:
        "Some connections refuse to be casual — you meet someone and the meeting feels remembered. This reading is built for exactly that: the astrology of two souls and the contract between them, cast two ways at once. It is not a licence to wait, and not a promise; it is a map of what the two of you came carrying.",
      points: [
        {
          label: "Karmic",
          text: "The karmic chart of the pair — the nodes and vertices, Lilith, and the asteroids of karma, destiny, Eros and Juno: the points that carry the sense of a debt, a gift, or an appointment made long ago.",
        },
        {
          label: "Composite",
          text: "The two charts merged into one, the way the relationship itself would look if it had a single sky — its own Sun, Moon and Ascendant: the character of the bond rather than of either person.",
        },
        {
          label: "What you receive",
          text: "A full reading of both angles, the wheels of the charts, the aspects that bind you, and a glossary for every point named — so the depth is legible, not only felt.",
        },
      ],
      closing:
        "A twin flame is a mirror, not a promise; take from it the truth you are ready to live.",
    },
    it: {
      title: "Fiamme Gemelle",
      tagline: "Per il legame che sembra più antico di questa vita.",
      intro:
        "Certe connessioni non accettano di essere casuali — incontri qualcuno e l'incontro sembra ricordato. Questa lettura è fatta esattamente per questo: l'astrologia di due anime e del contratto tra loro, letta in due modi insieme. Non è un permesso di aspettare, né una promessa; è la mappa di ciò che voi due portavate con voi.",
      points: [
        {
          label: "Karmico",
          text: "Il tema karmico della coppia — i nodi e i vertici, Lilith, e gli asteroidi del karma, del destino, di Eros e Giunone: i punti che portano il senso di un debito, di un dono, o di un appuntamento fissato molto tempo fa.",
        },
        {
          label: "Composito",
          text: "I due temi fusi in uno, come apparirebbe la relazione stessa se avesse un solo cielo — con Sole, Luna e Ascendente propri: il carattere del legame, non quello di una delle due persone.",
        },
        {
          label: "Cosa ricevi",
          text: "Una lettura completa di entrambi gli angoli, le ruote dei temi, gli aspetti che vi legano e un glossario per ogni punto nominato — perché la profondità sia leggibile, non solo sentita.",
        },
      ],
      closing:
        "Una fiamma gemella è uno specchio, non una promessa; prendine la verità che sei pronto a vivere.",
    },
    es: {
      title: "Llamas Gemelas",
      tagline: "Para el vínculo que parece más antiguo que esta vida.",
      intro:
        "Ciertas conexiones no aceptan ser casuales — conoces a alguien y el encuentro parece recordado. Esta lectura está hecha justo para eso: la astrología de dos almas y del contrato entre ellas, leída de dos maneras a la vez. No es un permiso para esperar, ni una promesa; es el mapa de lo que ustedes dos traían consigo.",
      points: [
        {
          label: "Kármico",
          text: "La carta kármica de la pareja — los nodos y los vértices, Lilith, y los asteroides del karma, del destino, de Eros y Juno: los puntos que llevan la sensación de una deuda, un don, o una cita acordada hace mucho tiempo.",
        },
        {
          label: "Compuesto",
          text: "Las dos cartas fundidas en una, como se vería la relación misma si tuviera un solo cielo — con su propio Sol, Luna y Ascendente: el carácter del vínculo, no el de ninguna de las dos personas.",
        },
        {
          label: "Qué recibes",
          text: "Una lectura completa de ambos ángulos, las ruedas de las cartas, los aspectos que los unen y un glosario para cada punto nombrado — para que la profundidad sea legible, no solo sentida.",
        },
      ],
      closing:
        "Una llama gemela es un espejo, no una promesa; toma de ella la verdad que estás listo para vivir.",
    },
  },

  soul: {
    accent: "#8a7ab8",
    en: {
      title: "Soul",
      tagline: "Beneath the personality, the chart your soul brought with it.",
      intro:
        "Your natal chart describes the person you are in this life — the temperament, the lessons, the shape of your days. The Draconic chart reaches deeper: it shifts the zodiac so your North Node rests at 0° Aries, revealing the layer beneath the personality — the memories, the gifts and the old knots your soul carried in.",
      points: [
        {
          label: "Natal against Draconic",
          text: "Both charts side by side, so you can see where your personality and your soul already agree, and where they are quietly pulling in different directions.",
        },
        {
          label: "Planet by planet",
          text: "Each body read in both charts: what you were in the deeper layer, what you are here, and what changes sign between the two — the precise places where this life is asked to integrate what the soul remembers.",
        },
        {
          label: "What you receive",
          text: "The Draconic wheel, the comparison, the per-planet interpretation cards, and the ascendant of your soul's chart.",
        },
      ],
      closing:
        "The personality is the life; the Draconic chart is the one who came to live it.",
    },
    it: {
      title: "Anima",
      tagline: "Sotto la personalità, il tema che la tua anima ha portato con sé.",
      intro:
        "Il tuo tema natale descrive la persona che sei in questa vita — il temperamento, le lezioni, la forma delle tue giornate. Il tema Draconico va più a fondo: sposta lo zodiaco perché il tuo Nodo Nord cada a 0° Ariete, rivelando lo strato sotto la personalità — le memorie, i doni e i vecchi nodi che la tua anima ha portato con sé.",
      points: [
        {
          label: "Natale contro Draconico",
          text: "Entrambi i temi affiancati, per vedere dove personalità e anima sono già d'accordo, e dove tirano in silenzio in direzioni diverse.",
        },
        {
          label: "Pianeta per pianeta",
          text: "Ogni corpo letto in entrambi i temi: ciò che eri nello strato più profondo, ciò che sei qui, e cosa cambia segno tra i due — i punti precisi in cui questa vita è chiamata a integrare ciò che l'anima ricorda.",
        },
        {
          label: "Cosa ricevi",
          text: "La ruota Draconica, il confronto, le schede di interpretazione pianeta per pianeta, e l'ascendente del tema della tua anima.",
        },
      ],
      closing:
        "La personalità è la vita; il tema Draconico è chi è venuto a viverla.",
    },
    es: {
      title: "Alma",
      tagline: "Bajo la personalidad, la carta que tu alma trajo consigo.",
      intro:
        "Tu carta natal describe a la persona que eres en esta vida — el temperamento, las lecciones, la forma de tus días. La carta Draconiana llega más hondo: desplaza el zodiaco para que tu Nodo Norte quede a 0° Aries, revelando la capa bajo la personalidad — los recuerdos, los dones y los nudos antiguos que tu alma trajo consigo.",
      points: [
        {
          label: "Natal frente a Draconiana",
          text: "Ambas cartas lado a lado, para ver dónde tu personalidad y tu alma ya están de acuerdo, y dónde tiran en silencio en direcciones distintas.",
        },
        {
          label: "Planeta a planeta",
          text: "Cada cuerpo leído en las dos cartas: lo que eras en la capa más profunda, lo que eres aquí, y qué cambia de signo entre ambas — los puntos precisos donde esta vida debe integrar lo que el alma recuerda.",
        },
        {
          label: "Qué recibes",
          text: "La rueda Draconiana, la comparación, las fichas de interpretación planeta a planeta, y el ascendente de la carta de tu alma.",
        },
      ],
      closing:
        "La personalidad es la vida; la carta Draconiana es quien vino a vivirla.",
    },
  },
};

/**
 * The explanation shown in a feature's popup, in the reader's language.
 * Returns null for a feature that has no explainer (tarot, for instance).
 */
export function getFeatureExplanation(feature, lang = "en") {
  const entry = FEATURES[feature];
  if (!entry) return null;
  const labels = LABELS[lang] || LABELS.en;
  const copy = entry[lang] || entry.en;
  return { accent: entry.accent, ...labels, ...copy };
}