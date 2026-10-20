// House-overlay interpretations for the asteroid and sensitive-point bodies
// (Ceres, Pallas, Juno, Vesta, Eros, Industria, Karma, Destiny, Amor, Chiron,
// Fortuna, Valentine, Atlas, South Node) when they fall into the other
// person's houses — the "Thy Light in Their Houses" section.
//
// The ten planets keep their own short entries in synastryInterpretations.js.
// These are fuller on purpose: an asteroid's name tells a reader nothing, so
// each one states what the body signifies and then how that principle shows up
// in the particular house it occupies. Every entry is self-contained per
// language (no shared sentence fragments across languages).

const ORDINAL = (n) => {
  const s = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return s[(v - 20) % 10] || s[v] || s[0];
};

// ── English ──
const EN = {
  open: (subject, name, verb, possessor, house, realm) =>
    `${subject} ${name} ${verb} ${possessor} ${house}${ORDINAL(house)} house, the realm of ${realm}.`,
  subject: (youToThem) => (youToThem ? "Thy" : "Their"),
  possessor: (youToThem) => (youToThem ? "their" : "thy"),
  realms: {
    1: "self and first impressions, the threshold of identity",
    2: "values and what is treasured, the treasury of the soul",
    3: "communication and the near road, words between neighbors",
    4: "home, roots, and the hearth, the ancestral ground",
    5: "joy, creation, and the heart's play, the playground of love",
    6: "service, health, and daily rhythm, the devotion of the everyday",
    7: "partnership and the mirror of the other, the bond of two",
    8: "transformation and shared depths, the deep waters of fate",
    9: "meaning, travel, and the far road, the seeking of truth",
    10: "calling, vocation, and the public summit, the crown of purpose",
    11: "hopes, dreams, and kindred spirits, the circle of stars",
    12: "the unseen and the hidden temple, the currents beneath all things",
  },
  bodies: {
    Ceres: {
      name: "Ceres",
      verb: "nourishes",
      principle: "Ceres is the asteroid of nourishment — how one gives and receives care, what one needs in order to feel held, and the losses that taught them to feed themselves.",
      gift: "The care that arrives here is concrete rather than sentimental: old hungers surface to be met, and this part of life learns what it feels like to be looked after without having to earn it. Let the tending stay an offering rather than a duty — Ceres can nourish someone into dependence as easily as into strength.",
    },
    Pallas: {
      name: "Pallas",
      verb: "reads",
      principle: "Pallas is the asteroid of wisdom — strategy, pattern-recognition, and the creative intelligence that sees the shape of a problem before anyone else does.",
      gift: "Your insight moves through this area of their life: you notice the patterns they stand too close to see, and the counsel tends to arrive at the moment they were ready to hear it. Guard against becoming their strategist instead of their equal — this wisdom serves best when it is offered, not imposed.",
    },
    Juno: {
      name: "Juno",
      verb: "binds",
      principle: "Juno is the asteroid of commitment — the soul-contract of partnership, the terms on which a person says yes, and the terms on which they are able to stay.",
      gift: "This is where they feel both the weight and the shelter of covenant, and they begin to measure what partnership means by what they see in you. Where the promise is honoured this house becomes the ground they stand on; where it is taken lightly, this is precisely where they feel the fracture.",
    },
    Vesta: {
      name: "Vesta",
      verb: "consecrates",
      principle: "Vesta is the asteroid of sacred devotion — the flame a person tends, the focus they protect, and the part of the self that refuses to be spent carelessly.",
      gift: "A quiet fire is lit in this area of their life: through you it becomes something they treat as sacred rather than ordinary. The gift asks for respect for what is kept private — devotion freely given purifies, devotion demanded becomes a cage.",
    },
    Eros: {
      name: "Eros",
      verb: "ignites",
      principle: "Eros is the asteroid of soul-desire — the erotic longing that draws a person toward what they most want, and the appetite that lies beneath the appetite.",
      gift: "Desire arrives through you in this part of their life, often sharper and more specific than they expected, and it can lift the whole area into vividness. Handle it honestly — Eros awakens what a person truly hungers for, and desire that is played with leaves the house singed.",
    },
    Industria: {
      name: "Industria",
      verb: "builds into",
      principle: "Industria is the asteroid of vocation — the devoted work, the craft a person is meant to build, and the labour they offer as a form of love.",
      gift: "Your diligence gives this area a shape it did not have, and they learn through you that work can be a form of devotion. Watch that the craftsmanship does not turn into perfectionism — the point here is to build and keep building, not to finish.",
    },
    Karma: {
      name: "Karma",
      verb: "weighs upon",
      principle: "Karma is the asteroid of consequence — the scales of cause and effect, the debts carried in, and the pattern a person keeps meeting until it is understood.",
      gift: "What they have done in this area comes back to be looked at, and you are often the mirror that makes it visible. Nothing here is a sentence — the weight is present to be understood and set down, not to be repaid forever.",
    },
    Destiny: {
      name: "Destiny",
      verb: "calls through",
      principle: "Destiny is the asteroid of purpose — the sense that a life has a direction, and the pull toward the part of it that is meant to be walked.",
      gift: "This is where they feel the tug of a larger direction, and your presence tends to make the calling harder to ignore. Let it be an invitation rather than an appointment — destiny chosen opens, destiny assigned only burdens.",
    },
    Amor: {
      name: "Amor",
      verb: "loves into",
      principle: "Amor is the asteroid of soul-love — the affection that recognises another's essence, and the love that wants the beloved whole more than comfortable.",
      gift: "They are loved here in a way that sees the whole of them, and this area softens under that regard. Its risk is idealisation — a love that sees the soul must also see the ordinary human being standing in front of it.",
    },
    Chiron: {
      name: "Chiron",
      verb: "touches",
      principle: "Chiron is the wounded healer — the place in a person that never quite closes, and the unusual gift that grew around it.",
      gift: "This is delicate ground: your presence here can reopen an old hurt, or give them the first place they have felt honestly understood, and often both at once. The healing belongs to them; your part is to stay steady while it happens, not to perform the cure.",
    },
    Fortuna: {
      name: "Fortuna",
      verb: "turns within",
      principle: "Fortuna is the asteroid of fortune — the wheel of luck and cycles, and the equanimity with which a person rides what cannot be controlled.",
      gift: "Doors open in this area of their life through you, sometimes without effort or explanation, and their relationship with luck is shaped by what they see you do with yours. Keep the ease honest — fortune celebrated and shared grows, fortune gripped runs out.",
    },
    Valentine: {
      name: "Valentine",
      verb: "gives itself in",
      principle: "Valentine is the asteroid of selfless love — devotion that gives without counting, and the boundary where giving becomes the erasure of the self.",
      gift: "They experience a love here that asks for nothing in return, and it can be the most healing thing in the whole area. Hold the line before self-erasure — the gift stays whole only if the giver stays whole.",
    },
    Atlas: {
      name: "Atlas",
      verb: "takes the weight of",
      principle: "Atlas is the asteroid of endurance — the burden a person carries, the strength built by carrying it, and the question of whether that weight was ever theirs to take.",
      gift: "You steady what they have been holding alone, and this part of life becomes bearable in a way it has not been for a long while. Be careful what you volunteer to carry — strength becomes a cage when the weight is never set down.",
    },
    SouthNode: {
      name: "South Node",
      verb: "echoes through",
      principle: "The South Node is the karmic past — the gifts already mastered, the pattern a person falls back into, and the comfort that feels like home because it is old.",
      gift: "This area is remembered through you rather than discovered, and old skill and old habit arrive together. Let the familiarity be a foundation rather than a resting place — the past is where they are strong, not where they are meant to stay.",
    },
  },
};

// ── Italiano ──
const IT = {
  open: (subject, name, verb, possessor, house, realm) =>
    `${subject} ${name} ${verb} ${possessor} ${house}ª casa, ${realm}.`,
  subject: (youToThem, body) =>
    body.fem ? (youToThem ? "La tua" : "La loro") : (youToThem ? "Il tuo" : "Il loro"),
  possessor: (youToThem) => (youToThem ? "la loro" : "la tua"),
  realms: {
    1: "il sé e la prima impressione, la soglia dell'identità",
    2: "i valori e ciò che è custodito, il tesoro dell'anima",
    3: "la comunicazione e la via vicina, le parole tra vicini",
    4: "la casa, le radici e il focolare, il suolo ancestrale",
    5: "la gioia, la creazione e il gioco del cuore, il campo dell'amore",
    6: "il servizio, la salute e il ritmo quotidiano, la devozione dell'ognigiorno",
    7: "la partnership e lo specchio dell'altro, il legame di due",
    8: "la trasformazione e le profondità condivise, le acque profonde del destino",
    9: "il significato, il viaggio e la via lontana, la ricerca della verità",
    10: "la vocazione, la carriera e la vetta pubblica, la corona dello scopo",
    11: "le speranze, i sogni e gli spiriti affini, il cerchio delle stelle",
    12: "l'invisibile e il tempio nascosto, le correnti sotto tutte le cose",
  },
  bodies: {
    Ceres: {
      name: "Cerere",
      fem: true,
      verb: "nutre",
      principle: "Cerere è l'asteroide del nutrimento — come si dà e si riceve cura, ciò di cui si ha bisogno per sentirsi accolti, e le perdite che hanno insegnato a badare a sé stessi.",
      gift: "La cura che arriva qui è concreta e non sentimentale: vecchie fame riemergono per essere saziate, e questa parte della vita impara cosa significa essere accuditi senza doverlo meritare. Che il prendersi cura resti un'offerta e non un dovere — Cerere può nutrire fino alla dipendenza con la stessa facilità con cui nutre fino alla forza.",
    },
    Pallas: {
      name: "Pallade",
      fem: true,
      verb: "legge",
      principle: "Pallade è l'asteroide della sapienza — la strategia, il riconoscere gli schemi e l'intelligenza creativa che vede la forma di un problema prima di chiunque altro.",
      gift: "Il tuo intuito attraversa questo ambito della loro vita: noti gli schemi a cui sono troppo vicini per vederli, e il consiglio tende ad arrivare nel momento in cui erano pronti a riceverlo. Attento a non diventare il loro stratega invece che un pari — questa sapienza serve meglio quando è offerta, non imposta.",
    },
    Juno: {
      name: "Giunone",
      fem: true,
      verb: "lega",
      principle: "Giunone è l'asteroide dell'impegno — il patto d'anima nella coppia, le condizioni con cui si dice sì e quelle con cui si riesce a restare.",
      gift: "È qui che sentono insieme il peso e il riparo del patto, e cominciano a misurare cosa significa unione da ciò che vedono in te. Dove la promessa è onorata questa casa diventa il terreno su cui stanno in piedi; dove è presa alla leggera, è proprio qui che sentono la crepa.",
    },
    Vesta: {
      name: "Vesta",
      fem: true,
      verb: "consacra",
      principle: "Vesta è l'asteroide della devozione sacra — la fiamma che si custodisce, la concentrazione che si protegge, la parte di sé che non accetta di essere spesa con leggerezza.",
      gift: "Un fuoco silenzioso si accende in questo ambito della loro vita: attraverso di te quest'area diventa qualcosa che trattano come sacro e non come ordinario. Il dono chiede rispetto per ciò che si tiene in privato — la devozione offerta purifica, la devozione pretesa diventa una gabbia.",
    },
    Eros: {
      name: "Eros",
      verb: "accende",
      principle: "Eros è l'asteroide del desiderio dell'anima — la spinta erotica che trascina verso ciò che si vuole davvero, e la fame che sta sotto la fame.",
      gift: "Il desiderio arriva attraverso di te in questa parte della loro vita, spesso più netto e preciso di quanto si aspettassero, e può sollevare l'intero ambito in una luce vivida. Trattalo con onestà — Eros risveglia ciò che una persona desidera davvero, e il desiderio con cui si gioca lascia la casa bruciacchiata.",
    },
    Industria: {
      name: "Industria",
      fem: true,
      verb: "edifica",
      principle: "Industria è l'asteroide della vocazione — il lavoro devoto, il mestiere che si è chiamati a costruire, la fatica offerta come forma d'amore.",
      gift: "La tua diligenza dà a quest'area una forma che prima non aveva, e imparano da te che il lavoro può essere una forma di devozione. Attento a che la cura artigianale non diventi perfezionismo — qui conta costruire e continuare a costruire, non finire.",
    },
    Karma: {
      name: "Karma",
      verb: "segna",
      principle: "Karma è l'asteroide della conseguenza — la bilancia di causa ed effetto, i debiti portati dentro, lo schema che si continua a incontrare finché non lo si comprende.",
      gift: "Ciò che hanno fatto in quest'area torna a farsi guardare, e tu sei spesso lo specchio che lo rende visibile. Nulla qui è una condanna — il peso è presente per essere capito e deposto, non per essere pagato all'infinito.",
    },
    Destiny: {
      name: "Destiny",
      verb: "chiama attraverso",
      principle: "Destiny è l'asteroide dello scopo — il senso che una vita abbia una direzione, e la spinta verso la parte di essa che va percorsa.",
      gift: "È qui che sentono il richiamo di una direzione più grande, e la tua presenza tende a rendere la chiamata difficile da ignorare. Che sia un invito e non un appuntamento — il destino scelto apre, il destino assegnato pesa soltanto.",
    },
    Amor: {
      name: "Amor",
      verb: "avvolge d'amore",
      principle: "Amor è l'asteroide dell'amore dell'anima — l'affetto che riconosce l'essenza dell'altro, e l'amore che vuole l'amato intero più che comodo.",
      gift: "Qui sono amati in un modo che vede tutto di loro, e quest'area si addolcisce sotto quello sguardo. Il rischio è l'idealizzazione — un amore che vede l'anima deve saper vedere anche la persona umana e ordinaria che ha davanti.",
    },
    Chiron: {
      name: "Chirone",
      verb: "sfiora",
      principle: "Chirone è il guaritore ferito — il punto di una persona che non si chiude mai del tutto, e il dono insolito cresciuto intorno a quella ferita.",
      gift: "È terreno delicato: la tua presenza qui può riaprire una vecchia ferita oppure dare loro il primo posto in cui si sono sentiti davvero capiti, e spesso entrambe le cose insieme. La guarigione appartiene a loro; la tua parte è restare saldo mentre accade, non eseguire la cura.",
    },
    Fortuna: {
      name: "Fortuna",
      fem: true,
      verb: "fa girare",
      principle: "Fortuna è l'asteroide della sorte — la ruota della buona sorte e dei cicli, e l'equanimità con cui si cavalca ciò che non si può controllare.",
      gift: "Le porte si aprono in quest'area della loro vita attraverso di te, a volte senza sforzo né spiegazione, e il loro rapporto con la sorte prende forma da ciò che vedono fare a te con la tua. Che la facilità resti onesta — la fortuna celebrata e condivisa cresce, la fortuna stretta finisce.",
    },
    Valentine: {
      name: "Valentine",
      verb: "alimenta",
      principle: "Valentine è l'asteroide dell'amore disinteressato — la devozione che dà senza contare, e il confine oltre il quale il dono diventa cancellazione di sé.",
      gift: "Qui ricevono un amore che non chiede nulla in cambio, ed è forse la cosa più risanante dell'intero ambito. Tieni la linea prima della cancellazione di sé — il dono resta integro solo se resta integro chi dona.",
    },
    Atlas: {
      name: "Atlante",
      verb: "sostiene",
      principle: "Atlante è l'asteroide della resistenza — il peso che si porta, la forza costruita portandolo, e la domanda se quel peso fosse davvero tuo da prendere.",
      gift: "Rendi stabile ciò che portavano da soli, e questa parte della vita diventa sopportabile come non lo era da tempo. Bada a ciò che ti offri di portare — la forza diventa una gabbia quando il peso non viene mai deposto.",
    },
    SouthNode: {
      name: "Nodo Sud",
      verb: "riecheggia in",
      principle: "Il Nodo Sud è il passato karmico — i doni già padroneggiati, lo schema in cui si ricade, la comodità che sembra casa perché è antica.",
      gift: "Quest'area viene ricordata attraverso di te più che scoperta, e vecchia abilità e vecchia abitudine arrivano insieme. Che la familiarità sia un fondamento e non un luogo di riposo — il passato è dove sono forti, non dove sono destinati a restare.",
    },
  },
};

// ── Español ──
const ES = {
  open: (subject, name, verb, possessor, house, realm) =>
    `${subject} ${name} ${verb} ${possessor} ${house}ª casa, ${realm}.`,
  subject: (youToThem) => (youToThem ? "Tu" : "Su"),
  possessor: (youToThem) => (youToThem ? "su" : "tu"),
  realms: {
    1: "el yo y la primera impresión, el umbral de la identidad",
    2: "los valores y lo que se atesora, el tesoro del alma",
    3: "la comunicación y el camino cercano, las palabras entre vecinos",
    4: "el hogar, las raíces y la familia, el suelo ancestral",
    5: "la alegría, la creación y el juego del corazón, el campo del amor",
    6: "el servicio, la salud y el ritmo diario, la devoción de lo cotidiano",
    7: "la pareja y el espejo del otro, el vínculo de dos",
    8: "la transformación y las profundidades compartidas, las aguas hondas del destino",
    9: "el sentido, el viaje y el camino lejano, la búsqueda de la verdad",
    10: "la vocación, la carrera y la cumbre pública, la corona del propósito",
    11: "las esperanzas, los sueños y los espíritus afines, el círculo de estrellas",
    12: "lo invisible y el templo oculto, las corrientes bajo todas las cosas",
  },
  bodies: {
    Ceres: {
      name: "Ceres",
      verb: "nutre",
      principle: "Ceres es el asteroide del nutrimento — cómo se da y se recibe cuidado, lo que se necesita para sentirse sostenido, y las pérdidas que enseñaron a valerse por uno mismo.",
      gift: "El cuidado que llega aquí es concreto y sin sentimentalismos: viejas hambres salen a la superficie para ser saciadas, y esta parte de la vida aprende qué se siente al ser atendido sin tener que merecerlo. Que el cuidado siga siendo una ofrenda y no un deber — Ceres puede nutrir hasta la dependencia con la misma facilidad con que nutre hasta la fuerza.",
    },
    Pallas: {
      name: "Palas",
      verb: "lee",
      principle: "Palas es el asteroide de la sabiduría — la estrategia, el reconocimiento de patrones y la inteligencia creativa que ve la forma de un problema antes que nadie.",
      gift: "Tu lucidez recorre esta parte de su vida: ves los patrones que ellos tienen demasiado cerca para ver, y el consejo suele llegar en el momento en que estaban listos para escucharlo. Cuida no convertirte en su estratega en lugar de su igual — esta sabiduría sirve mejor cuando se ofrece, no cuando se impone.",
    },
    Juno: {
      name: "Juno",
      verb: "vincula",
      principle: "Juno es el asteroide del compromiso — el pacto del alma en la pareja, las condiciones con las que se dice sí y aquellas con las que se logra quedarse.",
      gift: "Aquí sienten a la vez el peso y el refugio del pacto, y empiezan a medir lo que significa la unión por lo que ven en ti. Donde la promesa se honra esta casa se vuelve el suelo sobre el que se sostienen; donde se toma a la ligera, es justo aquí donde sienten la grieta.",
    },
    Vesta: {
      name: "Vesta",
      verb: "consagra",
      principle: "Vesta es el asteroide de la devoción sagrada — la llama que se custodia, la concentración que se protege y la parte de uno mismo que no acepta gastarse a la ligera.",
      gift: "Un fuego silencioso se enciende en esta área de su vida: a través de ti pasa a ser algo que tratan como sagrado y no como ordinario. El don pide respeto por lo que se guarda en privado — la devoción ofrecida purifica; la devoción exigida se convierte en jaula.",
    },
    Eros: {
      name: "Eros",
      verb: "enciende",
      principle: "Eros es el asteroide del deseo del alma — el impulso erótico que arrastra hacia lo que de verdad se quiere, y el hambre que está debajo del hambre.",
      gift: "El deseo llega a través de ti en esta parte de su vida, a menudo más nítido y preciso de lo que esperaban, y puede levantar todo el ámbito a una luz vívida. Trátalo con honestidad — Eros despierta lo que una persona desea de verdad, y el deseo con el que se juega deja la casa chamuscada.",
    },
    Industria: {
      name: "Industria",
      verb: "edifica",
      principle: "Industria es el asteroide de la vocación — el trabajo devoto, el oficio que uno está llamado a construir y el esfuerzo ofrecido como forma de amor.",
      gift: "Tu diligencia da a esta área una forma que antes no tenía, y aprenden de ti que el trabajo puede ser una forma de devoción. Cuida que el esmero no se vuelva perfeccionismo — aquí lo que cuenta es construir y seguir construyendo, no terminar.",
    },
    Karma: {
      name: "Karma",
      verb: "marca",
      principle: "Karma es el asteroide de la consecuencia — la balanza de causa y efecto, las deudas que se traen dentro y el patrón que se sigue encontrando hasta comprenderlo.",
      gift: "Lo que han hecho en esta área vuelve a ser mirado, y tú eres a menudo el espejo que lo hace visible. Nada aquí es una condena — el peso está presente para ser entendido y depuesto, no para ser pagado sin fin.",
    },
    Destiny: {
      name: "Destiny",
      verb: "llama a través de",
      principle: "Destiny es el asteroide del propósito — la sensación de que una vida tiene una dirección y el tirón hacia la parte de ella que debe recorrerse.",
      gift: "Aquí sienten el tirón de una dirección mayor, y tu presencia suele volver la llamada difícil de ignorar. Que sea una invitación y no una cita obligada — el destino elegido abre; el destino asignado solo pesa.",
    },
    Amor: {
      name: "Amor",
      verb: "envuelve de amor",
      principle: "Amor es el asteroide del amor del alma — el afecto que reconoce la esencia del otro y el amor que quiere al amado entero más que cómodo.",
      gift: "Aquí son amados de un modo que los ve por completo, y esta área se suaviza bajo esa mirada. Su riesgo es la idealización — un amor que ve el alma debe ver también a la persona humana y corriente que tiene delante.",
    },
    Chiron: {
      name: "Quirón",
      verb: "roza",
      principle: "Quirón es el sanador herido — el punto de una persona que nunca cierra del todo y el don insólito que creció alrededor de esa herida.",
      gift: "Es terreno delicado: tu presencia aquí puede reabrir una herida antigua o darles el primer lugar donde se han sentido de verdad comprendidos, y a menudo las dos cosas a la vez. La sanación les pertenece; tu parte es mantenerte firme mientras ocurre, no ejecutar la cura.",
    },
    Fortuna: {
      name: "Fortuna",
      verb: "hace girar",
      principle: "Fortuna es el asteroide de la suerte — la rueda de la fortuna y los ciclos, y la ecuanimidad con la que se cabalga lo que no se puede controlar.",
      gift: "Las puertas se abren en esta área de su vida a través de ti, a veces sin esfuerzo ni explicación, y su relación con la suerte se forma por lo que te ven hacer con la tuya. Que la facilidad siga siendo honesta — la fortuna celebrada y compartida crece; la fortuna agarrada se agota.",
    },
    Valentine: {
      name: "Valentine",
      verb: "alimenta",
      principle: "Valentine es el asteroide del amor desinteresado — la devoción que da sin contar y el límite en el que el don se convierte en borrado de uno mismo.",
      gift: "Aquí reciben un amor que no pide nada a cambio, y es quizá lo más sanador de todo el ámbito. Sostén la línea antes del borrado de uno mismo — el don sigue entero solo si sigue entero quien lo da.",
    },
    Atlas: {
      name: "Atlas",
      verb: "sostiene",
      principle: "Atlas es el asteroide de la resistencia — la carga que se lleva, la fuerza construida al llevarla y la pregunta de si ese peso era realmente tuyo para tomarlo.",
      gift: "Estabilizas lo que venían sosteniendo solos, y esta parte de la vida se vuelve soportable como no lo era desde hacía tiempo. Mira bien qué te ofreces a cargar — la fuerza se vuelve jaula cuando el peso nunca se deja en el suelo.",
    },
    SouthNode: {
      name: "Nodo Sur",
      verb: "resuena en",
      principle: "El Nodo Sur es el pasado kármico — los dones ya dominados, el patrón al que se vuelve y la comodidad que parece hogar porque es antigua.",
      gift: "Esta área se recuerda a través de ti más que se descubre, y la vieja habilidad y el viejo hábito llegan juntos. Que lo familiar sea un fundamento y no un lugar de descanso — el pasado es donde son fuertes, no donde están destinados a quedarse.",
    },
  },
};

const TABLES = { en: EN, it: IT, es: ES };

/**
 * A full interpretation for an asteroid or sensitive point falling into the
 * other person's house. Returns null when the body has no entry here (the ten
 * planets and the points already covered in synastryInterpretations.js).
 */
export function interpretAsteroidOverlay(overlay, direction = "youToThem", lang = "en") {
  const table = TABLES[lang] || EN;
  const body = table.bodies[overlay.planet];
  const realm = table.realms[overlay.house];
  if (!body || !realm) return null;
  const youToThem = direction === "youToThem";
  const head = table.open(
    table.subject(youToThem, body),
    body.name,
    body.verb,
    table.possessor(youToThem),
    overlay.house,
    realm
  );
  return `${head} ${body.principle} ${body.gift}`;
}