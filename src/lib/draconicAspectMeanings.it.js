// Italian translations for the Draconic aspect interpretations.
// Mirrors the structure of draconicAspectMeanings.js so explainDraconicAspect
// can branch on language without duplicating the composition logic.

export const ASPECT_TYPE_MEANINGS_IT = {
  conjunction: { label: "Congiunzione", glyph: "☌" },
  opposition: { label: "Opposizione", glyph: "☍" },
  trine: { label: "Trigono", glyph: "△" },
  square: { label: "Quadrato", glyph: "□" },
  sextile: { label: "Sestile", glyph: "⚹" },
};

export const DRACONIC_BODY_IT = {
  Sun: "la scintilla eterna dell'anima — la luce che portavi prima di questa vita e porterai dopo",
  Moon: "il corpo di memoria dell'anima — l'impronta emotiva di vite già vissute, la nostalgia che l'anima ricorda",
  Mercury: "la voce dell'anima attraverso le vite — come l'essenza ha imparato a nominare ciò che ha vissuto",
  Venus: "il modo di amare dell'anima — l'amore che trascende un solo corpo, i valori che l'essenza custodisce",
  Mars: "la volontà e il coraggio dell'anima — la spinta che ha condotto l'essenza attraverso molte soglie",
  Jupiter: "la fede e il senso dell'anima — la saggezza raccolta nel lungo cammino",
  Saturn: "il lavoro incompiuto dell'anima — le strutture, i debiti e le discipline che l'essenza ha scelto di portare",
  Uranus: "il fulmine dell'anima — i risvegli improvvisi che hanno infranto le vecchie forme attraverso le vite",
  Neptune: "il sogno dell'anima — la nostalgia di dissolversi nella fonte, la memoria mistica dell'unità",
  Pluto: "la morte e rinascita dell'anima — le trasformazioni profonde che hanno riforgiato l'essenza ancora e ancora",
  NorthNode: "la vera direzione dell'anima — la lezione verso cui l'essenza tende, ora ancorata a 0° Ariete, il punto di origine",
  Vertex: "la porta del destino dell'anima — dove il destino è giunto ripetutamente inaspettato lungo il cammino",
  Ascendant: "la soglia scelta dall'anima — il modo in cui l'essenza ha scelto di entrare in questa vita",
  Descendant: "lo specchio dell'anima — i legami che l'essenza è venuta a incontrare e da cui farsi incontrare",
  Midheaven: "la vocazione dell'anima — l'opera che l'essenza si è impegnata a offrire al mondo",
  IC: "la radice dell'anima — la fondazione intima, la memoria ancestrale sotto questa vita",
};

export const DRACONIC_GEOMETRY_IT = {
  conjunction: "Nel tema Draconico, una congiunzione fonde due forze dell'anima in un'unica corrente — si muovono insieme, inseparabili, come un solo filo dell'essenza.",
  opposition: "Nel tema Draconico, un'opposizione è una tensione dell'anima portata attraverso le vite — due correnti che si completano e si sfidano, un equilibrio che l'essenza sta ancora imparando a reggere.",
  trine: "Nel tema Draconico, un trigono è un dono che l'anima ha già guadagnato — un'armonia che scorre senza sforzo, una grazia portata avanti dal lavoro fatto prima.",
  square: "Nel tema Draconico, un quadrato è un nodo karmico — una tensione che l'anima ha scelto di sciogliere, l'attrito in cui la crescita si forgia.",
  sextile: "Nel tema Draconico, un sestile è un dono sommesso dell'anima — un'occasione che chiede di essere colta, un invito gentile dal passato dell'essenza stessa.",
};

const KEY_IT = {
  "Sun|Moon": [
    "La luce e la memoria dell'anima si muovono come una sola — la tua essenza sa ciò che sente e sente ciò che sa. Attraverso le vite, la scintilla e la nostalgia non sono mai state separate.",
    "La scintilla dell'anima tira contro la sua stessa memoria — una tensione tra la luce che porti e l'impronta emotiva con cui sei entrato. La lezione è lasciare che ciascuna informi l'altra senza che una inghiotta l'altra.",
    "Un dono guadagnato tempo fa: la luce e la memoria della tua essenza scorrono insieme in grazia. Sei entrato già intero, sotto questo aspetto.",
    "Un nodo karmico tra chi l'anima sa di essere e ciò che ricorda di aver bisogno. L'attrito è il lavoro — l'integrazione è la ricompensa.",
    "Un invito sommesso a lasciare che la luce dell'anima riscaldi la sua stessa memoria, a lasciare che l'essenza ricordi perché ha scelto di brillare.",
  ],
  "Sun|Venus": [
    "Il nucleo dell'anima e il suo modo di amare sono un'unica corrente — la tua essenza ama mentre brilla e brilla mentre ama. Il cuore e l'identità non sono mai stati separati nel disegno dell'anima.",
    "La scintilla dell'anima tira contro la sua nostalgia di bellezza e unione — una tensione tra essere e amare che l'essenza sta imparando a reggere.",
    "Un dono dell'anima: la luce e l'amore della tua essenza scorrono in grazia naturale. L'amore è entrato con facilità, un'armonia che l'anima già si fida.",
    "Un nodo karmico tra chi l'anima è e ciò che ama. L'attrito chiede all'essenza di affinare il suo amore attraverso la sua verità.",
    "Un invito gentile a lasciare che l'amore e la luce dell'anima si riconoscano, a lasciare che la bellezza serva il vero scopo dell'essenza.",
  ],
  "Sun|Saturn": [
    "La scintilla dell'anima e il suo peso scelto si muovono insieme — la tua essenza porta un fardello che ha accettato di sostenere, e la luce e il carico sono una cosa sola. Questa è la disciplina dell'anima, scelta prima di questa vita.",
    "La luce dell'anima tira contro la sua stessa struttura — una tensione tra la libertà dell'essenza e i limiti in cui è venuta a operare.",
    "Un dono guadagnato attraverso molte vite: la luce e la disciplina della tua essenza si sostengono a vicenda in grazia. La struttura regge senza oscurare la scintilla.",
    "Un nodo karmico tra la vitalità dell'anima e il fardello che porta. L'attrito è la lezione — l'essenza sta imparando che il peso si può portare senza spegnere la luce.",
    "Un invito sommesso a lasciare che la disciplina dell'anima serva la sua luce, a lasciare che la struttura scelta dall'essenza diventi un vaso anziché una gabbia.",
  ],
  "Sun|NorthNode": [
    "La luce dell'anima posa sulla sua vera direzione — la scintilla e il cammino karmico della tua essenza sono una cosa sola. Sei entrato già orientato verso la lezione; l'identità serve la direzione.",
    "La scintilla dell'anima tira contro la sua stessa evoluzione — una tensione tra chi l'essenza è stata e chi sta diventando. Il vecchio sé e la nuova direzione si fronteggiano.",
    "Un dono profondo: la luce della tua essenza scorre in grazia verso il suo scopo animico. Il cammino sembra illuminato dall'interno.",
    "Un nodo karmico tra l'identità dell'anima e la sua direzione. L'attrito è il lavoro del diventare — l'essenza sta imparando a lasciare che il vecchio sé sia rimodellato dal nuovo cammino.",
    "Un invito gentile a lasciare che la scintilla dell'anima illumini la sua stessa direzione, a lasciare che l'essenza scelga la sua evoluzione consapevolmente.",
  ],
  "Moon|Venus": [
    "La memoria dell'anima e il suo modo di amare sono un'unica corrente — la tua essenza ama dalla profondità di ciò che ricorda. La nostalgia del cuore e l'impronta dell'anima si muovono insieme.",
    "La memoria dell'anima tira contro la sua nostalgia di bellezza — una tensione tra ciò che l'essenza ricorda di aver bisogno e ciò che cerca nell'amore.",
    "Un dono dell'anima: la memoria emotiva e l'amore della tua essenza scorrono in armonia naturale. La tenerezza è entrata con facilità.",
    "Un nodo karmico tra le vecchie ferite dell'anima e la sua capacità di amare. L'attrito chiede all'essenza di amare attraverso la memoria, non attorno ad essa.",
    "Un invito sommesso a lasciare che l'amore dell'anima addolcisca la sua stessa memoria, a lasciare che la bellezza consoli ciò che l'essenza ricorda.",
  ],
  "Moon|Saturn": [
    "La memoria dell'anima e il suo peso scelto si muovono insieme — la tua essenza porta un fardello emotivo che ha accettato di sostenere. La nostalgia e il limite sono un solo filo.",
    "La memoria dell'anima tira contro la sua stessa struttura — una tensione tra ciò che l'essenza sente e la disciplina che è venuta a imparare.",
    "Un dono guadagnato attraverso vite dure: la memoria emotiva e la disciplina della tua essenza si sostengono a vicenda. La struttura regge il sentimento senza schiacciarlo.",
    "Un nodo karmico tra i vecchi bisogni dell'anima e la responsabilità che porta. L'attrito è la lezione — l'essenza sta imparando che i sentimenti possono essere onorati dentro la struttura.",
    "Un invito gentile a lasciare che la disciplina dell'anima protegga la sua memoria, a lasciare che il fardello diventi un contenitore anziché un muro.",
  ],
  "Moon|NorthNode": [
    "La memoria dell'anima posa sulla sua vera direzione — l'impronta emotiva e il cammino karmico della tua essenza sono una cosa sola. Sei entrato già sentendo verso la lezione.",
    "La memoria dell'anima tira contro la sua stessa evoluzione — una tensione tra ciò che l'essenza ricorda di essere e chi sta diventando. Il vecchio sentimento e la nuova direzione si fronteggiano.",
    "Un dono profondo: la memoria della tua essenza scorre in grazia verso il suo scopo animico. Il cammino sembra emotivamente familiare e giusto.",
    "Un nodo karmico tra i vecchi schemi emotivi dell'anima e la sua direzione. L'attrito è il lavoro di lasciare che il sentimento evolva con il cammino.",
    "Un invito gentile a lasciare che la memoria dell'anima informi la sua direzione, a lasciare che l'essenza senta la sua via verso la lezione.",
  ],
  "Venus|Mars": [
    "L'amore e la volontà dell'anima sono un'unica corrente — la tua essenza insegue ciò che ama e ama ciò che insegue. Desiderio e valore non sono mai stati separati nel disegno dell'anima.",
    "L'amore dell'anima tira contro la sua spinta — una tensione tra ciò che l'essenza apprezza e ciò che vuole conquistare. La lezione è l'equilibrio tra ricevere e inseguire.",
    "Un dono dell'anima: l'amore e la volontà della tua essenza scorrono in armonia naturale. Passione e tenerezza si sostengono a vicenda.",
    "Un nodo karmico tra il modo di amare e il modo di affermarsi dell'anima. L'attrito chiede all'essenza di lasciare che il desiderio serva l'amore, non lo sovrasti.",
    "Un invito gentile a lasciare che la volontà e l'amore dell'anima si riconoscano, a lasciare che passione e tenerezza si muovano insieme.",
  ],
  "Mars|Saturn": [
    "La volontà dell'anima e il suo peso scelto si muovono insieme — la spinta della tua essenza è modellata dalla disciplina che ha accettato di portare. Il fuoco e la struttura sono un solo filo.",
    "La spinta dell'anima tira contro i suoi stessi limiti — una tensione tra ciò che l'essenza vuole fare e ciò che è venuta a fare con cura.",
    "Un dono guadagnato attraverso vite dure: la volontà e la disciplina della tua essenza si sostengono a vicenda. Il fuoco arde costante dentro la struttura.",
    "Un nodo karmico tra l'assertione dell'anima e la sua responsabilità. L'attrito è la lezione — l'essenza sta imparando che il coraggio può vivere dentro la pazienza.",
    "Un invito gentile a lasciare che la disciplina dell'anima diriga il suo fuoco, a lasciare che la struttura diventi un canale anziché una diga.",
  ],
  "Jupiter|Saturn": [
    "La fede dell'anima e la sua struttura scelta si muovono insieme — la crescita della tua essenza è modellata dalla disciplina che porta. Espansione e limite sono un solo filo.",
    "La fede dell'anima tira contro i suoi stessi limiti — una tensione tra ciò che l'essenza crede possibile e ciò che è venuta a costruire con cura.",
    "Un dono guadagnato attraverso le vite: la fede e la disciplina della tua essenza si sostengono a vicenda. La crescita è costante e radicata.",
    "Un nodo karmico tra la speranza dell'anima e la sua responsabilità. L'attrito chiede all'essenza di costruire la sua fede in forma.",
    "Un invito gentile a lasciare che la struttura dell'anima regga la sua fede, a lasciare che la disciplina diventi un vaso per l'espansione.",
  ],
  "Saturn|NorthNode": [
    "Il peso scelto dall'anima posa sulla sua vera direzione — la disciplina e il cammino karmico della tua essenza sono una cosa sola. Il lavoro che sei venuto a fare è il cammino stesso.",
    "La struttura dell'anima tira contro la sua stessa evoluzione — una tensione tra i limiti che l'essenza ha scelto e la crescita che ricerca.",
    "Un dono profondo: la disciplina della tua essenza scorre in grazia verso il suo scopo animico. Il lavoro sembra significativo e diretto.",
    "Un nodo karmico tra le vecchie responsabilità dell'anima e la sua nuova direzione. L'attrito è il lavoro di lasciare che la struttura serva il diventare.",
    "Un invito gentile a lasciare che la disciplina dell'anima segua la sua direzione, a lasciare che il fardello diventi il cammino anziché bloccarlo.",
  ],
  "Sun|Vertex": [
    "La scintilla dell'anima posa alla sua porta del destino — la luce della tua essenza e i suoi incontri destinati sono una cosa sola. Il destino arriva attraverso chi sei più veramente.",
    "La scintilla dell'anima tira contro il suo stesso destino — una tensione tra la volontà dell'essenza e gli incontri che non può controllare.",
    "Un dono del destino: la luce della tua essenza scorre in grazia verso i suoi incontri fatati. Le persone giuste arrivano attraverso il tuo sé più vero.",
    "Un nodo karmico tra l'identità dell'anima e il suo destino. L'attrito chiede all'essenza di incontrare il destino come se stessa, non come chi finge di essere.",
    "Un invito gentile a lasciare che la luce dell'anima apra la sua porta del destino, a lasciare che l'essenza sia trovata da ciò che veramente è.",
  ],
  "Moon|Vertex": [
    "La memoria dell'anima posa alla sua porta del destino — l'impronta emotiva della tua essenza e i suoi incontri destinati sono una cosa sola. Il destino arriva attraverso ciò che ricordi di aver sentito.",
    "La memoria dell'anima tira contro il suo stesso destino — una tensione tra ciò che l'essenza ricorda di aver bisogno e gli incontri che non può controllare.",
    "Un dono del destino: la memoria della tua essenza scorre in grazia verso i suoi incontri fatati. I legami giusti arrivano attraverso ciò che la tua anima già conosce.",
    "Un nodo karmico tra i vecchi sentimenti dell'anima e il suo destino. L'attrito chiede all'essenza di incontrare il destino con il cuore aperto, non difeso.",
    "Un invito gentile a lasciare che la memoria dell'anima apra la sua porta del destino, a lasciare che l'essenza sia incontrata attraverso ciò che veramente sente.",
  ],
  "Venus|NorthNode": [
    "L'amore dell'anima posa sulla sua vera direzione — il modo di amare della tua essenza e il suo cammino karmico sono una cosa sola. Sei entrato già amando verso la lezione.",
    "L'amore dell'anima tira contro la sua stessa evoluzione — una tensione tra ciò che l'essenza ha apprezzato e chi sta diventando nell'amore.",
    "Un dono profondo: l'amore della tua essenza scorre in grazia verso il suo scopo animico. Il cammino dell'amore sembra naturale e giusto.",
    "Un nodo karmico tra i vecchi valori dell'anima e la sua nuova direzione. L'attrito chiede all'essenza di lasciare che l'amore evolva con il cammino.",
    "Un invito gentile a lasciare che l'amore dell'anima segua la sua direzione, a lasciare che l'essenza ami la sua via verso la lezione.",
  ],
  "Sun|Ascendant": [
    "La scintilla dell'anima e la sua soglia scelta sono una cosa sola — la tua essenza è entrata in questa vita già brillando nel modo che intendeva. L'identità e l'ingresso si allineano.",
    "La scintilla dell'anima tira contro la sua stessa maschera — una tensione tra chi l'essenza veramente è e come ha scelto di entrare in questa vita.",
    "Un dono d'incarnazione: la luce e l'ingresso scelto della tua essenza scorrono in grazia. Sei entrato già visto per come sei.",
    "Un nodo karmico tra l'identità dell'anima e la sua soglia scelta. L'attrito chiede all'essenza di entrare come se stessa, non come compromesso.",
    "Un invito gentile a lasciare che la luce dell'anima brilli attraverso la sua soglia scelta, a lasciare che l'essenza sia incontrata per come veramente è.",
  ],
  "Moon|Ascendant": [
    "La memoria dell'anima e la sua soglia scelta sono una cosa sola — la tua essenza è entrata in questa vita già sentendo nel modo che intendeva. L'impronta emotiva e l'ingresso si allineano.",
    "La memoria dell'anima tira contro la sua stessa maschera — una tensione tra ciò che l'essenza ricorda di sentire e come ha scelto di entrare.",
    "Un dono d'incarnazione: la memoria e l'ingresso scelto della tua essenza scorrono in grazia. Sei entrato già sentendoti a casa nella soglia.",
    "Un nodo karmico tra i vecchi sentimenti dell'anima e la sua soglia scelta. L'attrito chiede all'essenza di entrare con i suoi veri sentimenti, non con una facciata.",
    "Un invito gentile a lasciare che la memoria dell'anima addolcisca la sua soglia scelta, a lasciare che l'essenza entri attraverso ciò che veramente sente.",
  ],
  "Sun|Midheaven": [
    "La scintilla dell'anima e la sua vocazione sono una cosa sola — la luce della tua essenza e l'opera che si è impegnata a offrire si allineano. L'identità serve la vocazione.",
    "La scintilla dell'anima tira contro la sua stessa vocazione — una tensione tra chi l'essenza è e ciò che è venuta a fare nel mondo.",
    "Un dono d'incarnazione: la luce e la vocazione della tua essenza scorrono in grazia. Sei entrato già orientato verso l'opera della tua vita.",
    "Un nodo karmico tra l'identità dell'anima e la sua vocazione. L'attrito chiede all'essenza di lasciare che l'opera esprima il vero sé.",
    "Un invito gentile a lasciare che la luce dell'anima illumini la sua vocazione, a lasciare che l'essenza offra chi veramente è al mondo.",
  ],
  "Moon|Midheaven": [
    "La memoria dell'anima e la sua vocazione sono una cosa sola — l'impronta emotiva della tua essenza e l'opera che si è impegnata a offrire si allineano. Il sentimento serve la vocazione.",
    "La memoria dell'anima tira contro la sua stessa vocazione — una tensione tra ciò che l'essenza ricorda di aver bisogno e ciò che è venuta a fare.",
    "Un dono d'incarnazione: la memoria e la vocazione della tua essenza scorrono in grazia. Sei entrato già sentendo verso l'opera della tua vita.",
    "Un nodo karmico tra i vecchi sentimenti dell'anima e la sua vocazione. L'attrito chiede all'essenza di lasciare che l'opera porti il vero sentimento.",
    "Un invito gentile a lasciare che la memoria dell'anima informi la sua vocazione, a lasciare che l'essenza senta la sua via verso l'opera della sua vita.",
  ],
  "NorthNode|Vertex": [
    "La vera direzione dell'anima posa alla sua porta del destino — il cammino karmico della tua essenza e i suoi incontri destinati sono una cosa sola. Il destino arriva lungo la lezione.",
    "La direzione dell'anima tira contro il suo stesso destino — una tensione tra il cammino che l'essenza ha scelto e gli incontri che non può controllare.",
    "Un dono profondo: la direzione della tua essenza scorre in grazia verso i suoi incontri fatati. Le persone giuste arrivano lungo il cammino.",
    "Un nodo karmico tra il cammino dell'anima e il suo destino. L'attrito chiede all'essenza di incontrare il destino sul cammino, non al suo posto.",
    "Un invito gentile a lasciare che la direzione dell'anima apra la sua porta del destino, a lasciare che l'essenza sia trovata lungo la lezione.",
  ],
  "Venus|Vertex": [
    "L'amore dell'anima posa alla sua porta del destino — il modo di amare della tua essenza e i suoi incontri destinati sono una cosa sola. Il destino arriva attraverso i legami che l'anima è venuta a incontrare.",
    "L'amore dell'anima tira contro il suo stesso destino — una tensione tra ciò che l'essenza cerca nell'amore e gli incontri che non può controllare.",
    "Un dono del destino: l'amore della tua essenza scorre in grazia verso i suoi incontri fatati. I legami giusti arrivano attraverso ciò che l'anima già ama.",
    "Un nodo karmico tra i vecchi schemi d'amore dell'anima e il suo destino. L'attrito chiede all'essenza di incontrare il destino con il cuore aperto.",
    "Un invito gentile a lasciare che l'amore dell'anima apra la sua porta del destino, a lasciare che l'essenza sia incontrata attraverso ciò che veramente apprezza.",
  ],
  "Mars|NorthNode": [
    "La volontà dell'anima posa sulla sua vera direzione — la spinta e il cammino karmico della tua essenza sono una cosa sola. Sei entrato già spingendo verso la lezione.",
    "La volontà dell'anima tira contro la sua stessa evoluzione — una tensione tra come l'essenza si è affermata e chi sta diventando.",
    "Un dono profondo: la volontà della tua essenza scorre in grazia verso il suo scopo animico. Il cammino sembra energizzato e giusto.",
    "Un nodo karmico tra la vecchia assertività dell'anima e la sua nuova direzione. L'attrito chiede all'essenza di lasciare che la volontà serva il diventare.",
    "Un invito gentile a lasciare che la spinta dell'anima segua la sua direzione, a lasciare che l'essenza agisca la sua via verso la lezione.",
  ],
  "Mercury|NorthNode": [
    "La voce dell'anima posa sulla sua vera direzione — il modo di nominare della tua essenza e il suo cammino karmico sono una cosa sola. Sei entrato già parlando verso la lezione.",
    "La voce dell'anima tira contro la sua stessa evoluzione — una tensione tra come l'essenza ha pensato e chi sta diventando.",
    "Un dono profondo: la voce della tua essenza scorre in grazia verso il suo scopo animico. Il cammino sembra chiaro e articolato.",
    "Un nodo karmico tra il vecchio pensiero dell'anima e la sua nuova direzione. L'attrito chiede all'essenza di lasciare che le parole servano il diventare.",
    "Un invito gentile a lasciare che la voce dell'anima segua la sua direzione, a lasciare che l'essenza parli la sua via verso la lezione.",
  ],
  "Jupiter|NorthNode": [
    "La fede dell'anima posa sulla sua vera direzione — il senso della tua essenza e il suo cammino karmico sono una cosa sola. Sei entrato già credendo verso la lezione.",
    "La fede dell'anima tira contro la sua stessa evoluzione — una tensione tra ciò che l'essenza ha creduto e chi sta diventando.",
    "Un dono profondo: la fede della tua essenza scorre in grazia verso il suo scopo animico. Il cammino sembra significativo e sostenuto.",
    "Un nodo karmico tra le vecchie credenze dell'anima e la sua nuova direzione. L'attrito chiede all'essenza di lasciare che il senso evolva con il cammino.",
    "Un invito gentile a lasciare che la fede dell'anima segua la sua direzione, a lasciare che l'essenza si fidi della sua via verso la lezione.",
  ],
};

const ASPECT_ORDER = ["conjunction", "opposition", "trine", "square", "sextile"];

export function explainDraconicAspectIT({ planetA, planetB, aspect }) {
  const index = ASPECT_ORDER.indexOf(aspect);
  const key = `${planetA}|${planetB}`;
  const reverse = `${planetB}|${planetA}`;
  const readings = KEY_IT[key] || KEY_IT[reverse];

  if (index >= 0 && readings && readings[index]) {
    return readings[index];
  }

  const bodyA = DRACONIC_BODY_IT[planetA] || planetA;
  const bodyB = DRACONIC_BODY_IT[planetB] || planetB;
  const geometry = DRACONIC_GEOMETRY_IT[aspect] || "";

  if (index < 0 || !geometry) {
    return `Nel tema Draconico, ${planetA} e ${planetB} si incontrano in una geometria che l'anima custodisce in silenzio. Questa combinazione appartiene al libro dei motivi privati dell'essenza.`;
  }

  const weavers = [
    `Qui, ${bodyA} e ${bodyB} si fondono in un'unica corrente animica. ${geometry} Insieme formano un filo della tua essenza che si muove come uno solo attraverso questa vita.`,
    `Qui, ${bodyA} sta di fronte a ${bodyB}. ${geometry} L'anima sta imparando a reggere entrambe le correnti in una volta, a lasciare che ciascuna completi l'altra.`,
    `Qui, ${bodyA} e ${bodyB} scorrono in armonia guadagnata. ${geometry} È una grazia che l'anima già si fida, un dono portato avanti dal lavoro fatto prima.`,
    `Qui, ${bodyA} incontra ${bodyB} in attrito. ${geometry} È un nodo karmico che l'essenza ha scelto di sciogliere, il luogo in cui la crescita dell'anima si forgia.`,
    `Qui, ${bodyA} raggiunge gentilmente ${bodyB}. ${geometry} L'anima è invitata a raccogliere questo dono sommesso e a lasciare che le due correnti si sostengano a vicenda.`,
  ];
  return weavers[index];
}