// Italian translations for the Draconic aspect interpretations.
// Mirrors the structure of draconicAspectMeanings.js so explainDraconicAspect
// can branch on language without duplicating the composition logic.
import { SUPPLEMENT_PLANETS_IT } from "@/lib/draconicAspects/supplementPlanets.it";
import { SUPPLEMENT_ANGLES_IT } from "@/lib/draconicAspects/supplementAngles.it";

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
  Pallas: "la saggezza strategica dell'anima — il riconoscimento dei modelli e l'intelligenza creativa portata attraverso le vite",
  Juno: "i contratti sacri dell'anima — i modelli di impegno e i legami di partnership tessuti attraverso molte vite",
  Amor: "la capacità dell'anima di amare incondizionatamente — l'amore che trascende l'ego e le circostanze",
  Destinn: "il destino dell'anima — gli eventi fatati e i punti di svolta pre-pianificati scritti nel cammino",
  Valentine: "la devozione romantica dell'anima — l'impegno più profondo del cuore e l'amore per cui vale sacrificarsi",
  Karma: "il libro mastro karmico dell'anima — i debiti e i crediti, la causa e l'effetto tessuti in ogni scelta",
  Aura: "l'atmosfera dell'anima — il campo energetico che l'essenza porta attraverso le vite, la vibrazione che emana prima di parlare o agire, la sensazione che lascia in ogni stanza in cui è entrata",
};

export const DRACONIC_GEOMETRY_IT = {
  conjunction: "Nel tema Draconico, una congiunzione fonde due forze dell'anima in un'unica corrente — si muovono insieme, inseparabili, come un solo filo dell'essenza.",
  opposition: "Nel tema Draconico, un'opposizione è una tensione dell'anima portata attraverso le vite — due correnti che si completano e si sfidano, un equilibrio che l'essenza sta ancora imparando a reggere.",
  trine: "Nel tema Draconico, un trigono è un dono che l'anima ha già guadagnato — un'armonia che scorre senza sforzo, una grazia portata avanti dal lavoro fatto prima.",
  square: "Nel tema Draconico, un quadrato è un nodo karmico — una tensione che l'anima ha scelto di sciogliere, l'attrito in cui la crescita si forgia.",
  sextile: "Nel tema Draconico, un sestile è un dono sommesso dell'anima — un'occasione che chiede di essere colta, un invito gentile dal passato dell'essenza stessa.",
};

const KEY_IT = {
  ...SUPPLEMENT_PLANETS_IT,
  ...SUPPLEMENT_ANGLES_IT,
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
    "Nel tema draconico, Venere è il modo di amare dell'anima — l'amore che trascende un solo corpo, i valori e gli affetti che l'essenza custodisce — e il Nodo Nord è la vera direzione dell'anima, la lezione verso cui l'essenza tende in questa vita. Quando questi due sono congiunti, la tua capacità di amare e il tuo cammino karmico sono fusi a livello animico: sei entrato in questa vita già amando verso il tuo scopo, e il tuo modo di relazionarti è inseparabile da dove la tua anima sta andando. Questa è una delle posizioni draconiche più significative perché Venere descrive ciò che l'anima valorizza e come si connette, e il Nodo Nord descrive ciò che l'anima è venuta a imparare — quando sono congiunti, la lezione e l'amore sono la stessa cosa. In termini pratici, le tue relazioni non sono separate dalla tua crescita; sono il veicolo per essa. Probabilmente scopri che le persone che ami e i valori che custodisci indicano naturalmente il tuo limite evolutivo — amare bene e crescere non sono due attività diverse ma una sola. Attraverso le vite, l'anima ha allineato il suo cuore con la sua direzione, e si vede in quanto naturalmente i tuoi affetti sostengono il tuo divenire. Il lavoro è fidarsi di questa fusione e lasciare che il tuo amore ti guidi verso la lezione piuttosto che usarlo come rifugio dalla crescita. Un esempio concreto: puoi essere attratto da partner e percorsi creativi che ti realizzano e allo stesso tempo ti sfidano a diventare più di chi sei destinato a essere — quella coerenza tra ciò che ami e dove stai andando è il dono di questo aspetto, e va onorata piuttosto che messa in dubbio.",
    "Nel tema draconico, Venere è il modo di amare dell'anima e il Nodo Nord è la vera direzione dell'anima. Quando questi due sono in opposizione, la tua essenza porta una tensione lifelong tra ciò che ami e valorizzi — gli affetti e i modelli relazionali che la tua anima ricorda — e il cammino karmico che sei chiamato a percorrere in questa vita. Questa è una posizione profondamente significativa perché mette l'eredità del tuo cuore direttamente di fronte alla tua evoluzione animica, e l'attrazione tra i due è magnetica e lifelong. Puoi sentire che i tuoi vecchi modelli d'amore — i tipi di relazioni e valori che ti sembrano familiari e sicuri — ti allontanano dalla crescita che la tua anima richiede, mentre la tua direzione karmica ti chiede di amare in modi che ti sembrano poco familiari e scomodi. Un esempio concreto: sei attratto da un certo tipo di partner o dinamica relazionale perché riecheggia ciò che la tua anima già conosce, ma il tuo Nodo Nord ti chiede di sviluppare un modo completamente diverso di relazionarti — forse passando dalla dipendenza all'autonomia, dal compiacere all'autenticità, o dalla sicurezza alla vulnerabilità — e i due non si accordano facilmente. La lezione, portata attraverso le vite, non è abbandonare la tua natura amorosa ma lasciarla evolvere con il tuo cammino: lasciare che il vecchio amore informi la nuova direzione piuttosto che bloccarla, lasciare che i tuoi valori crescano con il tuo scopo piuttosto che restare congelati in ciò che è familiare. L'opposizione è il curricolo di imparare che il vero amore include la vera crescita — l'anima sta imparando che amare bene ed evolvere non sono opposti ma compagni, e la ricompensa è un modo di amare che è insieme profondamente sentito e profondamente vivo.",
    "Nel tema draconico, Venere è il modo di amare dell'anima e il Nodo Nord è la vera direzione dell'anima. Quando questi due sono in trigono, la tua essenza è entrata in questa vita con un dono profondo guadagnato attraverso molte vite di allineamento tra cuore e scopo: la tua capacità di amare e il tuo cammino karmico scorrono insieme in armonia naturale, e il tuo modo di relazionarti sostiene naturalmente la direzione in cui la tua anima sta crescendo. Questa è una delle posizioni draconiche più graziose perché significa che le tue relazioni, i tuoi valori e il tuo senso estetico sono già orientati verso la tua lezione evolutiva — non devi scegliere tra seguire il tuo cuore e seguire il tuo cammino perché puntano nella stessa direzione. In termini pratici, le persone che ami e le cose che valorizzi ti attraggono naturalmente verso la tua crescita piuttosto che lontano da essa. Probabilmente scopri che quando segui ciò che ami e valorizzi genuinamente, ti ritrovi esattamente dove la tua anima ha bisogno di essere — amare bene ed evolvere non sono due lotte separate ma un'unica corrente senza sforzo. Questa è una grazia portata avanti dal lavoro fatto in vite precedenti, dove l'anima ha imparato a lasciare che il suo cuore servisse la sua direzione. Il dono è che questa coerenza scorre senza sforzo; il lavoro è apprezzarla, fidarsi, e non darla per scontata o lasciare che la paura ti allontani da ciò che ami. Un esempio concreto: le relazioni e gli inseguimenti creativi che ti sembrano più naturali e gioiosi sono anche quelli che ti aiutano a diventare chi sei destinato a essere — quell'allineamento tra il tuo amore e il tuo scopo è il trigono al lavoro, e va fidato piuttosto che dubitato.",
    "Nel tema draconico, Venere è il modo di amare dell'anima — i valori, gli affetti e i modelli relazionali che la tua essenza porta — e il Nodo Nord è la vera direzione dell'anima, la lezione che sei venuto qui a imparare. Quando questi due sono in quadrato, la tua essenza ha scelto questa vita come aula per l'integrazione di amore e crescita: i tuoi vecchi modelli d'amore e la tua direzione karmica sono ad angolo retto, creando un attrito lifelong tra ciò che è confortevole nell'amore e ciò che la tua anima ti chiede di diventare. Questa è una posizione profondamente significativa e impegnativa perché mette l'eredità del tuo cuore in diretta tensione con il tuo limite evolutivo. Puoi sentire che il modo in cui ami naturalmente — le dinamiche relazionali, i valori, le preferenze estetiche che la tua anima ricorda — è in conflitto attivo con la crescita che il tuo Nodo Nord esige. Un esempio concreto: la tua anima ricorda un modello di amore sacrificante o di compiacimento che ti sembra familiare e sicuro, ma la tua direzione karmica ti chiede di imparare l'autostima, i confini e l'espressione autentica, e ogni volta che ricadi nel vecchio modello senti l'attrito di allontanarti dal tuo cammino. Il quadrato non è una punizione ma un curricolo — l'anima ha deliberatamente scelto questa tensione perché l'integrazione è la lezione, e la ricompensa è un modo di amare più consapevole e più evoluto di quanto il vecchio modello o la nuova direzione da soli potrebbero fornire. Il lavoro è smettere di scegliere tra amare alla vecchia maniera e crescere alla nuova, e invece lasciare che il tuo amore evolva con il tuo cammino: praticare un modo di relazionarti che onora sia la storia del tuo cuore sia il futuro della tua anima, dove l'amore diventa il veicolo per la crescita piuttosto che il rifugio da essa.",
    "Nel tema draconico, Venere è il modo di amare dell'anima e il Nodo Nord è la vera direzione dell'anima. Quando questi due sono in sestile, la tua essenza è entrata in questa vita con un dono quieto e accessibile: la tua capacità di amare e il tuo cammino karmico sono in dialogo gentile, e anche se non sono allineati automaticamente come nel trigono, sono disponibili l'uno all'altra quando scegli consapevolmente di impegnarli. Questa è una posizione significativa perché offre una reale opportunità — le tue relazioni e i tuoi valori possono sostenere attivamente la crescita della tua anima, ma non accade automaticamente; devi raccogliere l'invito. In termini pratici, puoi portare il tuo amore in allineamento con il tuo scopo quando scegli consapevolmente di farlo, ma se non fai quella scelta, il tuo cuore e il tuo cammino possono operare su binari separati. Un esempio concreto: prima di entrare in una relazione o impegnarti in un percorso creativo, puoi fermarti e chiederti 'questo sostiene chi sto diventando, o mi tira indietro a chi sono stato?' e il tuo amore sarà informato dalla tua direzione — ma se non fai quella pausa, puoi amare da vecchi modelli che non servono la tua crescita. Il sestile è un invito gentile dal passato della tua stessa anima — un'opportunità di lasciare che il tuo amore segua la tua direzione, di lasciare che il modo in cui ti relazioni diventi un'espressione consapevole del tuo cammino karmico piuttosto che una ripetizione inconscia di vecchi modelli. Il lavoro è portare consapevolmente il tuo cuore e il tuo scopo in dialogo: quando ricordi di verificare se il tuo amore sta servendo la tua crescita, l'allineamento c'è; quando dimentichi, puoi scoprire che le tue relazioni e la tua evoluzione si muovono in direzioni diverse. Questo è un aspetto di supporto — l'armonia tra amore e scopo è disponibile, chiede solo di essere scelta.",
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

  // Ogni coppia che può apparire in un tema Draconico ha una lettura individuale sopra.
  // Questo fallback si attiva solo per un corpo o un tipo di aspetto non riconosciuto.
  return `Nel tema Draconico, ${planetA} e ${planetB} si incontrano in una geometria che l'anima custodisce in silenzio — una combinazione che appartiene al libro dei motivi privati dell'essenza.`;
}