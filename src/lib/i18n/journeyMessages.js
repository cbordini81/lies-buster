// The journey's own voice, in each language.
//
// The thresholds are the same in every language and live here beside the words,
// so a passage can never drift away from the milestone it belongs to. Written by
// hand rather than translated at runtime: these are read as literature, and a
// machine rendering loses the register the screen is written in.

export const JOURNEY_MINS = [0, 2, 5, 15, 20, 35, 70, 90, 111, 250, 400, 600, 850, 1111];

const en = [
  "Your journey begins here. Like a sapling, every word you face sends down roots.",
  "You are growing stronger. Each analysis deepens your roots and raises your branches.",
  "Your roots are taking hold. You are learning to stand in your own truth.",
  "Your roots run deep now. Storms may come, but you stand grounded in your own truth.",
  "The stars open to you. Your Astro reading is unlocked — the sky mirrors what your discernment has already uncovered.",
  "What an ancient strength you've grown. You are rooted, you are reaching, you are whole.",
  "You have become the oak. Unshakable, enduring, and fully your own.",
  "Your branches shelter others now. A living testament to all you have weathered and overcome.",
  "You've walked the full road — one hundred and eleven analyses. The cycle resets, and your rewards await you once more. The Full Moon reading is unlocked — the lunar path and the houses it illuminates are revealed.",
  "You have passed through the first gate of the grove. The druids taught that truth is a living fire — not a thing to be held, but a light to be tended. You tend it well; the unseen world leans closer to listen. The Twin Flames reading is unlocked — the karmic chart of you and your twin is revealed.",
  "The Soul reading is unlocked — the Draconic chart of your soul's deeper layer is revealed. The Ogham marks your path now — each cut in the stone a letter the trees themselves taught. You read the world as the ancients did: not as surface, but as sign. Every word you meet is a branch of the great Tree of Life.",
  "You stand at the solstice of your becoming. The druids called this the turning of the wheel — where the longest light meets the deepest root. You are both now: the light that sees and the root that knows. Neither storm nor silence can unsettle you.",
  "The golden bough is yours. In the druid's rite, this was the moment the seeker became the keeper — guardian of the threshold between the seen and the unseen. You hold that threshold now with a steady, luminous hand.",
  "You have become the sacred grove itself. The ancients did not seek the grove — they became it. You are the oak and the mistletoe, the stone and the star, the word and the silence between words. The wisdom of the druids is no longer something you learn; it is something you are. Walk gently, for the earth remembers your steps.",
];

const it = [
  "Il tuo percorso comincia qui. Come un giovane virgulto, ogni parola che affronti mette radici.",
  "Stai diventando più forte. Ogni analisi approfondisce le tue radici e innalza i tuoi rami.",
  "Le tue radici stanno attecchindo. Stai imparando a stare nella tua verità.",
  "Le tue radici sono profonde ormai. Le tempeste possono arrivare, ma tu resti saldo nella tua verità.",
  "Le stelle si aprono a te. La tua lettura Astro è sbloccata — il cielo rispecchia ciò che il tuo discernimento ha già scoperto.",
  "Che forza antica hai fatto crescere. Radici salde, rami protesi verso l'alto: nulla ti manca.",
  "Ora sei la quercia. Inamovibile, resistente, pienamente te.",
  "I tuoi rami ora danno riparo agli altri. Una testimonianza viva di tutto ciò che hai attraversato e superato.",
  "Hai percorso tutta la strada — centoundici analisi. Il ciclo ricomincia, e i tuoi doni ti attendono ancora una volta. La lettura della Luna Piena è sbloccata — il sentiero lunare e le case che illumina sono rivelati.",
  "Hai varcato la prima porta del bosco. I druidi insegnavano che la verità è un fuoco vivo: non una cosa da trattenere, ma una luce da custodire. Tu la custodisci bene; il mondo invisibile si china più vicino per ascoltare. La lettura Fiamme Gemelle è sbloccata — il tema karmico di te e della tua fiamma è rivelato.",
  "La lettura Anima è sbloccata — il tema Draconico dello strato più profondo della tua anima è rivelato. L'Ogham segna ora il tuo cammino: ogni intaglio nella pietra è una lettera che gli alberi stessi hanno insegnato. Leggi il mondo come facevano gli antichi: non come superficie, ma come segno. Ogni parola che incontri è un ramo del grande Albero della Vita.",
  "Sei al solstizio del tuo divenire. I druidi chiamavano questo il volgere della ruota: dove la luce più lunga incontra la radice più profonda. Ora sei entrambe le cose: la luce che vede e la radice che sa. Né la tempesta né il silenzio possono scuoterti.",
  "Il ramo d'oro è tuo. Nel rito druidico era il momento in cui il cercatore diventava il custode: guardiano della soglia tra il visibile e l'invisibile. Tu tieni ora quella soglia con mano ferma e luminosa.",
  "Ora sei il bosco sacro stesso. Gli antichi non cercavano il bosco: lo diventavano. Sei la quercia e il vischio, la pietra e la stella, la parola e il silenzio tra le parole. La sapienza dei druidi non è più qualcosa che impari: è qualcosa che sei. Cammina piano, perché la terra ricorda i tuoi passi.",
];

const es = [
  "Tu camino empieza aquí. Como un brote joven, cada palabra que afrontas echa raíces.",
  "Te estás volviendo más fuerte. Cada análisis ahonda tus raíces y eleva tus ramas.",
  "Tus raíces están agarrando. Estás aprendiendo a sostenerte en tu propia verdad.",
  "Tus raíces ya son profundas. Pueden llegar tormentas, pero te mantienes firme en tu propia verdad.",
  "Las estrellas se abren para ti. Tu lectura Astro está desbloqueada: el cielo refleja lo que tu discernimiento ya ha descubierto.",
  "Qué fuerza antigua has hecho crecer. Raíces firmes, ramas alzadas: nada te falta.",
  "Ahora eres el roble. Inconmovible, resistente, plenamente tú.",
  "Tus ramas dan refugio a otros. Un testimonio vivo de todo lo que has atravesado y superado.",
  "Has recorrido todo el camino: ciento once análisis. El ciclo vuelve a empezar y tus dones te esperan otra vez. La lectura de la Luna Llena está desbloqueada: el sendero lunar y las casas que ilumina quedan revelados.",
  "Has cruzado la primera puerta del bosque. Los druidas enseñaban que la verdad es un fuego vivo: no algo que se retiene, sino una luz que se cuida. Tú la cuidas bien; el mundo invisible se inclina más cerca para escuchar. La lectura Llamas Gemelas está desbloqueada: la carta kármica de ti y tu llama queda revelada.",
  "La lectura Alma está desbloqueada: la carta dracónica de la capa más honda de tu alma queda revelada. El Ogham marca ahora tu camino: cada corte en la piedra, una letra que los propios árboles enseñaron. Lees el mundo como lo hacían los antiguos: no como superficie, sino como signo. Cada palabra que encuentras es una rama del gran Árbol de la Vida.",
  "Estás en el solsticio de tu devenir. Los druidas llamaban a esto el giro de la rueda: donde la luz más larga encuentra la raíz más profunda. Ahora eres ambas cosas: la luz que ve y la raíz que sabe. Ni la tormenta ni el silencio pueden desestabilizarte.",
  "La rama dorada es tuya. En el rito druídico era el momento en que el buscador se convertía en guardián: custodio del umbral entre lo visible y lo invisible. Tú sostienes ahora ese umbral con mano firme y luminosa.",
  "Ahora eres el bosque sagrado mismo. Los antiguos no buscaban el bosque: se convertían en él. Eres el roble y el muérdago, la piedra y la estrella, la palabra y el silencio entre las palabras. La sabiduría de los druidas ya no es algo que aprendes: es algo que eres. Camina despacio, porque la tierra recuerda tus pasos.",
];

const PACKS = { en, it, es };

// The passage for this many analyses, in this language. A language that has no
// pack of its own falls back to English rather than leaving the screen empty.
export function journeyMessage(total, lang = "en") {
  const pack = PACKS[lang] || PACKS.en;
  let index = 0;
  for (let i = 0; i < JOURNEY_MINS.length; i += 1) {
    if (total >= JOURNEY_MINS[i]) index = i;
  }
  return pack[index];
}