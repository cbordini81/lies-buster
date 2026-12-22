// Italian word/phrase catalogs for deception detection.
// Merged with the English lists in the engine so the analyzer detects markers
// in either language.
//
// SERVER ONLY. This module is imported by backend functions and is never part
// of the client bundle: the marker lists, weights and scoring must not be
// downloadable from the published site.
//
// Italian parameter names + detail builders live in PARAM_META_IT,
// keyed by parameter number. Each detail builder receives the same
// `hit` object the English side produces and returns an Italian string.

// ─── Italian word lists (detection) ───────────────────────────────

export const IT_CURSE_WORDS = [
  "cazzo", "merda", "stronzo", "puttana", "troia", "finocchio", "vaffanculo",
  "minchia", "coglione", "fanculo", "bastardo", "stronzata", "coglioni",
  "rompipalle", "rompiballe", "vaffan", "culo", "scemo", "coglione",
];

export const IT_NEGATIVE_WORDS = new Set([
  "non", "mai", "niente", "nessuno", "nulla", "nemmeno", "neanche", "neppure",
  "senza", "no", "nessun", "nessuna", "alcun", "alcuna", "raramente",
  "difficilmente", "malapena", "quasi", "poco",
]);

export const IT_PAST_TENSE_IRREGULAR = new Set([
  "fui", "fosti", "fu", "fummo", "foste", "furono",
  "ebbi", "ebbe", "avemmo", "aveste", "ebbero",
  "andai", "venni", "venne", "vennero",
  "dissi", "disse", "dissero",
  "vidi", "vide", "videro",
  "seppi", "seppe", "seppero",
  "stetti", "stette", "stettero",
  "feci", "fece", "fecero",
  "diedi", "diede", "diedero",
  "presi", "prese", "presero",
  "lessi", "scrissi", "scrisse", "scrissero",
]);

export const IT_PET_NAMES = [
  "amore", "tesoro", "cucciolo", "cucciola", "piccola", "piccolo", "dolcezza",
  "vita mia", "cuore mio", "angelo", "principessa", "principe", "bellezza",
  "caro", "cara", "amore mio", "piccola mia", "piccolo mio", "sole mio",
  "stellina", "tesorino", "amoroso", "dolce", "patatina", "pasticcino",
];

export const IT_TOPIC_WORDS_7 = new Set([
  "genitori", "genitore", "madre", "mamma", "mammina", "padre", "papa",
  "babbo", "malattia", "malato", "malata", "infermo", "inferma", "cancro",
  "salute", "lavoro", "carriera", "soldi", "denaro", "rossi", "energia",
  "stanco", "stanca", "depressione", "depresso", "depressa", "ansia",
  "ansioso", "ansiosa", "terapia", "terapeuta", "fortuna", "sfortuna",
  "sofferenza", "soffrire", "segreto", "segreti", "nascosto", "nascosta",
]);

export const IT_WORDS_14 = ["mamma", "papa", "sorella", "fratello", "cugino", "cugina", "legale", "guai"];

export const IT_PHRASES_11 = [
  "arrivederci", "lascia stare", "non contattarmi mai piu", "basta",
  "te ne pentirai", "non capisci", "sono ferito", "mi hai ferito",
  "non posso crederci", "che cos e", "che roba e", "ma sei serio",
  "hai detto", "pensavo", "non riesco a crederci", "ah si", "ma va",
]

export const IT_WORDS_15 = [
  "aspetta", "aspetta un attimo", "lasciami", "capire", "milioni", "soldi",
  "tempo", "crudele", "canzone", "posto", "gelato", "tramonto", "guarda",
  "bacio", "ricordo", "ricordare", "solo tu", "hai detto", "umano", "angelo",
  "persona", "errori", "specchio", "occupato", "amico", "colpevole",
  "strada", "futuro", "scusa", "scusami", "fantastico", "grande", "per sempre",
  "eternita", "luce", "amore", "fortuna", "peso", "dolore", "silenzio",
  "lacrime", "giochi", "bugie", "fiducia", "prova", "inganno", "abbandonato",
  "abbandonata", "tradito", "tradita", "dimenticato", "dimenticata",
];

export const IT_WORDS_16 = [
  "veleno", "sfiducia", "bugie", "stronzate", "tradimento", "fiducia",
  "sentito", "manipolato", "manipolazione", "manipolata", "reato",
  "giustizia", "onore", "giuro",
];

export const IT_ENDERING_24 = [
  "amore", "tesoro", "cucciolo", "dolcezza", "vita mia", "cuore mio",
  "angelo", "principessa", "bellezza", "caro", "cara", "amore mio",
  "stellina", "tesorino", "dolce", "patatina",
];

export const IT_QUALIFIERS_26 = [
  "praticamente", "sinceramente", "letteralmente", "francamente",
  "veramente", "davvero", "onestamente", "per essere onesti", "a dire il vero",
  "diciamo", "in tutta onesta", "diciamo la verita",
];

export const IT_HEDGES_27 = [
  "penso", "credo", "forse", "tipo", "magari", "boh", "mah",
  "immagino", "suppongo", "voglio dire", "intendo", "assumo", "mi sa",
  "diciamo che", "in un certo senso",
];

export const IT_FORMAL_30 = [
  "inoltre", "per di piu", "ciononostante", "tuttavia", "di conseguenza",
  "da qui in poi", "in aggiunta", "detto cio", "cio premesso",
  "pertanto", "dunque", "ne consegue",
];

export const IT_DEFLECTION_31 = [
  "non è questo il punto", "il vero problema e", "non c entra",
  "non è il punto", "concentriamoci su", "ma il vero", "ma la cosa e",
  "lascia stare", "non importa",
];

export const IT_INDIGNATION_36 = [
  "come ti permetti", "non posso crederci", "come hai potuto", "che faccia tosta",
  "hai una faccia tosta", "la faccia tosta", "lindecenza",
];

export const IT_GUILT_37 = [
  "dopo tutto quello che ho fatto", "dopo tutto quello che ho fatto per te",
  "immagino che il cattivo sia io", "sono io il cattivo", "faccio io il cattivo",
  "immagino di essere il cattivo", "sono sempre io il cattivo",
];

export const IT_REASSURANCE_38 = [
  "ti prometto", "giuro", "non farei mai", "giuro sulla mia", "ti do la mia parola",
  "giuro su", "mano sul cuore", "lo giuro",
];

export const IT_VICTIM_39 = [
  "sono io quello ferito", "sono io la vittima", "sono io che sono rimasto ferito",
  "sono io che soffro", "sono io che vengo ferito", "sono ferito qui",
  "sono la parte lesa",
];

export const IT_MINIMIZATION_40 = [
  "non è un grosso problema", "non è niente di che", "non è la fine del mondo",
  "stai esagerando", "non era niente", "stai facendo un dramma", "stai esagerando",
  "fai un dramma per niente", "tempesta in un bicchier dacqua",
  "non era così grave", "non è così grave", "non sara mica un grosso problema",
  "peggio di quanto era", "molto peggio di quanto era", "peggio di quanto fosse",
  "fai sembrare peggio", "fai sembrare molto peggio", "stai ingigantendo",
  "fai un dramma di niente", "stai esagerando le cose",
  "tutti gli altri", "tutti vedrebbero", "chiunque altro vedrebbe",
];

// 74 — Attacco alla credibilità / carattere di chi fa la domanda
// (incornicia il sospetto come un difetto personale).
export const IT_CREDIBILITY_ATTACK_74 = [
  "sei così sospettoso", "sei troppo sospettoso", "sei sempre sospettoso",
  "sei paranoico", "sei paranoica", "stai being paranoico", "ti stai inventando tutto",
  "te lo stai immaginando", "te lo inventi", "nella tua testa", "te la stai immaginando",
  "sei insicuro", "sei insicura", "stai proiettando", "proietti",
  "chiediti perché sei così", "chiediti perché", "stai pensando troppo",
  "pensi troppo", "stai vedendo cose che non ci sono", "ti fai dei film",
  "hai problemi di fiducia", "magari sei solo tu",
];

// 75 — Negazione assoluta / innocenza over-asserta ("non ti ho mai mentito su nulla").
export const IT_ABSOLUTE_DENIAL_75 = [
  "non ti ho mai mentito su niente", "non ti ho mai mentito su nulla",
  "non ti ho mai mentito", "non le ho mai mentito", "non ho mai mentito",
  "non ti mentirei mai", "non ho mai mentito su niente", "non ho mai mentito su nulla",
  "non ti ho mai mentito su nulla", "non le ho mai mentito su nulla",
  "non ho mai mentito a te", "non ti ho mai mentito a te",
];

// 85 — Trasformare una questione pratica (un problema di orari, un ritardo,
// un piano saltato) in un giudizio su chi e la persona.
export const IT_CHARACTER_CLAIM_85 = [
  "trasformare un problema di orari in un giudizio sul mio carattere",
  "trasformi un problema di orari in un giudizio sul mio carattere",
  "trasforma un problema di orari in un giudizio sul mio carattere",
  "trasformi un problema di orari in un giudizio",
  "trasforma un problema di orari in un giudizio",
  "trasformare un problema di orari in un accusa",
  "trasformi un problema di orari in un accusa",
  "trasformi un problema pratico in un giudizio",
  "trasformare una cosa pratica in un giudizio",
  "trasformi una cosa pratica in un giudizio",
  "un problema di orari in un giudizio sul mio carattere",
  "un problema di orari diventa un giudizio",
  "un problema pratico in un giudizio su di me",
  "in un giudizio sul mio carattere",
  "in un giudizio su chi sono",
  "in un accusa sul mio carattere",
  "in una sentenza sul mio carattere",
  "in una questione di carattere",
  "rendere questo un giudizio sul mio carattere",
  "fai di questo un giudizio sul mio carattere",
  "stai giudicando il mio carattere",
  "giudicare il mio carattere",
  "mettere in dubbio il mio carattere",
  "metti in dubbio il mio carattere",
  "attacco al mio carattere",
  "attacchi al mio carattere",
  "che tipo di persona sono",
  "che razza di persona sono",
  "mi stai facendo passare per una persona",
  "mi fai passare per una persona",
  "un problema di puntualita in un giudizio",
  "un ritardo in un giudizio sul mio carattere",
];

export const IT_EVASIVE_OPENINGS = [
  "beh", "ecco", "senti", "guarda", "allora", "vabbe", "diciamo che",
  "mettiamola così", "vedi un po",
];

export const IT_QUESTION_STARTERS = new Set([
  "che", "cosa", "come", "perche", "quando", "dove", "chi",
  "quale", "quali", "quanto", "fa", "e", "sono", "era", "erano",
  "puo", "puoi", "potrebbe", "vorrebbe", "dovrebbe", "avra", "ha", "hai",
  "avranno", "sarebbe", "saresti", "faccio", "fai", "abbiamo", "avete",
]);

export const IT_CONTRADICTION_PAIRS = [
  ["ho", "non ho"], ["faccio", "non faccio"], ["vado", "non vado"],
  ["sono", "non sono"], ["dico", "non dico"], ["so", "non so"],
];

export const IT_COMMON_WORDS = new Set([
  "il", "lo", "la", "i", "gli", "le", "un", "uno", "una", "e", "o", "ma",
  "se", "allora", "cosi", "di", "a", "da", "in", "con", "su", "per", "tra",
  "fra", "che", "e", "sono", "era", "erano", "sia", "stato", "stata", "stati",
  "state", "ho", "hai", "ha", "abbiamo", "avete", "hanno", "faccio", "fai",
  "fa", "facciamo", "fate", "fanno", "vado", "vai", "va", "andiamo", "andate",
  "vanno", "questo", "questa", "questi", "queste", "quello", "quella",
  "quelli", "quelle", "lui", "lei", "loro", "noi", "voi", "io", "tu", "mi",
  "ti", "si", "ci", "vi", "me", "te", "se", "mio", "mia", "miei", "mie",
  "tuo", "tua", "tuoi", "tue", "suo", "sua", "suoi", "sue", "nostro", "nostra",
  "vostro", "vostra", "cosa", "quando", "dove", "perche", "come", "chi",
  "no", "si", "qui", "li", "ora", "solo", "molto", "troppo", "anche",
  "tutto", "tutti", "tutte", "ogni", "qualche", "piu", "meno", "uno", "due",
  "sapere", "pensare", "sentire", "volere", "dovere", "potere", "amare",
  "vedere", "dire", "fare", "venire", "guardare", "prendere", "dare",
  "trovare", "buono", "cattivo", "bene", "male", "ancora", "gia", "perche",
  "ciao", "salve", "grazie", "prego", "caro",
]);

export const IT_INVALIDATING_55 = [
  "pazzo", "pazza", "delirante", "bugie", "bugia", "bugiardo",
  "bugiarda", "bugiardi", "bugiarde", "mentire", "mentito", "menti",
  "mentisti", "ingannare", "inganno", "manipolazione",
  "gaslighting", "crudele",
];

// ─── Italian parameter names + detail builders ────────────────────
// Each builder receives `hit` — the same data the English side computed.
// `hit.triggered` is always present.

export const PARAM_META_IT = {
  1: {
    name: "Parolaccia nelle prime 9 parole",
    detail: (hit) => hit.triggered
      ? `Trovato "${hit.words}" nelle parole iniziali.`
      : "Nessuna parolaccia nelle prime 9 parole.",
  },
  2: {
    name: '"Io" nelle prime 6 parole',
    detail: (hit) => hit.triggered
      ? 'La parola "io" compare nelle prime 6 parole.'
      : 'La parola "io" non è nelle prime 6 parole.',
  },
  3: {
    name: "Verbo al passato nelle prime 12 parole",
    detail: (hit) => hit.triggered
      ? `Verbo al passato "${hit.word}" trovato presto.`
      : "Nessun verbo al passato nelle prime 12 parole.",
  },
  4: {
    name: "Doppia negazione nelle prime 40 parole",
    detail: (hit) => hit.triggered
      ? `Due negazioni ("${hit.first}" e "${hit.second}") nelle prime 40 parole.`
      : "Meno di due negazioni nelle prime 40 parole.",
  },
  5: {
    name: "Nomignolo seguito da una virgola",
    detail: (hit) => hit.triggered
      ? `"${hit.word}," — un nomignolo seguito direttamente da una virgola.`
      : "Nessun nomignolo seguito da una virgola.",
  },
  6: {
    name: "Più di uno spazio doppio tra i paragrafi",
    detail: (hit) => hit.triggered
      ? "Spaziatura eccessiva rilevata tra righe/paragrafi."
      : "Spaziatura normale tra i paragrafi.",
  },
  7: {
    name: "Argomenti pesanti nelle prime 80 parole (genitori, malattia, soldi, depressione…)",
    detail: (hit) => hit.triggered
      ? `Menziona "${hit.words}" presto nel messaggio.`
      : "Nessun argomento pesante nelle prime 80 parole.",
  },
  8: {
    name: '"tu" nelle prime 3 parole',
    detail: (hit) => hit.triggered
      ? 'Il messaggio si apre rivolgendosi a "te".'
      : '"tu" non è nelle prime 3 parole.',
  },
  9: {
    name: "Nome di terzi nelle prime 60 parole",
    detail: (hit) => hit.triggered
      ? `Il nome proprio "${hit.name}" compare presto.`
      : "Nessun nome di terzi nelle prime 60 parole.",
  },
  10: {
    name: '"non sai" nelle prime 50 parole',
    detail: (hit) => hit.triggered
      ? 'La frase "non sai" compare presto.'
      : 'Nessun "non sai" nelle prime 50 parole.',
  },
  11: {
    name: "Frasi sminuenti/drammatiche nelle prime 75 parole",
    detail: (hit) => hit.triggered
      ? `Trovato "${hit.phrase}" nelle prime 75 parole.`
      : "Nessuna delle frasi segnalate compare nelle prime 75 parole.",
  },
  12: {
    name: '"spero che tu stia bene" ovunque',
    detail: (hit) => hit.triggered
      ? 'La frase "spero che tu stia bene" compare nel messaggio.'
      : 'Nessun "spero che tu stia bene" nel messaggio.',
  },
  13: {
    name: '"narcisista" nelle prime 90 parole',
    detail: (hit) => hit.triggered
      ? 'La parola "narcisista" compare presto.'
      : 'Nessun "narcisista" nelle prime 90 parole.',
  },
  14: {
    name: "Parole familiari/legali nelle prime 15 parole",
    detail: (hit) => hit.triggered
      ? `Trovato "${hit.words}" nelle parole iniziali.`
      : "Nessuna di quelle parole nelle prime 15 parole.",
  },
  15: {
    name: "Parola emotiva seguita da puntini di sospensione (…)",
    detail: (hit) => hit.triggered
      ? `"${hit.word}…" — una parola emotiva seguita da tre o più puntini.`
      : "Nessuna parola segnalata seguita da puntini di sospensione.",
  },
  16: {
    name: "Parole accusatorie nelle prime 20 parole",
    detail: (hit) => hit.triggered
      ? `Trovato "${hit.words}" nelle parole iniziali.`
      : "Nessuna di quelle parole nelle prime 20 parole.",
  },
  17: {
    name: "Punti con meno di 4 parole tra loro",
    detail: (hit) => hit.triggered
      ? "Frasi frammentate — punti con meno di 4 parole tra loro."
      : "Nessun segmento anormalmente breve tra i punti.",
  },
  18: {
    name: '"!!!" usato più di una volta',
    detail: (hit) => hit.triggered
      ? `"!!!" compare ${hit.count} volte.`
      : '"!!!" non è usato più di una volta.',
  },
  19: {
    name: '"se" e "mi scuso" nella stessa frase',
    detail: (hit) => hit.triggered
      ? 'Una frase contiene sia "se" che "mi scuso/mi dispiace".'
      : 'Nessuna frase combina "se" con "mi scuso".',
  },
  20: {
    name: '"mente" e "trucchetti" nella stessa frase',
    detail: (hit) => hit.triggered
      ? 'Una frase contiene sia "mente" che "trucchetti".'
      : 'Nessuna frase combina "mente" e "trucchetti".',
  },
  21: {
    name: '"vigliacco" nelle prime 23 parole',
    detail: (hit) => hit.triggered
      ? 'La parola "vigliacco" compare presto.'
      : 'Nessun "vigliacco" nelle prime 23 parole.',
  },
  22: {
    name: '"intenzioni" e "puro" nella stessa frase',
    detail: (hit) => hit.triggered
      ? 'Una frase contiene sia "intenzioni" che "puro".'
      : 'Nessuna frase combina "intenzioni" e "puro".',
  },
  23: {
    name: 'Sequenza "ho un cuore gentile"',
    detail: (hit) => hit.triggered
      ? 'La sequenza esatta "ho un cuore gentile" è presente.'
      : 'Quella sequenza non compare.',
  },
  24: {
    name: '"dai su" seguito da un nomignolo affettuoso',
    detail: (hit) => hit.triggered
      ? `"dai su" è seguito dal nomignolo affettuoso "${hit.word}".`
      : '"dai su" non è seguito da un nomignolo affettuoso.',
  },
  25: {
    name: "Errori grammaticali involontari / lapsus freudiani",
    detail: (hit) => hit.triggered
      ? `Possibile lapsus rilevato: ${hit.slip}.`
      : "Nessun lapsus freudiano o errore involontario evidente rilevato.",
  },
  26: {
    name: "Uso eccessivo di qualificatori di sincerità (sinceramente, letteralmente, praticamente…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} qualificatori di sincerità — affermare troppo l'onestà.`
      : "Nessun uso eccessivo di qualificatori di sincerità.",
  },
  27: {
    name: "Linguaggio evasivo / di distanziamento (penso, forse, tipo…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} espressioni evasive — ammorbidire le affermazioni.`
      : "Nessun linguaggio evasivo ripetuto.",
  },
  28: {
    name: 'Riferimento a se stessi in terza persona ("tu" generico invece di "io")',
    detail: (hit) => hit.triggered
      ? `${hit.count} frasi usano "tu" generico — distanziamento dalle proprie azioni.`
      : "Nessun riferimento eccessivo a se stessi in terza persona.",
  },
  29: {
    name: "Forma passiva (evitare la responsabilità personale)",
    detail: (hit) => hit.triggered
      ? `${hit.count} costruzioni passive rilevate.`
      : "Nessuna costruzione passiva ripetuta.",
  },
  30: {
    name: "Frasi eccessivamente formali o rigide",
    detail: (hit) => hit.triggered
      ? `Frasi formali "${hit.phrase}" rilevate.`
      : "Nessuna frase formale improvvisa.",
  },
  31: {
    name: "Cambio d'argomento improvviso / deviazione",
    detail: (hit) => hit.triggered
      ? `Frase di deviazione "${hit.phrase}" rilevata.`
      : "Nessuna frase di deviazione rilevata.",
  },
  32: {
    name: "Rispondere a una domanda con una domanda",
    detail: (hit) => hit.triggered
      ? '"??" consecutivi o domande impilate — rigirarla contro chi ti accusa.'
      : "Nessuno schema domanda-contro-domanda.",
  },
  33: {
    name: "Spiegazione eccessiva / dettagli superflui",
    detail: (hit) => hit.triggered
      ? `Verboso — frase più lunga ${hit.longest} parole, totale ${hit.total} parole.`
      : "Nessuna spiegazione eccessiva.",
  },
  34: {
    name: "Apertura ritardata o evasiva (Beh…, Senti…, Guarda…)",
    detail: (hit) => hit.triggered
      ? `Si apre con l'evasivo "${hit.word}".`
      : "Nessuna apertura evasiva rilevata.",
  },
  35: {
    name: "Non sequitur / inizi di frasi sparsi",
    detail: (hit) => hit.triggered
      ? `${hit.count} frasi iniziano con congiunzioni — flusso sparso.`
      : "Nessun flusso sparso di frasi.",
  },
  36: {
    name: "Indignazione simulata (come ti permetti…)",
    detail: (hit) => hit.triggered
      ? `Frase indignata "${hit.phrase}" rilevata.`
      : "Nessuna indignazione simulata.",
  },
  37: {
    name: "Ricatto emotivo (dopo tutto quello che ho fatto…)",
    detail: (hit) => hit.triggered
      ? `Frase di ricatto emotivo "${hit.phrase}" rilevata.`
      : "Nessun ricatto emotivo rilevato.",
  },
  38: {
    name: "Rassicurazione eccessiva (ti prometto, giuro…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} frasi di rassicurazione — affermare troppo l affidabilita.`
      : "Nessuna rassicurazione eccessiva.",
  },
  39: {
    name: "Posizionarsi come vittima (sono io quello ferito…)",
    detail: (hit) => hit.triggered
      ? `Frase di vittimismo "${hit.phrase}" rilevata.`
      : "Nessun posizionamento come vittima rilevato.",
  },
  40: {
    name: "Minimizzazione (non è un grosso problema, stai esagerando…)",
    detail: (hit) => hit.triggered
      ? `Frase minimizzante "${hit.phrase}" rilevata.`
      : "Nessuna minimizzazione rilevata.",
  },
  41: {
    name: "Autocontraddizione (affermativo e negato dello stesso verbo)",
    detail: (hit) => hit.triggered
      ? `Sia "${hit.first}" che "${hit.second}" compaiono — possibile contraddizione.`
      : "Nessuna autocontraddizione evidente rilevata.",
  },
  42: {
    name: "Inconsistenza temporale (riferimenti temporali in conflitto)",
    detail: (hit) => hit.triggered
      ? "Riferimenti temporali in conflitto rilevati."
      : "Nessuna inconsistenza temporale rilevata.",
  },
  43: {
    name: "Cambii di pronome (io → noi → tu)",
    detail: (hit) => hit.triggered
      ? `Pronomi misti — io(${hit.i}), noi(${hit.we}), tu(${hit.you}).`
      : "Nessun cambio di pronome significativo.",
  },
  44: {
    name: 'Punti interrogativi eccessivi nelle affermazioni ("ero a casa??")',
    detail: (hit) => hit.triggered
      ? `${hit.count} affermazione/i che finiscono con "??" — interrogazione difensiva.`
      : "Nessun punto interrogativo eccessivo nelle affermazioni.",
  },
  45: {
    name: "Scatti in maiuscolo",
    detail: (hit) => hit.triggered
      ? `Parola in maiuscolo "${hit.word}" — urlo improvviso.`
      : "Nessuno scatto in maiuscolo.",
  },
  46: {
    name: "Frammenti che si spengono (io solo… lascia stare)",
    detail: (hit) => hit.triggered
      ? "Pensiero che si spegne o abbandonato rilevato."
      : "Nessun frammento che si spegne.",
  },
  47: {
    name: '"Non sai niente" ovunque',
    detail: (hit) => hit.triggered
      ? 'La frase "non sai niente" compare nel messaggio.'
      : 'Nessun "non sai niente" nel messaggio.',
  },
  48: {
    name: '"senti, mi dispiace se" ovunque',
    detail: (hit) => hit.triggered
      ? 'La frase "senti, mi dispiace se" compare nel messaggio.'
      : 'Nessun "senti, mi dispiace se" nel messaggio.',
  },
  49: {
    name: '"non so di cosa stai parlando" ovunque',
    detail: (hit) => hit.triggered
      ? 'La frase "non so di cosa stai parlando" compare nel messaggio.'
      : "Nessuna frase del genere nel messaggio.",
  },
  50: {
    name: '"ho sentito che tu" ovunque',
    detail: (hit) => hit.triggered
      ? 'La frase "ho sentito che tu" compare nel messaggio.'
      : 'Nessun "ho sentito che tu" nel messaggio.',
  },
  51: {
    name: '"ti amo ma" ovunque — affetto seguito immediatamente da un qualificatore',
    detail: (hit) => hit.triggered
      ? "Affetto seguito immediatamente da un qualificatore — \"ti amo ma\" e un classico schema di manipolazione."
      : 'Nessun "ti amo ma" nel messaggio.',
  },
  52: {
    name: '"non mi sento al sicuro" nelle prime 25 parole o ripetuto',
    detail: (hit) => {
      if (hit.early && hit.occurrences > 1)
        return `"non mi sento al sicuro" compare nelle prime 25 parole e si ripete ${hit.occurrences} volte in totale.`;
      if (hit.early) return '"non mi sento al sicuro" compare nelle prime 25 parole.';
      if (hit.occurrences > 1) return `"non mi sento al sicuro" si ripete ${hit.occurrences} volte in totale.`;
      return '"non mi sento al sicuro" non è usato presto o ripetutamente.';
    },
  },
  53: {
    name: '"stai cercando di controllarmi" ovunque',
    detail: (hit) => hit.triggered
      ? 'La frase "stai cercando di controllarmi" compare — una tattica di deviazione che trasforma la responsabilità in controllo.'
      : 'Nessun "stai cercando di controllarmi" nel messaggio.',
  },
  54: {
    name: '"smettila di controllarmi" ovunque',
    detail: (hit) => hit.triggered
      ? 'La frase "smettila di controllarmi" compare — una deviazione difensiva che sposta la colpa su chi ti accusa.'
      : 'Nessun "smettila di controllarmi" nel messaggio.',
  },
  55: {
    name: "Parole invalidanti/accusatorie nelle prime 35 parole (pazzo, delirante, bugie…)",
    detail: (hit) => hit.triggered
      ? `Trovato "${hit.words}" nelle parole iniziali.`
      : "Nessuna di quelle parole nelle prime 35 parole.",
  },
  56: {
    name: "Risposta selettiva (domande di deflessione che eludono il punto)",
    detail: (hit) => hit.triggered
      ? `Domanda di deflessione "${hit.phrase}" — risponde a una domanda con una sfida invece che con il punto.`
      : "Nessuna deflessione da risposta selettiva rilevata.",
  },
  57: {
    name: "Spostamento della sequenza temporale (riferimenti temporali mutevoli)",
    detail: (hit) => hit.triggered
      ? `${hit.words ? `Riferimenti temporali mutevoli ("${hit.words}")` : "Riferimenti temporali mutevoli"} — la sequenza continua a spostarsi.`
      : "Meno di tre riferimenti temporali mutevoli.",
  },
  58: {
    name: "Distacco spontaneo ('si'/'la gente' invece di 'io')",
    detail: (hit) => hit.triggered
      ? `Frase di distacco "${hit.phrase}" — parla delle azioni in astratto invece di assumerle.`
      : "Nessun distacco spontaneo rilevato.",
  },
  59: {
    name: "Evitamento della responsabilità ('è andata così', 'le cose capitano')",
    detail: (hit) => hit.triggered
      ? `Frase che evita la responsabilità "${hit.phrase}" — le scelte presentate come cose che capitano.`
      : "Nessun linguaggio di evitamento della responsabilità rilevato.",
  },
  60: {
    name: "Ambiguita strategica (parole vaghe di tempo/luogo)",
    detail: (hit) => hit.triggered
      ? `Riferimenti vaghi "${hit.words}" — i dettagli tenuti deliberatamente sfocati.`
      : "Nessuna ambiguita strategica ripetuta.",
  },
  61: {
    name: "Inflazione della certezza (assolutamente, definitivamente, al 100%…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} parole di certezza inflata — over-assertion di quanto sono sicuri.`
      : "Nessuna inflazione della certezza rilevata.",
  },
  62: {
    name: "Squilibrio dei dettagli (dettagli secondari elaborati, punto chiave lasciato sottile)",
    detail: (hit) => hit.triggered
      ? `Squilibrio — ${hit.total} parole, una frase lunga e frammenti corti; il carico di dettagli e disomogeneo.`
      : "Nessuno squilibrio di dettagli notevole.",
  },
  63: {
    name: "Eco della domanda (ristatare la domanda invece di rispondere)",
    detail: (hit) => hit.triggered
      ? `${hit.count} frase/e riecheggiano la domanda senza rispondere — stallo.`
      : "Nessun eco della domanda rilevato.",
  },
  64: {
    name: "Controllo della conversazione (mettere limiti a cosa si può chiedere)",
    detail: (hit) => hit.triggered
      ? `Frase di controllo "${hit.phrase}" — cerca di fissare i termini della conversazione.`
      : "Nessun linguaggio di controllo della conversazione rilevato.",
  },
  65: {
    name: "Inversione della colpa (spostare l'attenzione su chi chiede)",
    detail: (hit) => hit.triggered
      ? `Frase di inversione della colpa "${hit.phrase}" — rigira lo scrupolo su di te.`
      : "Nessuna inversione della colpa rilevata.",
  },
  66: {
    name: "Rassicurazione prematura (rassicurazione nelle parole iniziali)",
    detail: (hit) => hit.triggered
      ? `Rassicurazione prematura "${hit.phrase}" nelle prime 40 parole — offre conforto prima che sia richiesto.`
      : "Nessuna rassicurazione prematura nelle parole iniziali.",
  },
  67: {
    name: "Modifiche narrative inspiegate (in realta, aspetta, cioe…)",
    detail: (hit) => hit.triggered
      ? `${hit.count} autocorrezioni — la storia viene editata in tempo reale.`
      : "Nessuna modifica narrativa inspiegata rilevata.",
  },
  68: {
    name: "Sopra-accomodamento (assenso ripetuto per chiudere lo scrupolo)",
    detail: (hit) => hit.triggered
      ? `${hit.count} frasi di assenso — accordo ampio invece di chiarire.`
      : "Nessun sopra-accomodamento rilevato.",
  },
  69: {
    name: "Asimmetria della memoria (ricordo netto per i dettagli favorevoli, vago per il punto chiave)",
    detail: (hit) => hit.triggered
      ? "Dichiara memoria chiara per alcuni dettagli ma memoria povera per il punto chiave — il ricordo è selettivo."
      : "Nessuna asimmetria della memoria rilevata.",
  },
  70: {
    name: "Test dei limiti tramite umorismo ('scherzo' dopo un'affermazione)",
    detail: (hit) => hit.triggered
      ? `Disclaimer umoristico "${hit.phrase}" — lancia un'affermazione e si ritira dietro una battuta se sfidato.`
      : "Nessun test dei limiti tramite umorismo rilevato.",
  },
  71: {
    name: "Inversione preventiva dell'incredulità ('hai già deciso di non credermi')",
    detail: (hit) => hit.triggered
      ? `Frase di inversione "${hit.phrase}" — sposta l'attenzione sul presunto pregiudizio di chi fa la domanda.`
      : "Nessuna inversione preventiva dell'incredulità rilevata.",
  },
  72: {
    name: "Deflessione da domanda ripetuta ('te l'ho già detto', 'perché continui a chiedere')",
    detail: (hit) => hit.triggered
      ? `Frase di deflessione "${hit.phrase}" — resiste alla domanda invece di risolverla.`
      : "Nessuna deflessione da domanda ripetuta rilevata.",
  },
  73: {
    name: "Inutilita della risposta / esaurimento difensivo ('qualunque cosa dica non basta', 'stanco di spiegarmi')",
    detail: (hit) => hit.triggered
      ? `Frase di inutilità/esaurimento "${hit.phrase}" — presenta ulteriori risposte come inutili per chiudere il dibattito.`
      : "Nessun linguaggio di inutilità della risposta o esaurimento difensivo rilevato.",
  },
  74: {
    name: "Attacco alla credibilità di chi domanda ('sei così sospettoso', 'sei paranoico')",
    detail: (hit) => hit.triggered
      ? `Frase di attacco al carattere "${hit.phrase}" — presenta il sospetto di chi domanda come un difetto personale per screditare le domande.`
      : "Nessun attacco alla credibilità di chi domanda rilevato.",
  },
  75: {
    name: 'Negazione assoluta ("non ti ho mai mentito su nulla")',
    detail: (hit) => hit.triggered
      ? `Negazione categorica "${hit.phrase}" — affermare un'onestà totale su tutto e per sempre, un pattern che spesso accompagna la difensività piuttosto che una vera trasparenza.`
      : "Nessun linguaggio di negazione categorica rilevato.",
  },
  76: {
    name: "Riassunto vago della cronologia / dettagli lasciati in sospeso ('è più o meno quello che è successo')",
    detail: (hit) => hit.triggered
      ? `Formulazione vaga sulla cronologia "${hit.phrase}" — una sequenza generica chiusa con un riassunto invece che con i dettagli richiesti.`
      : "Nessun riassunto vago della cronologia rilevato.",
  },
  77: {
    name: "Rifiuto della responsabilità su un aggiornamento richiesto ('non pensavo di dover riferire ogni tappa')",
    detail: (hit) => hit.triggered
      ? `Frase che riframa la richiesta "${hit.phrase}" — tratta la richiesta di aggiornamento come una pretesa irragionevole invece di rispondere.`
      : "Nessun rifiuto della responsabilità su un aggiornamento richiesto rilevato.",
  },
  78: {
    name: "Spiegazioni alternative che spostano la responsabilità ('forse hai speso tu', 'o forse qualcuno l'ha spostato')",
    detail: (hit) => hit.triggered
      ? `Spiegazioni alternative "${hit.phrase}" — indica un altro colpevole o un'altra versione delle tue azioni invece dei dettagli richiesti.`
      : "Nessuna spiegazione alternativa che sposta la responsabilità rilevata.",
  },
  79: {
    name: "Ammissione di una modifica nascosta a un documento condiviso",
    detail: (hit) => hit.triggered
      ? `Modifica ammessa "${hit.phrase}" — il documento è stato cambiato dopo che l'avevi già visto, senza dirlo.`
      : "Nessuna ammissione di modifica nascosta rilevata.",
  },
  80: {
    name: 'Omissione ammessa ("non ti ho detto niente")',
    detail: (hit) => hit.triggered
      ? `Omissione ammessa "${hit.phrase}" — la modifica è stata taciuta invece di essere dichiarata.`
      : "Nessuna omissione ammessa rilevata.",
  },
  81: {
    name: 'Richiesta di lasciare la cosa fuori dal registro ("non riaprire la cronologia")',
    detail: (hit) => hit.triggered
      ? `Richiesta di soppressione "${hit.phrase}" — ti chiede di non sollevare, riaprire o controllare la questione.`
      : "Nessuna richiesta di lasciare la cosa fuori dal registro rilevata.",
  },
  82: {
    name: 'Proposta di procedere con la versione modificata ("teniamo i dati aggiornati")',
    detail: (hit) => hit.triggered
      ? `Proposta "${hit.phrase}" — tenere la versione modificata e proseguire da li.`
      : "Nessuna proposta di procedere con la versione modificata rilevata.",
  },
  83: {
    name: "Peso dei favori passati usato come leva ('ci sono sempre stato per te')",
    detail: (hit) => hit.triggered
      ? `Leva sui favori passati "${hit.phrase}" — la lealtà passata viene portata a risposta del reclamo presente, così l'episodio viene pesato contro una storia di buon comportamento invece di essere affrontato.`
      : "Nessun uso dei favori passati come leva rilevato.",
      },
      84: {
      name: "Deflessione sul bias precedente ('eri già arrabbiato con me la settimana scorsa, forse per questo ti sembra più grande')",
      detail: (hit) => hit.triggered
      ? `Formulazione sul bias precedente "${hit.phrase}" — il fastidio presente viene spiegato come strascico di un'irritazione precedente invece di essere affrontato.`
      : "Nessuna deflessione sul bias precedente rilevata.",
      },
      85: {
      name: "Questione pratica trasformata in un giudizio sul carattere ('trasformare un problema di orari in un'accusa sul mio carattere')",
      detail: (hit) => hit.triggered
      ? `Inquadramento sul carattere "${hit.phrase}" — una questione pratica viene trasformata in un giudizio su chi sei, così la domanda resta senza risposta.`
      : "Nessuna questione pratica trasformata in un giudizio sul carattere rilevata.",
      },
      86: {
      name: "Ripetizione circolare (scuse ripetute, stessa richiesta riformulata, punto su cui si torna)",
      detail: (hit) => hit.triggered
      ? `Il messaggio torna su se stesso: ${(hit.matches || []).join("; ")}. Si ripassa un terreno già coperto invece di far avanzare il racconto.`
      : "Nessuna ripetizione circolare rilevata.",
      },
      87: {
      name: "Colpa non nominata (si ammette un torto senza mai dire cosa è stato fatto)",
      detail: (hit) => hit.triggered
      ? `Ammissione "${hit.phrase}" senza alcun atto nominato nel messaggio — il dispiacere c'è, ma non riguarda mai qualcosa di preciso, quindi non c'è nulla da cui rispondere o da rimediare.`
      : "Nessuna ammissione astratta di colpa rilevata.",
      },
      89: {
      name: "Sentimenti dell'altro scritti al posto suo (si prevede cosa prova, ha deciso o farà)",
      detail: (hit) => hit.triggered
      ? `I sentimenti di chi legge vengono decisi per lui ${(hit.matches || []).length} volte — il suo stato interiore viene stabilito invece che chiesto, così la conversazione si chiude pur sembrando aperta.`
      : "Nessuna scrittura dei sentimenti dell'altro rilevata.",
      },
      96: {
      name: "Congedo chiuso che lascia un aggancio (addio più linguaggio di legame permanente)",
      detail: (hit) => hit.triggered
      ? `Il congedo unisce "${hit.phrase}" a un legame permanente — il messaggio si dichiara definitivo mentre lega chi scrive a chi legge per sempre, così la fine è anche un invito a tornare.`
      : "Nessun congedo che lascia un aggancio rilevato.",
      },
      97: {
      name: "Precisione non richiesta (dieci minuti al massimo…)",
      detail: (hit) => hit.triggered
      ? `Una cifra esatta viene offerta senza che nessuno l'abbia chiesta ("${hit.phrase}") — la precisione serve a farsi credere più che a rispondere, e si legge come un dettaglio provato a memoria.`
      : "Nessuna precisione non richiesta rilevata.",
      },
      88: {
      name: "Fiducia richiesta al posto di un resoconto",
      detail: (hit) => hit.triggered
      ? `La fiducia viene chiesta invece di un resoconto ("${hit.phrase}") — si domanda di credere anziché dire cosa è successo, così la questione diventa se ti fidi di lui, non cosa ha fatto.`
      : "Nessuna richiesta di fiducia al posto di un resoconto.",
      },
      90: {
      name: "Carattere difeso invece del fatto spiegato",
      detail: (hit) => hit.triggered
      ? `La difesa riguarda chi è ("${hit.phrase}"), non ciò che è stato chiesto — il carattere finisce sotto processo al posto del fatto, e una buona indole viene offerta dove era dovuto un resoconto.`
      : "Nessuna difesa del carattere al posto di una risposta.",
      },
      91: {
      name: "Negazione al condizionale (cosa avrebbe fatto, non cosa ha fatto)",
      detail: (hit) => hit.triggered
      ? `La negazione si regge su un'ipotesi ("${hit.phrase}") — nega ciò che una persona come lui avrebbe fatto in una storia che ha scritto, che non è negare ciò che è successo.`
      : "Nessuna negazione al condizionale.",
      },
      92: {
      name: "Attacco alla fonte invece che alla richiesta",
      detail: (hit) => hit.triggered
      ? `La domanda si sposta su chi l'ha detto ("${hit.phrase}") invece che sulla verità — chi l'ha riferito finisce sotto processo, così la richiesta non va mai affrontata.`
      : "Nessun attacco alla fonte della richiesta.",
      },
      93: {
      name: "Confessione civetta (una piccola cosa concessa con enfasi)",
      detail: (hit) => hit.triggered
      ? `Un punto minore viene concesso e l'argomento chiuso nello stesso respiro ("${hit.phrase}") — l'ammissione è vera, quindi sembra onestà, mentre ciò che era davvero in questione non viene mai toccato.`
      : "Nessuna confessione civetta rilevata.",
      },
      94: {
      name: "Il fatto ridefinito invece che spiegato",
      detail: (hit) => hit.triggered
      ? `Si discute il significato del fatto ("${hit.phrase}") invece del fatto stesso — se non è mentire per definizione, non c'è nulla da spiegare.`
      : "Nessuna ridefinizione del fatto.",
      },
      95: {
      name: "Garanzia per interposta persona (altri offerti come prova)",
      detail: (hit) => hit.triggered
      ? `Altre persone vengono offerte come prova ("${hit.phrase}") — si schierano testimoni al posto di un resoconto, anche se nessuno di loro era presente nel punto in discussione.`
      : "Nessuna garanzia per interposta persona.",
      },
      };

// Italian summary opinions + prefixes (mirror the English ones in analyzeText)
export const IT_OPINIONS = [
  "Qui non c'è niente che suoni un campanello d'allarme — il linguaggio scorre diretto e coerente.",
  "Solo alcuni marcatori sono emersi — questo pende verso il sincero, ma resta attento.",
  "Un gruppo moderato di marcatori è comparso — vale la pena prestare più attenzione.",
  "Una concentrazione notevole di marcatori è emersa — è il caso di usare cautela.",
  "Una densità preoccupante di marcatori è stata rilevata — prendi questo messaggio sul serio.",
  "Un volume incriminante di marcatori si è attivato — l'inganno sembra probabile.",
  "Un numero schiacciante di marcatori si è attivato — questo segnala fortemente l'inganno.",
];

export const IT_PREFIXES = [
  "Il messaggio non mostra marcatori segnalati.",
  "Un paio di marcatori linguistici e comportamentali sono emersi in questo messaggio.",
  "Alcuni marcatori linguistici e comportamentali sono stati segnalati in questo messaggio.",
  "Diversi marcatori linguistici e comportamentali sono stati segnalati in questo messaggio.",
];

export const IT_MARKER_BANDS = [
  "assenza di marcatori ingannevoli definitivi",
  "lieve presenza di marcatori ingannevoli",
  "presenza di marcatori ingannevoli",
  "presenza sostanziale di marcatori ingannevoli",
  "presenza incriminante di marcatori ingannevoli",
  "presenza schiacciante di marcatori ingannevoli",
];

export const IT_VERDICTS = {
  truthful: "Sincero",
  deceitful: "Ingannevole",
  likelyTruthful: "Probabilmente sincero",
  likelyDeceitful: "Probabilmente ingannevole",
};