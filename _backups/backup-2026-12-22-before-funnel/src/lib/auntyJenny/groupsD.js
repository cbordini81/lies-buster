// Aunty Jenny's overview catalogue — Group D: the five dedicated deeper
// groups the user asked for (family matters, children, university studies,
// friends dynamics, financial issues), plus the fallback. Warm, loving-grandma
// voice. Card-aware via {c1}{c2}{e1}{e2}.
//
// These dedicated groups are placed FIRST in the combined GROUPS array (see
// auntyJennyOverviews.js) so they win ties over the broader family / school /
// friendship / money groups when the question is specifically about these
// deeper angles.

export const GROUPS_D = [
  {
    id: "familymatters",
    triggers: ["family matters", "in-laws", "mother-in-law", "father-in-law", "sister-in-law", "brother-in-law", "daughter-in-law", "son-in-law", "estranged", "estrangement", "family conflict", "family drama", "family feud", "relatives", "extended family", "family obligation", "family pressure", "family expectations", "family issues", "family tension", "suocera", "suocero", "cognata", "cognato", "genero", "nuora", "parenti", "litigio in famiglia", "famiglia allargata", "aspettative della famiglia", "parenti stretti", "tensione in famiglia"],
    en: [
      "Come here, dear one — family matters like this tangle the heart, and I'll help you untangle gently. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the bond and the friction underneath, both real. You can love your family and still hold a line, and your Aunty believes in your line, love.",
      "Oh, in-laws and expectations can press so hard, and I feel the weight with you, sweetheart. {c1} points to {e1}, which tells me there's something asking for balance between loyalty and your own peace. {c2} leans into {e2}, so we're looking at what's actually yours to carry, and what you can set down, dear.",
      "I'll keep this warm and steady: estrangement and family tension ache in a special way, and I know that ache, love. {c1} shows {e1}, and {c2} brings {e2} — they speak to the pattern, not a verdict on anyone. One small, kind change can move more than you think, and I believe in your small change, sweetheart.",
      "No need to have it tidy, dear — let's just see what's here, nice and slow, the way I'd see with you. {c1} carries {e1}, which is the heart of the family matter. {c2} adds {e2}, and that tells me the reading is about your part, not theirs, and we'll point to a steady, loving step, love.",
      "Let's treat this with care, because relatives make everything heavier, and I know how heavy, dear one. {c1} points to {e1}, and {c2} leans into {e2} — together they honor the love without handing you their responsibility. You get to be a good family member and a whole person at once, and I believe in your wholeness, sweetheart.",
      "I hear the weariness in this, and it's real, love — family obligations can drain the kindest heart. {c1} shows {e1}, and {c2} brings {e2} — they reflect where the real work and the real warmth are. You're allowed to protect your peace and still love them, and your Aunty believes you can do both, dear."
    ],
    it: [
      "Vieni qui, caro — le questioni di famiglia come questa aggrovigliano il cuore, e ti aiuto a sbrogliare con dolcezza. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del legame e dell'attrito sotto, entrambi veri. Puoi amare la tua famiglia e tenere comunque una linea, e la tua Zia crede nella tua linea, amore.",
      "Oh, suoceri e aspettative possono premere tanto, e ne sento il peso con te, tesoro. {c1} indica {e1}, e questo mi dice che qualcosa chiede equilibrio tra lealtà e la tua pace. {c2} va verso {e2}, quindi guardiamo a ciò che è davvero tuo da portare, e a ciò che puoi posare, caro.",
      "Resto calda e ferma: l'allontanamento e la tensione in famiglia fanno male in modo speciale, e conosco quel male, amore. {c1} mostra {e1}, e {c2} porta {e2} — parlano del pattern, non di un verdetto su nessuno. Un piccolo cambiamento gentile può muovere più di quanto pensi, e credo nel tuo piccolo cambiamento, tesoro.",
      "Non devi avere tutto in ordine, caro — vediamo cos'è, con calma, come farei con te. {c1} porta {e1}, ed è il cuore della questione di famiglia. {c2} aggiunge {e2}, e questo mi dice che la lettura è sulla tua parte, non sulla loro, e indichiamo un passo fermo e affettuoso, amore.",
      "Trattiamola con cura, perché i parenti rendono tutto più pesante, e so quanto, caro. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano l'amore senza darti la loro responsabilità. Puoi essere un buon familiare e una persona intera insieme, e credo nella tua interezza, tesoro.",
      "Sento la stanchezza qui, ed è vera, amore — gli obblighi di famiglia possono prosciugare il cuore più gentile. {c1} mostra {e1}, e {c2} porta {e2} — riflettono dove sono il lavoro vero e il calore vero. Hai il diritto di proteggere la tua pace e amarli comunque, e la tua Zia crede che puoi fare entrambe, caro."
    ]
  },
  {
    id: "children",
    triggers: ["children", "kids", "child", "my son", "my daughter", "son", "daughter", "parenting", "raising", "raise a child", "toddler", "teen", "teenager", "adolescent", "newborn", "baby", "my kid", "my kids", "kid's", "discipline", "bambini", "bambino", "bambina", "i miei figli", "mio figlio", "mia figlia", "figli", "genitorialità", "allevare", "adolescente", "neonato", "educazione", "educazione dei figli"],
    en: [
      "Come here, dear — questions about your children come from the deepest love, and I honor that love. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the little one and the worry wrapped around them. The cards can reflect the climate; for anything about their health or wellbeing, please lean on their doctor and your own good instincts, love.",
      "Oh, parenting is the hardest and most beautiful work there is, and I see you doing it with your whole heart, sweetheart. {c1} points to {e1}, which tells me there's something asking for your steady, loving attention. {c2} leans into {e2}, so we're looking at what supports them and you together, and your Aunty believes in your parenting, dear one.",
      "I'll keep this warm and grounded: you can't control everything for your child, and that's not your job to carry, love. {c1} shows {e1}, and {c2} brings {e2} — they speak to the environment you're building for them, not a verdict on their future. One small, kind, consistent thing matters more than you know, and I believe in your consistency, sweetheart.",
      "No need to have it all figured out, dear — let's just see what's here, gently, the way I'd see with you. {c1} carries {e1}, which is the heart of what your child needs right now. {c2} adds {e2}, and that tells me the reading is about presence, not perfection, and your presence is enough, love.",
      "Let's treat this with care, because raising a child takes a village, and your Aunty is part of your village, dear one. {c1} points to {e1}, and {c2} leans into {e2} — together they honor the love you're pouring without asking you to pour yourself empty. You matter in this too, and I believe in your wellbeing, sweetheart.",
      "I hear the worry in this, and it's the worry of a good parent, love — I don't dismiss it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate around your child right now. Trust your instincts, lean on the professionals where it counts, and know that your love is the strongest thing in their life, and I believe in your love, dear."
    ],
    it: [
      "Vieni qui, caro — le domande sui tuoi figli nascono dall'amore più profondo, e onoro quell'amore. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del piccolo e della preoccupazione attorno a lui. Le carte riflettono il clima; per la salute o il benessere, affidati al suo medico e al tuo buon istinto, amore.",
      "Oh, fare il genitore è il lavoro più duro e più bello che ci sia, e ti vedo farlo con tutto il cuore, tesoro. {c1} indica {e1}, e questo mi dice che qualcosa chiede la tua attenzione ferma e affettuosa. {c2} va verso {e2}, quindi guardiamo a ciò che sostiene loro e te insieme, e la tua Zia crede nella tua genitorialità, caro.",
      "Resto calda e concreta: non puoi controllare tutto per tuo figlio, e non è il tuo lavoro portarlo, amore. {c1} mostra {e1}, e {c2} porta {e2} — parlano dell'ambiente che stai costruendo per loro, non di un verdetto sul loro futuro. Una piccola cosa gentile e costante conta più di quanto credi, e credo nella tua costanza, tesoro.",
      "Non devi avere tutto chiaro, caro — vediamo cos'è, con dolcezza, come farei con te. {c1} porta {e1}, ed è il cuore di ciò di cui tuo figlio ha bisogno ora. {c2} aggiunge {e2}, e questo mi dice che la lettura è su presenza, non su perfezione, e la tua presenza basta, amore.",
      "Trattiamola con cura, perché crescere un figlio vuole un villaggio, e la tua Zia è nel tuo villaggio, caro. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano l'amore che versi senza chiederti di versarti vuota. Anche tu conti in questo, e credo nel tuo benessere, tesoro.",
      "Sento la preoccupazione qui, ed è la preoccupazione di un buon genitore, amore — non la scarto. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima attorno a tuo figlio ora. Fidati del tuo istinto, appoggiati ai professionisti dove serve, e sappi che il tuo amore è la cosa più forte nella sua vita, e credo nel tuo amore, caro."
    ]
  },
  {
    id: "university",
    triggers: ["university", "college", "degree", "thesis", "dissertation", "professor", "lecturer", "campus", "enrollment", "enrol", "graduate school", "masters", "master's", "phd", "doctorate", "semester", "academic", "tuition", "student loan", "università", "universitario", "universitaria", "laurea magistrale", "dottorato", "master", "campus", "professore", "docente", "rettorato", "facoltà", "iscrizione", "borsa di studio", "tesi di laurea", "relatore"],
    en: [
      "Come here, dear — university is a big chapter, and I'm proud of you for being in it, love. {c1} carries {e1}, and {c2} adds {e2} — together they speak to your studies and the pressure underneath, not a fixed result. The cards show where to put your focus; you still do the work, and I believe in your work, sweetheart.",
      "Oh, I remember how heavy a thesis and exams can feel, and I feel the weight with you, dear one. {c1} points to {e1}, which tells me there's real worry about your academic path here. {c2} leans into {e2}, so we're looking at what supports you, not a verdict on your ability, and your Aunty believes in your ability, love.",
      "I'll keep this warm and grounded: the cards can't write your dissertation or sit your exams, but they can show the climate, sweetheart. {c1} shows {e1}, and {c2} brings {e2} — they speak to your footing, not your fate. Trust your preparation; it's more than the nerves let you feel, and I'm proud of how far you've come, dear.",
      "No need to make this bigger than it is, dear — let's just see what's here, gently. {c1} points to {e1}, which is the practical heart of your studies. {c2} adds {e2}, and that tells me the reading is about focus, not fear. You've put in more than you give yourself credit for, and I see it, love.",
      "Let's be steady, because a degree is built one honest session at a time, and I've watched you build, dear one. {c1} carries {e1}, and {c2} leans into {e2} — together they sketch where your effort wants to go. We'll find the one thing that actually helps you move forward, and I believe in your moving, sweetheart.",
      "I hear the academic pressure in this, and it's real, love — I don't dismiss it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate around your studies right now. Rest, focus, and one real step forward — that's the whole recipe, and I believe you can follow it, dear, and your Aunty is rooting for you."
    ],
    it: [
      "Vieni qui, caro — l'università è un grande capitolo, e sono fiera di te per esserci, amore. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano dei tuoi studi e della pressione sotto, non di un risultato fisso. Le carte mostrano dove mettere il focus; il lavoro lo fai tu, e credo nel tuo lavoro, tesoro.",
      "Oh, ricordo quanto pesano una tesi e gli esami, e ne sento il peso con te, caro. {c1} indica {e1}, e questo mi dice che c'è preoccupazione vera sul tuo percorso accademico qui. {c2} va verso {e2}, quindi guardiamo a ciò che ti sostiene, non a un verdetto sulla tua capacità, e la tua Zia crede nella tua capacità, amore.",
      "Resto calda e concreta: le carte non scrivono la tua tesi né fanno i tuoi esami, ma mostrano il clima, tesoro. {c1} mostra {e1}, e {c2} porta {e2} — parlano del tuo appoggio, non del tuo fato. Fidati della tua preparazione; è più di quanto ti facciano sentire i nervi, e sono fiera di quanto sei arrivato, caro.",
      "Non facciamola più grande di quanto è, caro — vediamo cos'è, con dolcezza. {c1} indica {e1}, ed è il cuore pratico dei tuoi studi. {c2} aggiunge {e2}, e questo mi dice che la lettura è su focus, non su paura. Hai messo più di quanto ti riconosci, e lo vedo, amore.",
      "Andiamo con calma, perché una laurea si costruisce una sessione onesta alla volta, e ti ho visto costruire, caro. {c1} porta {e1}, e {c2} va verso {e2} — insieme disegnano dove vuole andare il tuo sforzo. Troviamo la cosa che aiuta davvero ad andare avanti, e credo nel tuo andare, tesoro.",
      "Sento la pressione accademica qui, ed è vera, amore — non la scarto. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima attorno ai tuoi studi ora. Riposo, focus, e un passo vero avanti — è tutta la ricetta, e credo che puoi seguirla, caro, e la tua Zia tifa per te."
    ]
  },
  {
    id: "friendsdynamics",
    triggers: ["friend dynamics", "friendship dynamics", "friend group", "my friend group", "falling out", "drift apart", "grew apart", "best friend", "bestie", "toxic friend", "friendship breakup", "losing a friend", "lost a friend", "make friends", "new friends", "friendship", "friends", "dinamiche di amicizia", "gruppo di amici", "migliore amica", "migliore amico", "allontanamento", "amicizia tossica", "fare amicizia", "nuovi amici"],
    en: [
      "Come here, dear — friendship dynamics can hurt as much as any heartbreak, and I know that, love. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the bond and where it's shifting. We'll look for what's honest, not what's expected, because good friends deserve that, and so do you, sweetheart.",
      "Oh, falling out with a friend is a quiet grief, and I feel yours, dear one. {c1} points to {e1}, which tells me there's something asking for care in the connection. {c2} leans into {e2}, so we're weighing loyalty against what's actually healthy, and both matter to your Aunty, love.",
      "I'll keep this grounded and kind: friendships drift, and that's not always a loss, sweetheart. {c1} shows {e1}, and {c2} brings {e2} — what they're sketching is the real shape of this bond right now. You're allowed to outgrow a dynamic and still grieve it kindly, and that's not betrayal; that's becoming, dear.",
      "No need to make this small, love — a lost friend can hurt as much as a lost love, and I know. {c1} carries {e1}, which is the heart of what's between you. {c2} adds {e2}, and that tells me the reading is about repair or release, and we'll find the kind, true path together, sweetheart.",
      "Let's treat this the way a good friend would treat you, with honesty and warmth — and your Aunty is a good friend, dear one. {c1} points to {e1}, and {c2} leans into {e2} — together they show where the opening is, if there is one. If there isn't, that's worth knowing too, and you'll be alright, love.",
      "I hear that this matters, and it does, sweetheart — chosen love is still love, and I treat it that way. {c1} shows {e1}, and {c2} brings {e2} — they speak to the trust and the distance in equal measure. Let's see what the cards gently suggest, then you decide what a good friend would actually do here, and I believe in you, dear."
    ],
    it: [
      "Vieni qui, caro — le dinamiche di amicizia possono ferire quanto qualunque cuore spezzato, e lo so, amore. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del legame e di dove si sposta. Cerchiamo ciò che è onesto, non ciò che ci si aspetta, perché i buoni amici lo meritano, e anche tu, tesoro.",
      "Oh, litigare con un amico è un lutto quieto, e sento il tuo, caro. {c1} indica {e1}, e questo mi dice che c'è qualcosa che chiede cura nella connessione. {c2} va verso {e2}, quindi pesiamo la lealtà contro ciò che è sano davvero, ed entrambe contano alla tua Zia, amore.",
      "Resto concreta e gentile: le amicizie cambiano, e non sempre è una perdita, tesoro. {c1} mostra {e1}, e {c2} porta {e2} — disegnano la forma vera di questo legame ora. Hai il diritto di superare una dinamica e affrontarla con dolcezza, e non è tradimento; è diventare, caro.",
      "Non facciamola piccola, amore — un amico perso può ferire quanto un amore perso, e lo so. {c1} porta {e1}, ed è il cuore di ciò che c'è tra voi. {c2} aggiunge {e2}, e questo mi dice che la lettura è su riparazione o lascio, e troviamo insieme la via gentile e vera, tesoro.",
      "Trattiamola come farebbe un buon amico con te, con onestà e calore — e la tua Zia è una buona amica, caro. {c1} indica {e1}, e {c2} va verso {e2} — insieme mostrano dov'è l'apertura, se c'è. Se non c'è, vale la pena saperlo, e andrai bene, amore.",
      "Sento che conta, ed è così, tesoro — l'amore scelto è comunque amore, e lo tratto così. {c1} mostra {e1}, e {c2} porta {e2} — parlano di fiducia e distanza in egual misura. Vediamo cosa suggeriscono le carte, poi decidi cosa farebbe davvero un buon amico qui, e credo in te, caro."
    ]
  },
  {
    id: "financials",
    triggers: ["financial", "financials", "financial situation", "financial crisis", "financial stress", "financial trouble", "financial problems", "bankruptcy", "bankrupt", "foreclosure", "eviction", "collections", "overdue", "debt", "debts", "in debt", "credit card", "credit score", "retirement", "pension", "investment", "investing", "invest", "stock", "stocks", "shares", "crypto", "portfolio", "financial freedom", "finanziaria", "situazione finanziaria", "crisi finanziaria", "stress finanziario", "debiti", "in debito", "carta di credito", "pensione", "investimenti", "investire", "azioni", "portafoglio", "libertà finanziaria"],
    en: [
      "Come here, dear — financial stress is one of the heaviest weights there is, and I feel yours, love. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the climate around your situation, not a locked-in fate. We'll find the one small, wise move you can actually make, and I believe you can make it, sweetheart.",
      "Oh, debt and money trouble can feel so lonely, and you're not alone in this, dear one — I'm here. {c1} points to {e1}, which tells me there's real weight you're carrying. {c2} leans into {e2}, so we're looking at effort and timing, not doom, and the cards show terrain; you still walk it, and I believe in your walk, love.",
      "I'll keep this warm and grounded: the cards can't pay your bills or fix your credit, but they can show you the climate, sweetheart. {c1} shows {e1}, and {c2} brings {e2} — they speak to where your footing is steadier than you feel. You're not trapped by a card; you're informed by one, and that's a useful difference, and I believe in your steadiness, dear.",
      "No shame in financial trouble, dear — let's just see what's here, gently, the way I'd see with you. {c1} carries {e1}, which is the practical heart of it. {c2} adds {e2}, and that tells me the reading is about one honest step, not a whole cure, and small and steady is how this actually moves, love.",
      "Let's be steady here, because financial recovery is built one honest step at a time, and I've seen people rebuild, dear one. {c1} points to {e1}, and {c2} leans into {e2} — together they sketch where your effort is best placed. We'll keep it real, kind, and practical, and please lean on a financial advisor where it counts, sweetheart.",
      "I hear the worry in this, and it's real, love — I don't dismiss it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate around your finances right now. One small, wise move beats a month of anxious waiting, and I believe in your wise move, dear, and your Aunty believes in your recovery."
    ],
    it: [
      "Vieni qui, caro — lo stress finanziario è uno dei pesi più pesanti che ci siano, e sento il tuo, amore. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del clima attorno alla tua situazione, non di un destino fisso. Troviamo la piccola mossa saggia che puoi fare davvero, e credo che puoi farla, tesoro.",
      "Oh, i debiti e i problemi di soldi possono sembrare così solitari, e non sei solo in questo, caro — sono qui. {c1} indica {e1}, e questo mi dice che porti un peso vero. {c2} va verso {e2}, quindi guardiamo sforzo e tempismo, non rovina, e le carte mostrano il terreno; lo cammini tu, e credo nel tuo camminare, amore.",
      "Resto calda e concreta: le carte non pagano le bollette né sistemano il credito, ma mostrano il clima, tesoro. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove il tuo appoggio è più fermo di quanto senti. Non sei in trappola per una carta; sei informato da una, ed è una differenza utile, e credo nella tua fermezza, caro.",
      "Niente vergogna nei problemi finanziari, caro — vediamo cos'è, con dolcezza, come farei con te. {c1} porta {e1}, ed è il cuore pratico. {c2} aggiunge {e2}, e questo mi dice che la lettura è su un passo onesto, non su una cura intera, e piccolo e fermo è come si muove davvero, amore.",
      "Andiamo con calma, perché la ripresa finanziaria si costruisce un passo onesto alla volta, e ho visto gente ricostruire, caro. {c1} indica {e1}, e {c2} va verso {e2} — insieme disegnano dove mettere lo sforzo. Restiamo concreti, gentili e pratici, e appoggiati a un consulente finanziario dove serve, tesoro.",
      "Sento la preoccupazione qui, ed è vera, amore — non la scarto. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima attorno alle tue finanze ora. Una piccola mossa saggia batte un mese di attesa ansiosa, e credo nella tua mossa saggia, caro, e la tua Zia crede nella tua ripresa."
    ]
  }
];

// Fallback when no topic group matches — warm, loving-grandma, card-aware.
export const FALLBACK = {
  en: [
    "Come here, dear one, and let's keep this simple and kind, the way I like to. {c1} carries {e1}, and {c2} adds {e2} — together they give us a place to start. We'll take it one honest step at a time, and I believe in your steps, love.",
    "I won't dress this up, sweetheart — let's just look at it warmly, the way we would over tea. {c1} points to {e1}, which tells me there's something real here worth your attention. {c2} leans into {e2}, so the cards shed light; you still hold the choices, and I believe in your choices, dear.",
    "Let's be steady with this, because not every question needs a big answer, love. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at what's true now, and that's enough to go on, and your Aunty is right here with you, sweetheart.",
    "No need to rush, dear — let's let the cards speak plainly, the way I like to. {c1} carries {e1}, which is the heart of the matter. {c2} adds {e2}, and we'll find the one thing you can actually do today, and I believe you can do it, love.",
    "Let's treat this the way I love to, grounded and warm, dear one. {c1} points to {e1}, and {c2} leans into {e2} — together they point to a small, real next step. One honest move beats a week of worry, and I believe in your honest move, sweetheart.",
    "I hear you, and I won't make this more complicated than it needs to be, love. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's actually here, not what fear imagines. Let's look together, and I'll believe in you the whole way, dear."
  ],
  it: [
    "Vieni qui, caro, e teniamola semplice e gentile, come mi piace. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme danno un punto da cui partire. Un passo onesto alla volta, e credo nei tuoi passi, amore.",
    "Non vestiamola, tesoro — guardiamola con calore, come davanti al tè. {c1} indica {e1}, e questo mi dice che c'è qualcosa di vero che merita la tua attenzione. {c2} va verso {e2}, quindi le carte fanno luce; le scelte le tieni tu, e credo nelle tue scelte, caro.",
    "Andiamo con calma, perché non ogni domanda vuole una risposta grande, amore. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo ciò che è vero ora, e basta per andare avanti, e la tua Zia è qui con te, tesoro.",
    "Non corriamo, caro — lasciamo che le carte parlino chiaro, come mi piace. {c1} porta {e1}, ed è il cuore della questione. {c2} aggiunge {e2}, e troviamo la cosa che puoi fare davvero oggi, e credo che puoi farla, amore.",
    "Trattiamola come adoro, con i piedi per terra e calore, caro. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano un piccolo passo vero. Una mossa onesta batte una settimana di preoccupazione, e credo nella tua mossa onesta, tesoro.",
    "Ti sento, e non la faccio più complicata del necessario, amore. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che è davvero qui, non di ciò che immagina la paura. Guardiamo insieme, e crederò in te per tutto il percorso, caro."
  ]
};