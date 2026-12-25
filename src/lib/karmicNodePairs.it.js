// Letture scritte per i contatti con i nodi — quelli di cui è fatta davvero una
// sinastria karmica. Il nodo dice dove il legame sta andando (Nord) o cosa
// portava entrando (Sud); accanto a un pianeta, dice cosa quel pianeta è nella
// storia.
//
// Chiave: la coppia ordinata; ogni elenco segue congiunzione, opposizione,
// trigono, quadrato, sestile.
export const KARMIC_NODE_PAIRS_IT = {
  "Ascendant|NorthNode": [
    "Il tuo Ascendente si posa sul suo Nodo Nord: il modo in cui ti mostri è la direzione che la sua anima stava già camminando. Ti incontra e riconosce una strada che aveva solo sospettato.",
    "Il tuo Ascendente fronteggia il suo Nodo Nord: la maniera che indossi è ciò da cui la sua crescita continua a voltarsi. La stessa spinta lo attira a te e lo spinge a diventare un altro.",
    "Il tuo Ascendente trigona il suo Nodo Nord: la tua presenza rende naturale la sua strada in avanti. Con te si muove verso ciò per cui è venuto senza accorgersi della fatica.",
    "Il tuo Ascendente quadra il suo Nodo Nord: come appari continua a bloccare la direzione in cui cerca di crescere. Irritante, ed è proprio ciò che lo manda per la strada più lunga.",
    "Il tuo Ascendente sestila il suo Nodo Nord: la tua presenza offre alla sua crescita un ingresso facile. Nulla lo impone — la strada è solo più larga quando ci sei.",
  ],
  "Ascendant|SouthNode": [
    "Il tuo Ascendente si posa sul suo Nodo Sud: il modo in cui ti mostri è ciò che lui conosce a memoria. Il legame è immediato e familiare, e gli chiede di non restare.",
    "Il tuo Ascendente fronteggia il suo Nodo Sud: come appari è esattamente ciò che sta lasciando. È attratto da te e diffidente nello stesso respiro.",
    "Il tuo Ascendente trigona il suo Nodo Sud: la tua presenza rende comode le sue vecchie abitudini. Caldo e facile, e può tenerlo dove era.",
    "Il tuo Ascendente quadra il suo Nodo Sud: come ti mostri lo coglie di continuo in un sé antico. Scomodo, ed è ciò che finalmente lo muove.",
    "Il tuo Ascendente sestila il suo Nodo Sud: la tua presenza offre al suo passato un modo gentile di essere posato. Funziona quando uno dei due lascia andare.",
  ],
  "Midheaven|NorthNode": [
    "Il tuo Medio Cielo si posa sul suo Nodo Nord: la vita che stai costruendo è la direzione che la sua anima cammina. Trova il suo scopo nella tua ambizione, e tu la tua vocazione nel suo divenire.",
    "Il tuo Medio Cielo fronteggia il suo Nodo Nord: ciò che stai costruendo è ciò che la sua crescita deve lasciare. Tutto ciò che rappresenti lo tira avanti e non si può trattenere.",
    "Il tuo Medio Cielo trigona il suo Nodo Nord: la tua strada pubblica e la direzione della sua anima sono la stessa strada. Il legame vi porta entrambi verso ciò per cui siete venuti.",
    "Il tuo Medio Cielo quadra il suo Nodo Nord: la tua direzione continua a incrociare la strada che cerca di prendere. Lo costringe a dire ad alta voce qual è la sua.",
    "Il tuo Medio Cielo sestila il suo Nodo Nord: la tua posizione dà alla sua crescita un posto in cui arrivare. È un'offerta, fatta ogni volta che lo includi.",
  ],
  "Midheaven|SouthNode": [
    "Il tuo Medio Cielo si posa sul suo Nodo Sud: la vita che stai costruendo è quella che lui ha già vissuto. Familiare, notevole, e un posto dove non deve fermarsi.",
    "Il tuo Medio Cielo fronteggia il suo Nodo Sud: ciò che stai costruendo è ciò da cui lui sta uscendo. Il legame è tirato all'indietro mentre va avanti.",
    "Il tuo Medio Cielo trigona il suo Nodo Sud: la tua direzione fa sembrare praticabile la sua vecchia vita. Facile, e vi tiene entrambi in una forma già vissuta.",
    "Il tuo Medio Cielo quadra il suo Nodo Sud: la tua ambizione lo rispinge in un ruolo antico. È l'attrito che glielo fa lasciare.",
    "Il tuo Medio Cielo sestila il suo Nodo Sud: la tua posizione offre al suo passato una fine dignitosa. Colta, libera entrambi.",
  ],
  "NorthNode|Sun": [
    "Il tuo Nodo Nord si posa sul suo Sole: lui è la direzione verso cui cammini, e lo sente come una chiamata. Il legame ti chiede di diventare, e ti dà qualcuno verso cui diventarlo.",
    "Il tuo Nodo Nord fronteggia il suo Sole: lui incarna ciò da cui ti stai allontanando, e la spinta è enorme. Amarlo significa lasciare qualcosa dietro.",
    "Il tuo Nodo Nord trigona il suo Sole: stare con lui ti muove avanti senza sforzo. Fa sembrare la tua crescita un ritorno a casa invece di una partenza.",
    "Il tuo Nodo Nord quadra il suo Sole: lui continua a stare esattamente dove devi crescere oltre. Doloroso, e il contatto più maestro del libro.",
    "Il tuo Nodo Nord sestila il suo Sole: lui ti offre una via avanti che non avevi considerato. Disponibile, mai imposta.",
  ],
  "Moon|NorthNode": [
    "La tua Luna si posa sul suo Nodo Nord: il tuo sentire è la direzione che la sua anima cammina. È calmato da ciò che sta anche diventando.",
    "La tua Luna fronteggia il suo Nodo Nord: ciò che ti consola è ciò che la sua crescita deve lasciare. Il legame chiede a uno dei due di soffrire di nostalgia.",
    "La tua Luna trigona il suo Nodo Nord: la tua tenerezza lo porta verso ciò per cui è venuto. Essere accudito da te è già la strada.",
    "La tua Luna quadra il suo Nodo Nord: i tuoi bisogni continuano a inciampare nella direzione che cerca di prendere. Insegna a entrambi a cosa serve davvero il conforto.",
    "La tua Luna sestila il suo Nodo Nord: il tuo sentire offre alla sua crescita una via d'ingresso. Il legame si approfondisce quando uno dei due l'accetta.",
  ],
  "NorthNode|Venus": [
    "Il tuo Nodo Nord si posa sulla sua Venere: ciò che lei ama è esattamente la direzione in cui cammini. Si sente scelta, e un po' fatata, e su una delle due ha ragione.",
    "Il tuo Nodo Nord fronteggia la sua Venere: il suo affetto ti tiene a ciò da cui stai uscendo. Il legame è dolce, e ti chiede di continuare a muoverti.",
    "Il tuo Nodo Nord trigona la sua Venere: il suo amore rende bella la tua strada in avanti. Essere amato da lei non è una distrazione dalla crescita, è la sua forma.",
    "Il tuo Nodo Nord quadra la sua Venere: ciò che lei trova bello continua a tirare contro la tua direzione. Insegna a entrambi a cosa serve l'amore quando non è conforto.",
    "Il tuo Nodo Nord sestila la sua Venere: il suo affetto offre alla tua crescita un modo più gentile. C'è ogni volta che uno dei due lo prende.",
  ],
  "Mars|NorthNode": [
    "Il tuo Marte si posa sul suo Nodo Nord: la tua spinta è la direzione che la sua anima cammina. È provocato a diventare, e non riesce davvero a portartene rancore.",
    "Il tuo Marte fronteggia il suo Nodo Nord: la tua volontà spinge contro la strada che cerca di prendere. Il legame è una contesa che lo muove avanti, che gli piaccia o no.",
    "Il tuo Marte trigona il suo Nodo Nord: la tua energia lo porta lungo la sua strada. Qui le cose si fanno, e il fare è la crescita.",
    "Il tuo Marte quadra il suo Nodo Nord: la tua spinta continua a bloccare la direzione in cui cresce. Il più duro di questi, e costringe entrambi a scegliere.",
    "Il tuo Marte sestila il suo Nodo Nord: la tua energia offre alla sua crescita un modo di muoversi. C'è ogni volta che uno dei due agisce.",
  ],
  "NorthNode|Saturn": [
    "Il tuo Nodo Nord si posa sul suo Saturno: i suoi limiti sono la direzione in cui cammini. Danno forma alla tua crescita, e non ti lasceranno saltare il lavoro.",
    "Il tuo Nodo Nord fronteggia il suo Saturno: la sua prudenza sta esattamente dove devi andare. Il legame chiede a te di crescere oltre la paura di lui, e a lui oltre la paura di te.",
    "Il tuo Nodo Nord trigona il suo Saturno: la sua disciplina ti porta lungo la tua strada. Ciò che costruite insieme tende a durare.",
    "Il tuo Nodo Nord quadra il suo Saturno: il suo ritegno continua a rifiutare la direzione che devi prendere. Una lunga lezione su di chi sia la tua vita.",
    "Il tuo Nodo Nord sestila il suo Saturno: la sua solidità offre alla tua crescita una struttura. Colta, tiene.",
  ],
  "NorthNode|Pluto": [
    "Il tuo Nodo Nord si posa sul suo Plutone: lui è la direzione che la tua anima cammina, e il cammino è una trasformazione. Niente di questo legame resta della stessa misura.",
    "Il tuo Nodo Nord fronteggia il suo Plutone: la sua intensità ti tiene a tutto ciò che cerchi di lasciare. Il legame o ti rifà, o va lasciato.",
    "Il tuo Nodo Nord trigona il suo Plutone: la sua profondità ti porta verso ciò per cui sei venuto. Qui puoi crescere senza essere spezzato prima.",
    "Il tuo Nodo Nord quadra il suo Plutone: il suo potere continua a opporsi alla strada che devi prendere. La lezione riguarda a chi appartiene il tuo divenire.",
    "Il tuo Nodo Nord sestila il suo Plutone: la sua profondità offre alla tua crescita un'apertura. C'è ogni volta che uno dei due sceglie l'onestà più difficile.",
  ],
  "SouthNode|Sun": [
    "Il tuo Nodo Sud si posa sul suo Sole: lui è il passato con cui sei entrato, familiare prima di incontrarlo. Il legame è comodo, e ti chiede di non restare.",
    "Il tuo Nodo Sud fronteggia il suo Sole: lui è ciò da cui ti stai allontanando, e lo sa. Amarlo è una prova generale per lasciare qualcosa dietro.",
    "Il tuo Nodo Sud trigona il suo Sole: lui rende naturali le tue vecchie abitudini. Facile, caldo, e può tenerti dove eri.",
    "Il tuo Nodo Sud quadra il suo Sole: lui continua a stare nella forma del tuo sé antico. Scomodo, e la ragione per cui ti muovi.",
    "Il tuo Nodo Sud sestila il suo Sole: lui offre al tuo passato un modo di essere posato con dolcezza. Il legame ti lascia andare senza lite.",
  ],
  "Moon|SouthNode": [
    "La tua Luna si posa sul suo Nodo Sud: la tua tenerezza è il conforto che lui conosceva entrando. Reale, e un posto da lasciare.",
    "La tua Luna fronteggia il suo Nodo Sud: ciò che ti calma è ciò da cui lui sta uscendo. Il legame chiede a uno dei due di smettere di soffrire di nostalgia.",
    "La tua Luna trigona il suo Nodo Sud: la tua cura rende sicuri i suoi schemi antichi. Gentile, e può trattenerlo troppo a lungo.",
    "La tua Luna quadra il suo Nodo Sud: i tuoi bisogni continuano a tirarlo indietro verso ciò che ha lasciato. Insegna a entrambi a cosa non serve il conforto.",
    "La tua Luna sestila il suo Nodo Sud: il tuo sentire offre al suo passato un'uscita facile. Funziona quando uno dei due lascia andare.",
  ],
  "SouthNode|Venus": [
    "Il tuo Nodo Sud si posa sulla sua Venere: ciò che lei ama è ciò che sai già essere. Il legame è dolce e leggermente rivolto all'indietro.",
    "Il tuo Nodo Sud fronteggia la sua Venere: il suo affetto ti tiene a una versione antica di te. Bello, e non è dove stai andando.",
    "Il tuo Nodo Sud trigona la sua Venere: il suo amore rende piacevoli le tue vecchie maniere. Goditelo, e non scambiarlo per la strada.",
    "Il tuo Nodo Sud quadra la sua Venere: ciò che lei trova bello ti coglie di continuo nel passato. Ti insegna cosa apprezzi davvero adesso.",
    "Il tuo Nodo Sud sestila la sua Venere: il suo affetto offre al tuo passato una fine graziosa. Colta, libera entrambi.",
  ],
  "Mars|SouthNode": [
    "Il tuo Marte si posa sul suo Nodo Sud: la tua spinta ripete una lotta che lui già conosce. Familiare, e non cambia nulla finché uno dei due non si ferma.",
    "Il tuo Marte fronteggia il suo Nodo Sud: la tua volontà spinge contro proprio ciò che lui sta lasciando. Il legame è una contesa con la sua storia.",
    "Il tuo Marte trigona il suo Nodo Sud: la tua energia fa funzionare lisci i suoi schemi antichi. Facile, e vi tiene entrambi lì.",
    "Il tuo Marte quadra il suo Nodo Sud: la tua spinta continua a riportarlo nel passato. È l'attrito che alla fine lo muove.",
    "Il tuo Marte sestila il suo Nodo Sud: la tua energia offre al suo passato una via d'uscita. C'è ogni volta che uno dei due agisce.",
  ],
  "SouthNode|Saturn": [
    "Il tuo Nodo Sud si posa sul suo Saturno: i suoi limiti sono i muri che conoscevi già entrando. Il legame è una lezione sul posarli.",
    "Il tuo Nodo Sud fronteggia il suo Saturno: la sua prudenza ti tiene a una paura da cui stai uscendo. Il legame chiede a entrambi di allentare.",
    "Il tuo Nodo Sud trigona il suo Saturno: la sua disciplina rende durature le tue vecchie abitudini. Solido, e può durare troppo.",
    "Il tuo Nodo Sud quadra il suo Saturno: il suo ritegno ti tiene nella struttura che devi lasciare. Il più duro, e ti muove.",
    "Il tuo Nodo Sud sestila il suo Saturno: la sua solidità offre al tuo passato una fine ordinata. Colta, ti libera.",
  ],
  "SouthNode|Pluto": [
    "Il tuo Nodo Sud si posa sul suo Plutone: lui porta il potere che conoscevi già entrando. Familiare, profondo, e ti chiede di smettere di tornare.",
    "Il tuo Nodo Sud fronteggia il suo Plutone: la sua intensità ti tiene a una trasformazione che stai cercando di completare. Il legame finisce ciò che era iniziato.",
    "Il tuo Nodo Sud trigona il suo Plutone: la sua profondità rende inevitabili i tuoi schemi antichi. Reale, e un posto da lasciare.",
    "Il tuo Nodo Sud quadra il suo Plutone: il suo potere continua a tirarti indietro in ciò che hai superato. È l'attrito che lo conclude.",
    "Il tuo Nodo Sud sestila il suo Plutone: la sua profondità offre al tuo passato una chiusura pulita. C'è ogni volta che uno dei due la sceglie.",
  ],
};