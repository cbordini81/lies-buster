// Letture scritte per i contatti fra lo stesso corpo nei due temi — la tua Luna
// alla sua Luna, il tuo Sole al suo. Sono i contatti più pesanti di una
// sinastria: due nature identiche che si riconoscono, si raddoppiano o si
// scontrano, senza la distanza che rende facile un pianeta diverso.
//
// Chiave: la coppia ordinata; ogni elenco segue congiunzione, opposizione,
// trigono, quadrato, sestile.
export const KARMIC_SAME_BODY_PAIRS = {
  "Sun|Sun": [
    "I vostri Soli stanno uno sopra l'altro: volete le stesse cose, e nessuno dei due distingue più dove finisce un proposito e comincia l'altro. È facilissimo cominciare, e nella stanza non c'è una seconda opinione.",
    "I vostri Soli si fronteggiano sullo stesso asse: lo stesso appetito di vita, preso da lati opposti. Vi riconoscete l'uno nell'altro e litigate su chi dei due sia quello vero.",
    "I vostri Soli sono nello stesso elemento, a tre segni di distanza: i vostri propositi camminano insieme. Nulla va spiegato, e nulla qui vi costringerà a diventare più di ciò che siete già.",
    "I vostri Soli sono in quadrato: la stessa forza, in segni che non possono piegarsi l'uno verso l'altro. Ognuno è certo che l'altro stia sbagliando, e tutti e due state descrivendo voi stessi.",
    "I vostri Soli sono in sestile: i vostri propositi sono compatibili e abbastanza vicini da prestarsi qualcosa. L'aiuto c'è, e uno dei due deve chiederlo.",
  ],
  "Moon|Moon": [
    "Le vostre Lune stanno insieme: vi consolano le stesse cose e vi spaventano le stesse cose. La comprensione è immediata, e lo è anche il modo in cui un umore prende tutta la stanza.",
    "Le vostre Lune si fronteggiano: lo stesso tempo emotivo, sentito da estremità opposte. O vi calmate del tutto, o fate a turno a essere quello che ha bisogno di essere tenuto.",
    "Le vostre Lune sono in trigono: i vostri istinti sono d'accordo senza una parola. È la cosa più facile del legame, e la più facile da smettere di notare.",
    "Le vostre Lune sono in quadrato: avete bisogno della stessa quantità, in modi che continuano a mancarsi. Ognuno è certo che l'altro non ci stia provando, e tutti e due ci state provando nella vostra lingua.",
    "Le vostre Lune sono in sestile: i vostri sentimenti sono abbastanza vicini da tradursi e abbastanza diversi da servire. Qui il conforto si offre, e si prende.",
  ],
  "Mercury|Mercury": [
    "I vostri Mercuri stanno insieme: pensate alla stessa velocità e finite le frasi l'uno dell'altro. Nulla viene spiegato, e nulla viene verificato.",
    "I vostri Mercuri si fronteggiano: la stessa mente che lavora dai due capi della stessa domanda. Vi capite esattamente e continuate a non essere d'accordo su cosa sia stato detto.",
    "I vostri Mercuri sono in trigono: parlate con facilità e intendete le stesse cose con le stesse parole. Una conversazione che non va mai fissata.",
    "I vostri Mercuri sono in quadrato: la stessa prontezza, che discute da premesse diverse. Tutti e due siete precisi, ed è la precisione che fa male.",
    "I vostri Mercuri sono in sestile: le vostre menti sono abbastanza vicine da scambiarsi qualcosa. Uno dice la cosa, l'altro trova la parola.",
  ],
  "Venus|Venus": [
    "Le vostre Venere stanno insieme: amate allo stesso modo, le stesse cose, gli stessi gesti. Il gusto è condiviso, e lo è anche il punto cieco su ciò che nessuno dei due tiene.",
    "Le vostre Venere si fronteggiano: lo stesso affetto, espresso da estremità opposte. Ciò che uno offre come amore, l'altro lo riceve come qualcos'altro.",
    "Le vostre Venere sono in trigono: vi trovate belli nella stessa lingua. Il piacere qui è facile, e facile da dare per scontato.",
    "Le vostre Venere sono in quadrato: volete la stessa quantità d'amore in forme che non si traducono. Ognuno è generoso, e nessuno dei due si sente nutrito.",
    "Le vostre Venere sono in sestile: i vostri gusti si piegano l'uno verso l'altro e fanno spazio. L'affetto passa tra voi senza doverlo chiedere due volte.",
  ],
  "Mars|Mars": [
    "I vostri Marte stanno insieme: volete le stesse cose allo stesso volume. La spinta è doppia, e lo è anche il carattere.",
    "I vostri Marte si fronteggiano: la stessa lite, da angoli opposti. Vi spingete avanti e vi premete i tasti.",
    "I vostri Marte sono in trigono: le vostre spinte vanno nella stessa direzione senza trattativa. Qui le cose si fanno, e nulla viene messo alla prova.",
    "I vostri Marte sono in quadrato: la stessa forza, in direzioni che non cedono. Nessuno indietreggia perché nessuno pensa di aver cominciato.",
    "I vostri Marte sono in sestile: le vostre energie sono abbastanza vicine da lavorare fianco a fianco. Agire insieme è facile; decidere su cosa agire è il lavoro.",
  ],
  "Jupiter|Jupiter": [
    "I vostri Giove stanno insieme: credete nelle stesse cose e crescete nella stessa direzione. La fiducia raddoppia, e raddoppia anche la certezza che nulla vada verificato.",
    "I vostri Giove si fronteggiano: lo stesso appetito di di più, dai due capi del tavolo. Uno si espande, l'altro si sbilancia, e vi scambiate.",
    "I vostri Giove sono in trigono: le vostre fedi sono d'accordo e le vostre generosità si incontrano a metà. La fortuna è condivisa, e la fortuna condivisa si spende facilmente.",
    "I vostri Giove sono in quadrato: volete entrambi di più e non siete d'accordo su cosa sia di più. Ognuno pensa che l'altro stia esagerando, in una valuta diversa.",
    "I vostri Giove sono in sestile: le vostre convinzioni fanno spazio l'una all'altra. La crescita insieme è disponibile, e uno dei due deve nominarla.",
  ],
  "Saturn|Saturn": [
    "I vostri Saturno stanno insieme: le stesse paure, lo stesso senso del dovere, lo stesso orologio. Vi prendete sul serio, e nessuno dei due lascerà correre l'altro.",
    "I vostri Saturno si fronteggiano: lo stesso peso di responsabilità, portato da estremità opposte. Siete l'uno il metro dell'altro, e l'uno il giudice dell'altro.",
    "I vostri Saturno sono in trigono: le vostre discipline si sostengono e il tempo va allo stesso passo. Ciò che costruite insieme tiene, e si costruisce senza dirne una parola.",
    "I vostri Saturno sono in quadrato: due tipi di prudenza che non possono avere ragione entrambi. Ognuno protegge qualcosa che per l'altro non è il punto.",
    "I vostri Saturno sono in sestile: il vostro senso del dovere fa spazio a quello dell'altro. L'impegno qui si offre in piccole dosi pratiche.",
  ],
  "Uranus|Uranus": [
    "I vostri Urano stanno insieme: lo stesso bisogno di libertà, che arriva nello stesso momento. Nulla di questo è ordinario, e nulla resta fermo.",
    "I vostri Urano si fronteggiano: la stessa irrequietezza, che tira in direzioni opposte. Uno va via per primo, e l'altro era già a metà strada.",
    "I vostri Urano sono in trigono: il vostro bisogno di essere diversi fa spazio a quello dell'altro. Qui il cambiamento si condivide invece di arrivare all'improvviso.",
    "I vostri Urano sono in quadrato: lo stesso impulso a rompere, in forme incompatibili. Ognuno è la rottura dell'altro, e nessuno dei due l'aveva previsto.",
    "I vostri Urano sono in sestile: le vostre libertà sono abbastanza vicine da viaggiare insieme. La cosa nuova è più facile da provare se l'altro c'è dentro.",
  ],
  "Neptune|Neptune": [
    "I vostri Nettuno stanno insieme: lo stesso sogno, la stessa sfocatura, la stessa disponibilità a non guardare troppo da vicino. La tenerezza è reale, e lo è anche ciò che accettate di non vedere.",
    "I vostri Nettuno si fronteggiano: lo stesso desiderio, da rive opposte. Ognuno è l'ideale dell'altro, che è una cosa difficile con cui essere sposati.",
    "I vostri Nettuno sono in trigono: i vostri sogni scivolano l'uno nell'altro senza cucitura. Bellissimo, e difficile da distinguere dal vero quando uno dei due ha bisogno che lo sia.",
    "I vostri Nettuno sono in quadrato: la stessa dolcezza, in forme che non possono tenersi. Tutti e due perdonate all'altro qualcosa che l'altro non sa di aver fatto.",
    "I vostri Nettuno sono in sestile: le vostre immaginazioni si piegano l'una verso l'altra. La compassione qui passa facilmente; e così una storia che nessuno ha verificato.",
  ],
  "Pluto|Pluto": [
    "I vostri Plutone stanno insieme: la stessa profondità, la stessa coazione, lo stesso rifiuto di lasciare qualcosa a metà. Nulla di questo è leggero.",
    "I vostri Plutone si fronteggiano: lo stesso potere, incontrato da estremità opposte. Siete l'uno il pari dell'altro e l'uno la prova dell'altro.",
    "I vostri Plutone sono in trigono: le vostre profondità si riconoscono e non hanno bisogno di combattere. Ciò che qui si trasforma, si trasforma con dolcezza.",
    "I vostri Plutone sono in quadrato: due tipi di intensità che non cedono. Nessuno dei due può vincere, e la lotta rifà entrambi.",
    "I vostri Plutone sono in sestile: il vostro potere può passare di mano. Ciò che uno non riesce a guardare, l'altro può tenerlo per un po'.",
  ],
};