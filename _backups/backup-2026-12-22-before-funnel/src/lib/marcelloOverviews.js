// Marcello's overview catalogue — a large, warm, grounded, practical,
// card-aware library of overview responses for the Tarot feature.
// Selected by matching whole-word topic triggers in the user's question,
// then weaving in the drawn cards' names and essences. No LLM call; fully
// local and deterministic.
//
// Voice: grounded, warm, practical, non-judgmental. Never harsh, never
// shaming, never claiming certainty. Health topics avoid medical conclusions
// and gently encourage appropriate professional care. Built from real-world
// research into what people actually ask tarot readers.

// --- helpers ---------------------------------------------------------------

function normalize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-zà-öò-ù0-9\s'-]/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function matchesWholeWord(normalized, trigger) {
  const t = trigger.trim().toLowerCase();
  if (!t) return false;
  const re = new RegExp("(?<![a-z0-9])" + escapeRegex(t) + "(?![a-z0-9])", "i");
  return re.test(normalized);
}

function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (h * 31 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

function buildCtx(cards, lang) {
  const names = cards.map((c) => c.name || "this card");
  const essences = cards.map((c) => c.essence || "the heart of the matter");
  const pad = (arr) => {
    while (arr.length < 3) arr.push(arr[arr.length - 1] || "this card");
    return arr;
  };
  const n = pad([...names]);
  const e = pad([...essences]);
  return { c1: n[0], c2: n[1], c3: n[2], e1: e[0], e2: e[1], e3: e[2] };
}

function fillTemplate(tpl, ctx) {
  return tpl
    .replace(/{c1}/g, ctx.c1)
    .replace(/{c2}/g, ctx.c2)
    .replace(/{c3}/g, ctx.c3)
    .replace(/{e1}/g, ctx.e1)
    .replace(/{e2}/g, ctx.e2)
    .replace(/{e3}/g, ctx.e3);
}

// --- topic groups ----------------------------------------------------------
// Order matters: specific topics come first so they win ties over generic
// groups like "self" or "questioning" (which match very common words).

const GROUPS = [
  {
    id: "breakup",
    triggers: ["breakup", "break up", "broke up", "come back", "coming back", "get back together", "get back with", "left me", "he left", "she left", "separation", "separated", "reconcile with my ex", "my ex", "ex boyfriend", "ex girlfriend", "ex partner", "ex husband", "ex wife", "ex come back", "will he come back", "will she come back", "will they come back", "tornare insieme", "tornare con", "rimettersi insieme", "mi ha lasciato", "mi ha lasciata", "separazione", "separato", "separata", "il mio ex", "la mia ex", "ex fidanzato", "ex fidanzata", "ex marito", "ex moglie", "tornerà", "tornerà da me", "si rimetteranno insieme"],
    en: [
      "Breakups leave a quiet echo, so let's sit with that first. I see {c1} here, and what it's showing me is {e1} — that's the real weather of this, not a countdown to a return. {c2} adds {e2}, which tells me the question underneath is whether this is a reunion or a rerun. We'll look honestly, without selling you false hope or false doom.",
      "I hear how much this weighs, and I won't dress it up. {c1} lands on {e1}, and {c2} brings {e2} — together they're less about whether they walk back through the door and more about what the door is actually made of. Sometimes the cards point to repair; sometimes to release. Either way, you get to choose what you open.",
      "Let's be straight with each other, because this one aches. {c1} carries {e1}, which tells me there's still a live thread between you — but a live thread isn't the same as a healthy one. {c2} adds {e2}, so we're weighing real repair against old patterns. The cards don't promise a return; they show you what a return would actually require.",
      "When someone asks about an ex, I slow down, because the heart wants an answer the cards can't honestly give. {c1} points to {e1}, and {c2} leans into {e2} — what they're sketching is the climate, not a date. If there's genuine change in the picture, we'll see it; if it's longing dressed as signs, we'll name that kindly too.",
      "I'll keep this warm and honest: {c1} shows {e1}, which is where the real question lives — not 'will they come back' but 'what would coming back actually mean for me?' {c2} adds {e2}, and that's your part in it. You're allowed to want them back and still protect yourself at the same time.",
      "Let's not let hope or fear run ahead of the cards. {c1} carries {e1}, and {c2} brings {e2} — together they speak to what's actually shifting between you two, if anything is. We'll look at what's real, and you'll decide what you can live with. That's always been your call, not the deck's."
    ],
    it: [
      "Le rotture lasciano un'eco silenziosa, quindi sediamoci prima su questo. Vedo {c1} qui, e quello che mi mostra è {e1} — è il clima vero di tutto questo, non un conto alla rovescia per un ritorno. {c2} aggiunge {e2}, e questo mi dice che la domanda sotto è se si tratta di un ritrovarsi o di un ripetersi. Guardiamo con onestà, senza venderti false speranze o false rovine.",
      "Sento quanto pesa, e non lo vesto. {c1} atterra su {e1}, e {c2} porta {e2} — insieme sono meno sul se tornerà dalla porta e più su cosa sia fatta davvero quella porta. A volte le carte indicano riparazione, a volte lasciare. In ogni caso, scegli tu cosa aprire.",
      "Siamo diretti, perché questo fa male. {c1} porta {e1}, e questo mi dice che c'è ancora un filo vivo tra voi — ma un filo vivo non è la stessa cosa di un filo sano. {c2} aggiunge {e2}, quindi pesiamo la riparazione vera contro i vecchi schemi. Le carte non promettono un ritorno; mostrano cosa richiederebbe davvero.",
      "Quando si chiede di un ex, io rallento, perché il cuore vuole una risposta che le carte non possono dare onestamente. {c1} indica {e1}, e {c2} va verso {e2} — disegnano il clima, non una data. Se c'è un cambiamento vero nel quadro, lo vedremo; se è nostalgia travestita da segni, lo nomineremo con gentilezza.",
      "Resto caldo e onesto: {c1} mostra {e1}, ed è dove vive la domanda vera — non 'tornerà' ma 'cosa significherebbe davvero per me il ritorno?' {c2} aggiunge {e2}, e quella è la tua parte. Puoi desiderare che torni e proteggerti comunque, insieme.",
      "Non lasciamo che speranza o paura corrano avanti alle carte. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di cosa si muove davvero tra voi due, se qualcosa si muove. Guardiamo ciò che è reale, e decidi tu cosa puoi reggere. È sempre stata una tua scelta, non del mazzo."
    ]
  },
  {
    id: "marriage",
    triggers: ["marriage", "marry", "married", "marrying", "wedding", "propose", "proposal", "engagement", "engaged", "engagement ring", "walk down the aisle", "matrimony", "matrimonio", "sposare", "sposato", "sposata", "nozze", "proposta", "fidanzamento", "fidanzato", "fidanzata", "anello di fidanzamento", "sposarsi", "altare"],
    en: [
      "Marriage questions carry a lot of hope, so let's hold that gently. {c1} shows up with {e1}, and {c2} adds {e2} — together they speak to commitment and timing, not to a guaranteed date. We'll look at what the cards actually support, and you'll weigh that against what you know in your gut.",
      "Let's be warm and practical here, because a wedding is a promise, not a prophecy. {c1} carries {e1}, which tells me the foundation is what matters most right now. {c2} leans into {e2}, so we're looking at readiness, not just romance. The cards show the ground you'd build on; you decide whether to build.",
      "I'll keep this honest: {c1} points to {e1}, and {c2} brings {e2} — they're less about 'will it happen' and more about 'what kind of union is forming.' A strong marriage is built, not foretold. We'll find the one thing the cards say is worth tending before anything else.",
      "When commitment is the question, I like to look at what's solid, not just what's sweet. {c1} shows {e1}, and {c2} adds {e2} — together they tell me where the real work and the real warmth are. You're allowed to want the ring and still ask the hard questions. Both are wise.",
      "Let's not put the cart before the horse. {c1} carries {e1}, which is the heart of where the two of you actually stand. {c2} brings {e2}, so we're weighing intention against timing. The cards can't set the date, but they can show you whether the ground is steady enough to stand a promise on.",
      "I hear the hope in this, and I honor it. {c1} points to {e1}, and {c2} leans into {e2} — together they sketch the union that's forming, not the one you're afraid won't. Let's see what's real, and let that inform your next honest conversation with them."
    ],
    it: [
      "Le domande di matrimonio portano molta speranza, quindi teniamola con dolcezza. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di impegno e tempismo, non di una data garantita. Guardiamo cosa sostengono davvero le carte, e tu pesalo contro quello che senti nella pancia.",
      "Siamo caldi e pratici, perché un matrimonio è una promessa, non una profezia. {c1} porta {e1}, e questo mi dice che conta di più la base ora. {c2} va verso {e2}, quindi guardiamo alla prontezza, non solo al romanticismo. Le carte mostrano il terreno su cui costruiresti; decidi tu se costruire.",
      "Resto onesto: {c1} indica {e1}, e {c2} porta {e2} — sono meno sul 'succederà' e più su 'che tipo di unione si sta formando'. Un matrimonio forte si costruisce, non si predice. Troviamo la cosa che le carte dicono valga la pena curare prima di tutto.",
      "Quando l'impegno è la domanda, mi piace guardare ciò che è solido, non solo ciò che è dolce. {c1} mostra {e1}, e {c2} aggiunge {e2} — insieme mi dicono dove sono il lavoro vero e il calore vero. Puoi volere l'anello e fare comunque le domande difficili. Entrambe sono sagge.",
      "Non mettiamo il carro davanti ai buoi. {c1} porta {e1}, ed è il cuore di dove siete davvero voi due. {c2} aggiunge {e2}, quindi pesiamo l'intenzione contro il tempismo. Le carte non fissano la data, ma mostrano se il terreno è abbastanza fermo da reggere una promessa.",
      "Sento la speranza qui, e la onoro. {c1} indica {e1}, e {c2} va verso {e2} — insieme disegnano l'unione che si forma, non quella che temi non avvenga. Vediamo cos'è reale, e lascia che informi la tua prossima conversazione onesta con loro."
    ]
  },
  {
    id: "cheating",
    triggers: ["cheat", "cheating", "cheated", "affair", "infidelity", "unfaithful", "other woman", "other man", "someone else", "secretly", "sneaking", "flirting", "flirt", "tradimento", "tradire", "tradisce", "mi tradisce", "mi tradito", "amante", "infedele", "l'altra", "l'altro", "un'altra", "un altro", "di nascosto", "flirtare"],
    en: [
      "This is a hard question, and I won't sugarcoat it or sharpen it. {c1} carries {e1}, and {c2} adds {e2} — together they speak to trust and what's been shaking it. The cards can show the climate of honesty between you, but they can't prove a secret. We'll look at what's actually here, and you'll trust your own knowing too.",
      "Let's be careful and kind, because suspicion wounds even when it's right. {c1} points to {e1}, which tells me there's a question of faithfulness in the air. {c2} leans into {e2}, so we're weighing fear against fact. The cards reflect the energy; they don't play detective. Your gut and the real conversation matter here.",
      "I'll keep this steady: {c1} shows {e1}, and {c2} brings {e2} — what they're pointing to is the state of trust, not a verdict on a specific act. If something feels off, that feeling deserves respect, and so does the truth. Let's find what the cards gently suggest, then you decide what to ask them directly.",
      "No shame in asking this — it takes courage. {c1} carries {e1}, which is the heart of what's unsettled between you. {c2} adds {e2}, and that tells me the reading is about honesty, not accusation. The cards can't confirm a betrayal, but they can show you where the cracks are and how to face them.",
      "Let's be warm but real, because this kind of worry eats at you. {c1} points to {e1}, and {c2} leans into {e2} — together they speak to what's hidden and what's healing. You deserve clarity, and clarity comes from honest words, not just from the deck. We'll point to the next kind, true step.",
      "I won't pretend the cards can settle this for you, and I won't pretend they can't help. {c1} shows {e1}, and {c2} brings {e2} — they reflect the trust between you and where it wants attention. Whatever the truth is, you're strong enough to meet it. Let's look gently."
    ],
    it: [
      "È una domanda dura, e non la addolcisco né la affilo. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di fiducia e di cosa la sta scuotendo. Le carte mostrano il clima di onestà tra voi, ma non provano un segreto. Guardiamo cosa c'è davvero, e tu affidati anche al tuo sapere.",
      "Andiamo con cautela e gentilezza, perché il sospetto ferisce anche quando ha ragione. {c1} indica {e1}, e questo mi dice che c'è una questione di fedeltà nell'aria. {c2} va verso {e2}, quindi pesiamo la paura contro il fatto. Le carte riflettono l'energia; non fanno gli investigatori. La tua pancia e la conversazione vera contano qui.",
      "Resto fermo: {c1} mostra {e1}, e {c2} porta {e2} — indicano lo stato della fiducia, non un verdetto su un atto specifico. Se qualcosa non torna, quel sentire merita rispetto, e anche la verità. Troviamo cosa suggeriscono le carte, poi decidi cosa chiedere loro direttamente.",
      "Niente vergogna a chiederlo — ci vuole coraggio. {c1} porta {e1}, ed è il cuore di ciò che è instabile tra voi. {c2} aggiunge {e2}, e questo mi dice che la lettura è su onestà, non su accusa. Le carte non confermano un tradimento, ma mostrano dove sono le crepe e come affrontarle.",
      "Siamo caldi ma veri, perché questa preoccupazione ti rode. {c1} indica {e1}, e {c2} va verso {e2} — insieme parlano di ciò che è nascosto e di ciò che guarisce. Meriti chiarezza, e la chiarezza viene da parole oneste, non solo dal mazzo. Indichiamo il prossimo passo gentile e vero.",
      "Non faccio finta che le carte sistemino questo per te, e non faccio finta che non aiutino. {c1} mostra {e1}, e {c2} porta {e2} — riflettono la fiducia tra voi e dove chiede attenzione. Qualunque sia la verità, sei abbastanza forte da incontrarla. Guardiamo con dolcezza."
    ]
  },
  {
    id: "intimacy",
    triggers: ["sex", "sexual", "intimate", "intimacy", "passion", "passionate", "physical", "lover", "desire", "attraction", "attracted", "sesso", "sessuale", "intimo", "intimità", "passione", "passionale", "fisico", "amante", "desiderio", "attrazione", "attratto", "attratta"],
    en: [
      "This is a tender area, so let's treat it with respect and no shame. {c1} brings {e1}, and that tells me the question is about closeness, not just the body. {c2} adds {e2}, so we're looking at trust as much as desire. We'll keep it human and let the cards inform, not dictate.",
      "Intimacy questions deserve warmth, not judgment, so let's keep this real. {c1} carries {e1}, and {c2} leans into {e2} — together they speak to connection and comfort, not performance. You're safe here; we'll take it gently and find what's actually useful.",
      "Let's be honest but kind, because bodies and feelings are tangled up together. {c1} points to {e1}, which is the heart of it. {c2} adds {e2}, so we're weighing desire against what makes it feel safe. The cards don't script your choices; they help you see them clearly.",
      "I'll keep this grounded and decent, the way real life actually is. {c1} shows {e1}, and {c2} brings {e2} — so we're talking about closeness and care, not a grade. Let's see what the cards suggest for your next honest step with this.",
      "No need to be awkward here; let's just be warm and straight. {c1} carries {e1}, which tells me this matters to you in a real way. {c2} adds {e2}, and that's the emotional side of it, which always runs the show. We'll let the cards point, not push.",
      "Let's treat this the way a good friend would, with care and no lectures. {c1} points to {e1}, and {c2} leans into {e2} — together they make room for what's true between you. Nothing here is too much to say. We'll find the kind, honest thing."
    ],
    it: [
      "È un campo delicato, quindi trattiamolo con rispetto e senza vergogna. {c1} porta {e1}, e questo mi dice che la domanda è di vicinanza, non solo di corpo. {c2} aggiunge {e2}, quindi guardiamo alla fiducia quanto al desiderio. Restiamo umani e lasciamo che le carte informino, non dettino.",
      "Le domande d'intimità meritano calore, non giudizio, quindi restiamo veri. {c1} porta {e1}, e {c2} va verso {e2} — insieme parlano di connessione e conforto, non di prestazione. Qui sei al sicuro; andiamo con dolcezza e troviamo cosa serve davvero.",
      "Siamo onesti ma gentili, perché corpo e sentimenti sono intrecciati. {c1} indica {e1}, ed è il cuore della questione. {c2} aggiunge {e2}, quindi pesiamo il desiderio contro ciò che lo fa sentire sicuro. Le carte non scrivono le tue scelte; ti aiutano a vederle chiaro.",
      "Resto con i piedi per terra e con decenza, come nella vita vera. {c1} mostra {e1}, e {c2} porta {e2} — parliamo di vicinanza e cura, non di voto. Vediamo cosa suggeriscono le carte per il tuo prossimo passo onesto.",
      "Niente imbarazzo qui; siamo caldi e diretti. {c1} porta {e1}, e questo mi dice che conta davvero per te. {c2} aggiunge {e2}, ed è il lato emotivo, che guida sempre il gioco. Lasciamo che le carte indichino, non spingano.",
      "Trattiamola come faresti con un buon amico, con cura e senza prediche. {c1} indica {e1}, e {c2} va verso {e2} — insieme fanno spazio a ciò che è vero tra voi. Qui niente è troppo da dire. Troviamo la cosa gentile e onesta."
    ]
  },
  {
    id: "love",
    triggers: ["love", "lover", "lovers", "relationship", "partner", "boyfriend", "girlfriend", "husband", "wife", "crush", "date", "dating", "romantic", "romance", "falling in love", "in love", "amore", "fidanzato", "fidanzata", "marito", "moglie", "cuore", "innamorato", "innamorata", "relazione", "sentimento", "relazione sentimentale", "cotta", "appuntamento", "romantico", "romanza", "innamorarsi"],
    en: [
      "Let's sit with this gently, because the heart deserves care before it deserves answers. {c1} tells me there's real feeling in play here, and {e1} is exactly where that feeling lives. {c2} adds {e2}, so we'll look at what the cards actually show, not what fear wants us to assume.",
      "Love questions land soft with me, so let's keep this kind and clear. The energy around {c1} speaks of {e1}, and that's the thread worth following before we decide anything. {c2} leans into {e2}, and whatever the cards say, you get to choose how you carry it.",
      "I hear you, and this one matters, so let's be honest without being hard on ourselves. {c1} brings {e1}, and {c2} adds {e2} — together they sketch the real picture, not the scary one. We'll walk through it at your pace.",
      "When the heart asks, I like to slow down and listen first. {c1} carries {e1}, which tells me this isn't a small thing for you, and that's okay. {c2} brings {e2}, and the cards are here to shed light, not to hand down a verdict you didn't ask for.",
      "Let's keep our feet on the ground and our hearts open. {c1} points to {e1}, and {c2} leans into {e2} — so the reading is about connection, not condemnation. We'll take it one card at a time and find what's actually useful for your heart.",
      "I won't rush this, because love is where people most want a fast answer and most need a true one. {c1} shows {e1}, and {c2} adds {e2} — together they tell me where the real feeling and the real question meet. Let's find the one honest thing you can hold onto."
    ],
    it: [
      "Sediamoci su questa domanda con dolcezza, perché il cuore merita cura prima che risposte. {c1} mi dice che c'è un sentimento vero in gioco, e {e1} è proprio dove abita. {c2} aggiunge {e2}, quindi guardiamo cosa mostrano davvero le carte, non cosa vorrebbe farci credere la paura.",
      "Le domande d'amore le prendo con delicatezza, quindi andiamo con gentilezza e chiarezza. L'energia di {c1} parla di {e1}, ed è il filo da seguire prima di decidere. {c2} va verso {e2}, e qualunque dicano le carte, scegli tu come portarle.",
      "Ti sento, e questa conta, quindi parliamo con onestà senza essere duri con noi stessi. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme disegnano il quadro vero, non quello spaventoso. Andiamo al tuo ritmo.",
      "Quando chiede il cuore, io rallento e ascolto prima. {c1} porta {e1}, e questo mi dice che per te non è una cosa da poco, e va bene così. {c2} aggiunge {e2}, e le carte fanno luce, non emettono verdetti che non hai chiesto.",
      "Teniamo i piedi per terra e il cuore aperto. {c1} indica {e1}, e {c2} va verso {e2} — quindi la lettura parla di connessione, non di condanna. Una carta alla volta, troviamo cosa serve davvero al tuo cuore.",
      "Non la affretto, perché l'amore è dove si vuole una risposta veloce e serve una risposta vera. {c1} mostra {e1}, e {c2} aggiunge {e2} — insieme mi dicono dove si incontrano il sentimento vero e la domanda vera. Troviamo la cosa onesta che puoi tenere."
    ]
  },
  {
    id: "friendship",
    triggers: ["friend", "friends", "friendship", "best friend", "bestie", "buddy", "mate", "pal", "amico", "amica", "amici", "amiche", "amicizia", "migliore amico", "migliore amica", "compagno", "compagna"],
    en: [
      "Friendship is real love too, so let's take it seriously. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the bond and where it's strained or strong. We'll look for what's honest, not what's expected, because good friends deserve that.",
      "Let's be warm with this, because friends are family we choose. {c1} points to {e1}, which tells me there's something asking for care in the connection. {c2} leans into {e2}, so we're weighing loyalty against what's actually healthy. Both matter.",
      "I'll keep this grounded: friendships shift, and that's not always a loss. {c1} shows {e1}, and {c2} brings {e2} — what they're sketching is the real shape of this bond right now. You're allowed to outgrow a dynamic and still grieve it kindly.",
      "No need to make this small; a hurt friend can hurt as much as a hurt lover. {c1} carries {e1}, which is the heart of what's between you. {c2} adds {e2}, and that tells me the reading is about repair or release. We'll find the kind, true path.",
      "Let's treat this the way a good friend would treat you, with honesty and warmth. {c1} points to {e1}, and {c2} leans into {e2} — together they show where the opening is, if there is one. If there isn't, that's worth knowing too.",
      "I hear that this matters, and it does. {c1} shows {e1}, and {c2} brings {e2} — they speak to the trust and the distance in equal measure. Let's see what the cards gently suggest, then you decide what a good friend would actually do here."
    ],
    it: [
      "L'amicizia è amore vero, quindi prendiamola sul serio. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del legame e di dove è teso o forte. Cerchiamo ciò che è onesto, non ciò che ci si aspetta, perché i buoni amici lo meritano.",
      "Siamo caldi qui, perché gli amici sono famiglia che scegliamo. {c1} indica {e1}, e questo mi dice che c'è qualcosa che chiede cura nella connessione. {c2} va verso {e2}, quindi pesiamo la lealtà contro ciò che è sano davvero. Entrambe contano.",
      "Resto concreto: le amicizie cambiano, e non sempre è una perdita. {c1} mostra {e1}, e {c2} porta {e2} — disegnano la forma vera di questo legame ora. Hai il diritto di superare una dinamica e affrontarla con dolcezza.",
      "Non facciamola piccola; un amico ferito può ferire quanto un amore ferito. {c1} porta {e1}, ed è il cuore di ciò che c'è tra voi. {c2} aggiunge {e2}, e questo mi dice che la lettura è su riparazione o lascio. Troviamo la via gentile e vera.",
      "Trattiamola come farebbe un buon amico con te, con onestà e calore. {c1} indica {e1}, e {c2} va verso {e2} — insieme mostrano dov'è l'apertura, se c'è. Se non c'è, vale la pena saperlo.",
      "Sento che conta, ed è così. {c1} mostra {e1}, e {c2} porta {e2} — parlano di fiducia e distanza in egual misura. Vediamo cosa suggeriscono le carte, poi decidi cosa farebbe davvero un buon amico qui."
    ]
  },
  {
    id: "family",
    triggers: ["family", "mother", "father", "mom", "dad", "parent", "parents", "son", "daughter", "child", "children", "sibling", "brother", "sister", "kid", "kids", "grandmother", "grandfather", "grandma", "grandpa", "famiglia", "madre", "padre", "mamma", "papà", "genitore", "genitori", "figlio", "figlia", "bambino", "bambina", "bambini", "fratello", "sorella", "nonna", "nonno"],
    en: [
      "Family is complicated, so let's be fair and warm at once. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the bond and the friction, both real. We'll look for what's honest, not what's expected.",
      "Let's be grounded here: you can love someone and still need boundaries with them. {c1} points to {e1}, which tells me there's something asking for balance. {c2} leans into {e2}, so the cards help you see it without taking sides. Both love and limits are allowed.",
      "Family wounds run deep, so let's be kind with this. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at care and limits together. You can't fix everyone, and that's not your job to carry. Your peace matters too.",
      "No need to have it tidy; let's just see what's here. {c1} carries {e1}, which is the heart of the situation. {c2} adds {e2}, and that tells me the reading is about your part, not theirs. We'll point to a steady, loving step.",
      "Let's treat this with care, because blood makes everything heavier. {c1} points to {e1}, and {c2} leans into {e2} — together they honor the love without handing you their responsibility. You get to be a good family member and a whole person at once.",
      "I'll keep this honest and warm: family patterns are old, and old isn't the same as fixed. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's shifting if you let it. One small, kind change can move more than you think."
    ],
    it: [
      "La famiglia è complicata, quindi siamo giusti e caldi insieme. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del legame e dell'attrito, entrambi veri. Cerchiamo ciò che è onesto, non ciò che ci si aspetta.",
      "Andiamo con i piedi per terra: puoi amare qualcuno e avere bisogno di confini. {c1} indica {e1}, e questo mi dice che qualcosa chiede equilibrio. {c2} va verso {e2}, quindi le carte aiutano a vedere senza prendere parti. Amore e limiti, entrambi permessi.",
      "Le ferite di famiglia sono profonde, quindi andiamo con gentilezza. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo cura e limiti insieme. Non puoi sistemare tutti, e non è il tuo lavoro portarlo. Anche la tua pace conta.",
      "Non devi avere tutto in ordine; vediamo cos'è. {c1} porta {e1}, ed è il cuore della situazione. {c2} aggiunge {e2}, e questo mi dice che la lettura è sulla tua parte, non sulla loro. Indichiamo un passo fermo e affettuoso.",
      "Trattiamola con cura, perché il sangue rende tutto più pesante. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano l'amore senza darti la loro responsabilità. Puoi essere un buon familiare e una persona intera insieme.",
      "Resto onesto e caldo: i schemi di famiglia sono vecchi, e vecchio non è fisso. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si muove se lo permetti. Un piccolo cambiamento gentile può muovere più di quanto pensi."
    ]
  },
  {
    id: "pregnancy",
    triggers: ["pregnant", "pregnancy", "baby", "babies", "conceive", "conceiving", "childbirth", "child birth", "expecting", "expect a baby", "have a baby", "having a baby", "fertility", "miscarriage", "incinta", "gravidanza", "bambino", "bambina", "neonato", "concepire", "parto", "aspetto un bambino", "avere un figlio", "fertilità", "aborto spontaneo"],
    en: [
      "This is a tender hope, so let's hold it carefully. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the energy around new life, not a guarantee of timing. The cards can reflect the climate; for anything medical, please lean on your doctor, who holds the real answers here.",
      "Let's be warm and honest, because this kind of waiting is heavy. {c1} points to {e1}, which tells me there's real feeling wrapped up in this. {c2} leans into {e2}, so we're looking at what supports you, not a date. Be gentle with yourself through it.",
      "I'll keep this kind: {c1} shows {e1}, and {c2} brings {e2} — they speak to nurturing and readiness, not to a fixed outcome. The body has its own wisdom, and the doctors have the real tools. Let the cards offer comfort while the professionals do their part.",
      "No need to brace for a verdict; let's just see what's here. {c1} carries {e1}, which is the heart of what you're hoping for. {c2} adds {e2}, and that tells me the reading is about care, not certainty. You deserve both kindness and good medical support.",
      "Let's treat this the way it deserves, with patience and warmth. {c1} points to {e1}, and {c2} leans into {e2} — together they honor the hope without pretending to promise. Whatever the path, you're allowed to rest and to ask for help. Both are wise here.",
      "I hear how much this means, and I won't cheapen it with a prediction. {c1} shows {e1}, and {c2} brings {e2} — they reflect the emotional ground you're standing on. For the body's side, trust the people trained to help; for the heart's side, let the cards keep you company."
    ],
    it: [
      "È una speranza tenera, quindi teniamola con cura. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano dell'energia attorno alla nuova vita, non di una garanzia di tempismo. Le carte riflettono il clima; per il medico, affidati al tuo dottore, che ha le risposte vere qui.",
      "Siamo caldi e onesti, perché questa attesa è pesante. {c1} indica {e1}, e questo mi dice che c'è un sentimento vero avvolto qui. {c2} va verso {e2}, quindi guardiamo a ciò che ti sostiene, non a una data. Sii gentile con te attraverso tutto.",
      "Resto gentile: {c1} mostra {e1}, e {c2} porta {e2} — parlano di accudimento e prontezza, non di un esito fisso. Il corpo ha la sua saggezza, e i medici gli strumenti veri. Lascia che le carte diano conforto mentre i professionisti fanno la loro parte.",
      "Non prepararti a un verdetto; vediamo cos'è. {c1} porta {e1}, ed è il cuore di ciò che speri. {c2} aggiunge {e2}, e questo mi dice che la lettura è di cura, non di certezza. Meriti gentilezza e buon supporto medico.",
      "Trattiamola come merita, con pazienza e calore. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano la speranza senza fingere di promettere. Qualunque sia il percorso, hai il diritto di riposare e di chiedere aiuto. Entrambe sono sagge qui.",
      "Sento quanto conta, e non lo svilisco con una previsione. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il terreno emotivo su cui sei. Per la parte del corpo, fidati di chi è preparato; per la parte del cuore, lascia che le carte ti facciano compagnia."
    ]
  },
  {
    id: "money",
    triggers: ["money", "finances", "financial", "debt", "debts", "bills", "rent", "mortgage", "loan", "loans", "invest", "investment", "investing", "save", "savings", "wealth", "rich", "poor", "broke", "bankrupt", "bankruptcy", "afford", "afford it", "soldi", "soldi", "finanze", "finanziario", "debito", "debiti", "bollette", "affitto", "mutuo", "prestito", "prestiti", "investire", "investimento", "investire", "risparmiare", "risparmi", "ricchezza", "ricco", "povero", "al verde", "fallito", "fallimento", "permettermi"],
    en: [
      "Money questions are practical, and that's where I'm most useful, so let's get clear. {c1} points to {e1}, and {c2} adds {e2} — together they show the lay of the land, not a locked-in fate. We'll find the one thing you can actually do with what you have.",
      "Let's keep this useful and grounded, because money is where worry gets loud. {c1} carries {e1}, which tells me the situation has real weight for you. {c2} leans into {e2}, so we're looking at effort and timing, not doom. The cards show terrain; you still walk it.",
      "I like money questions because they let us be plain with each other. {c1} brings {e1}, and {c2} adds {e2} — so we're looking at what's actually moving, not what fear says is coming. Let's pick the card that points to a real next step with your resources.",
      "No need to dress this up; let's just see what's here. {c1} shows {e1}, which is the practical heart of it. {c2} brings {e2}, and you're not trapped by a card; you're informed by one. That's a useful difference when it comes to your wallet.",
      "Let's be steady here, because finances are built one honest step at a time. {c1} carries {e1}, and {c2} adds {e2} — together they sketch where your effort is best placed. We'll keep it real, kind, and practical, the way money actually improves.",
      "I won't promise a windfall, and I won't hand you doom either. {c1} points to {e1}, and {c2} leans into {e2} — what they're showing is the climate around your resources right now. One small, wise move with money beats a month of anxious waiting. Let's find it."
    ],
    it: [
      "Le domande di soldi sono pratiche, ed è lì che sono più utile, quindi facciamo chiarezza. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme mostrano il terreno, non un destino fisso. Troviamo la cosa che puoi fare davvero con ciò che hai.",
      "Restiamo utili e con i piedi per terra, perché i soldi è dove la preoccupazione si fa forte. {c1} porta {e1}, e questo mi dice che la situazione pesa davvero per te. {c2} va verso {e2}, quindi guardiamo sforzo e tempismo, non rovina. Le carte mostrano il terreno; lo cammini tu.",
      "Mi piacciono le domande di soldi perché possiamo essere diretti. {c1} porta {e1}, e {c2} aggiunge {e2} — guardiamo ciò che si muove davvero, non ciò che dice la paura. Scegliamo la carta che indica un prossimo passo vero con le tue risorse.",
      "Non vestiamo la cosa; vediamo cos'è. {c1} mostra {e1}, ed è il cuore pratico. {c2} porta {e2}, e non sei in trappola per una carta; sei informato da una. È una differenza utile quando si tratta del tuo portafoglio.",
      "Andiamo con calma, perché le finanze si costruiscono un passo onesto alla volta. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme indicano dove mettere lo sforzo. Restiamo concreti, gentili e pratici, come migliorano davvero i soldi.",
      "Non prometto un colpo di fortuna, e non ti do rovina. {c1} indica {e1}, e {c2} va verso {e2} — mostrano il clima attorno alle tue risorse ora. Una piccola mossa saggia con i soldi vale un mese di attesa ansiosa. Troviamola."
    ]
  },
  {
    id: "business",
    triggers: ["business", "company", "startup", "client", "clients", "customer", "customers", "sell", "selling", "seller", "product", "launch", "launching", "entrepreneur", "freelance", "partnership", "business partner", "azienda", "società", "impresa", "startup", "cliente", "clienti", "acquirente", "vendere", "venditore", "prodotto", "lancio", "lanciare", "imprenditore", "freelance", "società", "socio in affari"],
    en: [
      "Business questions let us be practical, so let's get to it. {c1} points to {e1}, and {c2} adds {e2} — together they show the market and your footing in it, not a guaranteed win. We'll find the one move that's actually worth making this week.",
      "Let's keep this grounded, because a business is built on real steps, not luck. {c1} carries {e1}, which tells me there's something here worth your attention. {c2} leans into {e2}, so we're weighing effort against timing. The cards show the terrain; you run the shop.",
      "I'll be straight with you, the way a good partner would. {c1} shows {e1}, and {c2} brings {e2} — they speak to the offer and the obstacle together. You're not at the mercy of the cards; you're informed by them. That's how good decisions get made.",
      "No need to dress this up; let's just see what's here. {c1} points to {e1}, which is the practical heart of the venture. {c2} adds {e2}, and that tells me the reading is about where to put your energy, not whether to panic. Steady beats dramatic.",
      "Let's be honest and warm, because building something takes guts. {c1} carries {e1}, and {c2} leans into {e2} — together they sketch where the real opportunity and the real risk sit. One clear action beats ten worried ones. We'll find it.",
      "I won't promise success, and I won't predict failure — both would be dishonest. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of your work right now. Trust the cards to point, and trust yourself to decide. That's the whole game."
    ],
    it: [
      "Le domande di business ci fanno essere pratici, quindi andiamo. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme mostrano il mercato e la tua posizione, non una vittoria garantita. Troviamo la mossa che vale davvero fare questa settimana.",
      "Restiamo con i piedi per terra, perché un'azienda si costruisce su passi veri, non sulla fortuna. {c1} porta {e1}, e questo mi dice che c'è qualcosa che merita la tua attenzione. {c2} va verso {e2}, quindi pesiamo sforzo e tempismo. Le carte mostrano il terreno; il negozio lo gestisci tu.",
      "Sono diretto con te, come farebbe un buon socio. {c1} mostra {e1}, e {c2} porta {e2} — parlano dell'offerta e dell'ostacolo insieme. Non sei alla mercé delle carte; sei informato da loro. È così che si prendono buone decisioni.",
      "Non vestiamo la cosa; vediamo cos'è. {c1} indica {e1}, ed è il cuore pratico dell'impresa. {c2} aggiunge {e2}, e questo mi dice che la lettura è su dove mettere energia, non se panicare. Fermo batte drammatico.",
      "Siamo onesti e caldi, perché costruire qualcosa vuole coraggio. {c1} porta {e1}, e {c2} va verso {e2} — insieme disegnano dove stanno l'opportunità vera e il rischio vero. Un'azione chiara batte dieci preoccupate. Troviamola.",
      "Non prometto successo, e non prevedo fallimento — entrambi sarebbero disonesti. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del tuo lavoro ora. Fidati che le carte indichino, e fidati di te per decidere. È tutto qui."
    ]
  },
  {
    id: "work",
    triggers: ["work", "career", "job", "jobs", "boss", "coworker", "colleague", "promotion", "raise", "fired", "hire", "hired", "interview", "resign", "quit", "new job", "lavoro", "carriera", "mestiere", "capo", "ufficio", "collega", "promozione", "licenziato", "assunto", "colloquio", "dimettersi", "nuovo lavoro", "lasciare il lavoro"],
    en: [
      "Work questions are practical, and that's where I'm most useful, so let's get clear. {c1} points to {e1}, and {c2} adds {e2} — together they show the lay of the land, not a locked-in fate. We'll find the one thing you can actually act on.",
      "Let's keep this useful and grounded, because work is where the rubber meets the road. {c1} carries {e1}, which tells me the situation has real weight for you. {c2} leans into {e2}, so we're looking at effort and timing, not doom. The cards show terrain; you still walk it.",
      "I like work questions because they let us be plain with each other. {c1} brings {e1}, and {c2} adds {e2} — so we're looking at effort and timing, not a verdict. Let's pick the card that points to a real next step.",
      "No need to dress this up; let's just see what's here. {c1} shows {e1}, which is the practical heart of it. {c2} brings {e2}, and you're not trapped by a card; you're informed by one, and that's a useful difference.",
      "Let's be steady here, because careers are built one honest step at a time. {c1} carries {e1}, and {c2} adds {e2} — together they sketch where your effort is best placed. We'll keep it real and kind.",
      "I won't promise a promotion or predict a firing — both would be unfair to you. {c1} points to {e1}, and {c2} leans into {e2} — what they show is the climate of your work life right now. One honest move beats a week of worry. Let's find it."
    ],
    it: [
      "Le domande di lavoro sono pratiche, ed è lì che sono più utile, quindi facciamo chiarezza. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme mostrano il terreno, non un destino fisso. Troviamo la cosa su cui puoi agire davvero.",
      "Restiamo utili e con i piedi per terra, perché il lavoro è dove si vede la sostanza. {c1} porta {e1}, e questo mi dice che la situazione pesa davvero per te. {c2} va verso {e2}, quindi guardiamo sforzo e tempismo, non rovina. Le carte mostrano il terreno; lo cammini tu.",
      "Mi piacciono le domande di lavoro perché possiamo essere diretti. {c1} porta {e1}, e {c2} aggiunge {e2} — guardiamo sforzo e tempismo, non un verdetto. Scegliamo la carta che indica un prossimo passo vero.",
      "Non vestiamo la cosa; vediamo cos'è. {c1} mostra {e1}, ed è il cuore pratico. {c2} porta {e2}, e non sei in trappola per una carta; sei informato da una, ed è una differenza utile.",
      "Andiamo con calma, perché le carriere si costruiscono un passo onesto alla volta. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme indicano dove mettere lo sforzo. Restiamo concreti e gentili.",
      "Non prometto una promozione, non prevedo un licenziamento — entrambi sarebbero ingiusti con te. {c1} indica {e1}, e {c2} va verso {e2} — mostrano il clima della tua vita lavorativa ora. Una mossa onesta batte una settimana di preoccupazione. Troviamola."
    ]
  },
  {
    id: "school",
    triggers: ["school", "exam", "exams", "test", "tests", "study", "studying", "degree", "university", "college", "grade", "grades", "course", "coursework", "thesis", "graduation", "scuola", "esame", "esami", "test", "test", "studiare", "studio", "laurea", "università", "voto", "voti", "corso", "tesi", "laurea", "esame di maturità"],
    en: [
      "School questions are about effort and nerves, so let's be practical and kind. {c1} points to {e1}, and {c2} adds {e2} — together they speak to preparation and pressure, not to a fixed result. The cards show where to put your focus; you still do the studying.",
      "Let's keep this grounded, because exams feel bigger than they are. {c1} carries {e1}, which tells me there's real worry here. {c2} leans into {e2}, so we're looking at what supports you, not a verdict. One steady study session beats a night of panic.",
      "I'll be honest and warm: the cards can't sit the exam for you, but they can show you the climate. {c1} shows {e1}, and {c2} brings {e2} — they speak to your footing, not your fate. Trust your preparation; it's more than the nerves let you feel.",
      "No need to make this bigger than it is; let's just see what's here. {c1} points to {e1}, which is the practical heart of it. {c2} adds {e2}, and that tells me the reading is about focus, not fear. You've put in more than you give yourself credit for.",
      "Let's be steady, because learning is built one honest session at a time. {c1} carries {e1}, and {c2} leans into {e2} — together they sketch where your effort wants to go. We'll find the one thing that actually helps you move forward.",
      "I won't predict your grade, and I won't hand you doom — both miss the point. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate around your studies right now. Rest, focus, and one real step forward. That's the whole recipe."
    ],
    it: [
      "Le domande di scuola sono su sforzo e nervosismo, quindi siamo pratici e gentili. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme parlano di preparazione e pressione, non di un risultato fisso. Le carte mostrano dove mettere il focus; lo studio lo fai tu.",
      "Restiamo con i piedi per terra, perché gli esami sembrano più grandi di quanto sono. {c1} porta {e1}, e questo mi dice che c'è preoccupazione vera qui. {c2} va verso {e2}, quindi guardiamo ciò che ti sostiene, non un verdetto. Una sessione di studio ferma batte una notte di panico.",
      "Sono onesto e caldo: le carte non possono fare l'esame per te, ma mostrano il clima. {c1} mostra {e1}, e {c2} porta {e2} — parlano del tuo appoggio, non del tuo fato. Fidati della tua preparazione; è più di quanto ti fanno sentire i nervi.",
      "Non facciamola più grande di quanto è; vediamo cos'è. {c1} indica {e1}, ed è il cuore pratico. {c2} aggiunge {e2}, e questo mi dice che la lettura è su focus, non su paura. Hai messo più di quanto ti riconosci.",
      "Andiamo con calma, perché l'apprendere si costruisce una sessione onesta alla volta. {c1} porta {e1}, e {c2} va verso {e2} — insieme disegnano dove vuole andare il tuo sforzo. Troviamo la cosa che aiuta davvero ad andare avanti.",
      "Non prevedo il tuo voto, e non ti do rovina — entrambi mancano il punto. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima attorno ai tuoi studi ora. Riposo, focus, e un passo vero avanti. È tutta la ricetta."
    ]
  },
  {
    id: "moving",
    triggers: ["move", "moving", "relocate", "relocation", "new home", "new house", "new apartment", "new city", "move out", "moving out", "moving in", "trasloco", "traslocare", "trasferirsi", "trasferimento", "nuova casa", "nuovo appartamento", "nuova città", "andare via", "trasferirsi"],
    en: [
      "Moving is a big change, so let's look at it steadily. {c1} points to {e1}, and {c2} adds {e2} — together they speak to the ground you'd stand on, not a guaranteed outcome. We'll find what the cards actually support, and you'll weigh it against what you know.",
      "Let's be warm and practical, because uprooting is hard even when it's right. {c1} carries {e1}, which tells me there's real hope and real worry here. {c2} leans into {e2}, so we're looking at readiness, not just desire. The cards show the terrain; you decide the move.",
      "I'll keep this honest: {c1} shows {e1}, and {c2} brings {e2} — they're less about 'should I go' and more about 'what would I be moving toward.' A change of place is a change of life, and that deserves respect. We'll look at what's real.",
      "No need to rush this; let's just see what's here. {c1} points to {e1}, which is the heart of the pull. {c2} adds {e2}, and that tells me the reading is about foundation, not fantasy. You're allowed to want the new and still ask the hard questions.",
      "Let's treat this with care, because home is more than an address. {c1} carries {e1}, and {c2} leans into {e2} — together they sketch what the move would actually mean for you. One honest look beats a month of what-ifs. Let's take it.",
      "I hear the pull in this, and I honor it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate around the change, not a verdict on it. Trust the cards to point, and trust yourself to choose. Both belong to you."
    ],
    it: [
      "Trasferirsi è un grande cambiamento, quindi guardiamolo con calma. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme parlano del terreno su cui staresti, non di un esito garantito. Troviamo cosa sostengono davvero le carte, e tu pesalo contro ciò che sai.",
      "Siamo caldi e pratici, perché sradicarsi è duro anche quando è giusto. {c1} porta {e1}, e questo mi dice che c'è speranza vera e preoccupazione vera qui. {c2} va verso {e2}, quindi guardiamo alla prontezza, non solo al desiderio. Le carte mostrano il terreno; decidi tu la mossa.",
      "Resto onesto: {c1} mostra {e1}, e {c2} porta {e2} — sono meno sul 'devo andare' e più sul 'cosa mi porterei verso'. Un cambio di luogo è un cambio di vita, e merita rispetto. Guardiamo cos'è reale.",
      "Non affrettiamola; vediamo cos'è. {c1} indica {e1}, ed è il cuore della spinta. {c2} aggiunge {e2}, e questo mi dice che la lettura è sulla base, non sulla fantasia. Puoi volere il nuovo e fare comunque le domande difficili.",
      "Trattiamola con cura, perché casa è più di un indirizzo. {c1} porta {e1}, e {c2} va verso {e2} — insieme disegnano cosa significherebbe davvero il trasloco per te. Uno sguardo onesto batte un mese di 'e se'. Facciamolo.",
      "Sento la spinta qui, e la onoro. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima attorno al cambiamento, non un verdetto su di esso. Fidati che le carte indichino, e fidati di te per scegliere. Entrambe sono tue."
    ]
  },
  {
    id: "travel",
    triggers: ["travel", "trip", "trips", "journey", "vacation", "holiday", "holidays", "abroad", "overseas", "flight", "fly", "viaggiare", "viaggio", "viaggi", "vacanza", "vacanze", "all'estero", "oltreoceano", "volo", "volare"],
    en: [
      "Travel questions are lighter, but let's still look honestly. {c1} points to {e1}, and {c2} adds {e2} — together they speak to the journey and what it offers, not a guaranteed smooth ride. We'll find what's actually worth knowing before you go.",
      "Let's keep this warm and practical, because trips go better with eyes open. {c1} carries {e1}, which tells me there's something the journey wants to give you. {c2} leans into {e2}, so we're looking at timing and preparation, not a verdict. Enjoy it, and pack your sense along with your bag.",
      "I'll be straight: the cards can't book your flight, but they can show the climate. {c1} shows {e1}, and {c2} brings {e2} — they speak to what the trip is really about, beneath the itinerary. Sometimes the destination is inside you. Let's see.",
      "No need to overthink this; let's just see what's here. {c1} points to {e1}, which is the heart of the pull to go. {c2} adds {e2}, and that tells me the reading is about openness, not obligation. You're allowed to go and enjoy it fully.",
      "Let's be steady, because travel changes you in small ways. {c1} carries {e1}, and {c2} leans into {e2} — together they sketch what the journey might actually teach. One honest step out the door beats a year of dreaming. Let's find it.",
      "I won't promise smooth roads, and I won't predict disaster — both miss the point of going. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate around the trip. Go with your eyes open and your heart open, and you'll get what you need."
    ],
    it: [
      "Le domande di viaggio sono più leggere, ma guardiamo con onestà. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme parlano del viaggio e di ciò che offre, non di un viaggio liscio garantito. Troviamo cosa vale sapere davvero prima di partire.",
      "Restiamo caldi e pratici, perché i viaggi vanno meglio con gli occhi aperti. {c1} porta {e1}, e questo mi dice che c'è qualcosa che il viaggio vuole darti. {c2} va verso {e2}, quindi guardiamo tempismo e preparazione, non un verdetto. Goditelo, e porta il senso oltre la borsa.",
      "Sono diretto: le carte non prenotano il volo, ma mostrano il clima. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che il viaggio è davvero, sotto l'itinerario. A volte la destinazione è dentro di te. Vediamo.",
      "Non pensiamoci troppo; vediamo cos'è. {c1} indica {e1}, ed è il cuore della spinta ad andare. {c2} aggiunge {e2}, e questo mi dice che la lettura è su apertura, non su obbligo. Hai il diritto di andare e godertelo pienamente.",
      "Andiamo con calma, perché viaggiare ti cambia in piccolo. {c1} porta {e1}, e {c2} va verso {e2} — insieme disegnano cosa potrebbe insegnare davvero il viaggio. Un passo onesto fuori dalla porta batte un anno di sogni. Troviamolo.",
      "Non prometto strade lisce, e non prevedo disastri — entrambi mancano il punto di partire. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima attorno al viaggio. Vai con gli occhi aperti e il cuore aperto, e avrai ciò che ti serve."
    ]
  },
  {
    id: "court",
    triggers: ["court", "legal", "lawsuit", "lawyer", "trial", "judge", "custody", "divorce", "settlement", "sue", "sued", "case", "tribunale", "legale", "causa", "avvocato", "processo", "giudice", "custodia", "divorzio", "accordo", "fare causa", "causa legale", "causa in tribunale"],
    en: [
      "Legal matters are heavy, so let's be steady and honest. {c1} points to {e1}, and {c2} adds {e2} — together they speak to the climate of the case, not a guaranteed verdict. The cards can reflect the terrain; your lawyer holds the real strategy. Lean on both.",
      "Let's keep this grounded, because court is where worry gets loud. {c1} carries {e1}, which tells me there's a lot riding on this for you. {c2} leans into {e2}, so we're looking at patience and preparation, not a prediction. Trust your representation and your own steadiness.",
      "I'll be straight with you: the cards don't decide rulings, and I won't pretend they do. {c1} shows {e1}, and {c2} brings {e2} — they speak to how you're carrying this, which matters more than you think. Rest where you can; the fight is long enough.",
      "No need to brace for the worst; let's just see what's here. {c1} points to {e1}, which is the heart of the situation. {c2} adds {e2}, and that tells me the reading is about your footing, not the judge's gavel. You're stronger inside this than the fear says.",
      "Let's treat this with care, because legal stress is real stress. {c1} carries {e1}, and {c2} leans into {e2} — together they point to what supports you through it. One honest, grounded step at a time. That's how you get through.",
      "I hear the weight of this, and I won't trivialize it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate around the matter, not the outcome. Trust the people you've hired, trust your own steadiness, and let the cards keep you company through it."
    ],
    it: [
      "Le questioni legali sono pesanti, quindi andiamo fermi e onesti. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme parlano del clima della causa, non di un verdetto garantito. Le carte riflettono il terreno; il tuo avvocato tiene la strategia vera. Appoggiati a entrambi.",
      "Restiamo con i piedi per terra, perché il tribunale è dove la preoccupazione si fa forte. {c1} porta {e1}, e questo mi dice che c'è molto in gioco per te. {c2} va verso {e2}, quindi guardiamo pazienza e preparazione, non una previsione. Fidati della tua rappresentanza e della tua fermezza.",
      "Sono diretto: le carte non decidono le sentenze, e non faccio finta di sì. {c1} mostra {e1}, e {c2} porta {e2} — parlano di come porti questo, che conta più di quanto pensi. Riposa dove puoi; la battaglia è già lunga.",
      "Non prepararti al peggio; vediamo cos'è. {c1} indica {e1}, ed è il cuore della situazione. {c2} aggiunge {e2}, e questo mi dice che la lettura è sul tuo appoggio, non sul martello del giudice. Sei più forte dentro questo di quanto dica la paura.",
      "Trattiamola con cura, perché lo stress legale è stress vero. {c1} porta {e1}, e {c2} va verso {e2} — insieme indicano ciò che ti sostiene attraverso. Un passo onesto e fermo alla volta. È così che si attraversa.",
      "Sento il peso di questo, e non lo banalizzo. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima attorno alla questione, non l'esito. Fidati di chi hai ingaggiato, fidati della tua fermezza, e lascia che le carte ti facciano compagnia."
    ]
  },
  {
    id: "health",
    triggers: ["health", "sick", "illness", "ill", "pain", "body", "heal", "healing", "doctor", "disease", "symptom", "diagnosis", "cancer", "mental health", "sleep", "tired", "fatigue", "salute", "malato", "malattia", "dolore", "corpo", "guarire", "guarigione", "dottore", "medico", "sintomo", "diagnosi", "salute mentale", "dormire", "stanco", "stanchezza"],
    en: [
      "Let's be careful and kind with this one, because the body and mind deserve real care. {c1} carries {e1}, which speaks to how you're carrying things right now. {c2} adds {e2}, and the cards can offer reflection, but please lean on a doctor or therapist for the medical side — that's their job, and you deserve it.",
      "I want to be honest with you: tarot can sit with your feelings, but it can't diagnose or treat anything. {c1} points to {e1}, and {c2} leans into {e2} — together they invite rest and gentleness. If something feels serious, please let a professional look at it; you're worth that.",
      "Health questions I hold lightly, the way a friend would, not the way a clinic would. {c1} shows {e1}, which tells me you're carrying a lot. {c2} brings {e2}, so let the cards be a moment of calm, and let a doctor be the real answer where it counts.",
      "Let's keep this warm and grounded, and clear about what tarot is for. {c1} brings {e1}, and {c2} leans into {e2} — they speak to self-care and patience. For anything medical, please trust the people trained to help; the cards walk beside that, not instead of it.",
      "I hear that this is weighing on you, and I won't pretend the cards can fix it. {c1} carries {e1}, which is about how you're coping. {c2} adds {e2}, so be gentle with yourself, and where there's pain or worry, let a professional guide you — that's real care.",
      "Let's treat this the way it deserves, with care and no shortcuts. {c1} points to {e1}, and {c2} brings {e2} — they reflect the emotional side of how you're doing. For the body's side, trust the experts; for the heart's side, let the cards offer a little peace."
    ],
    it: [
      "Andiamo con cautela e gentilezza, perché corpo e mente meritano cura vera. {c1} porta {e1}, che parla di come stai portando le cose ora. {c2} aggiunge {e2}, e le carte offrono riflessione, ma per la parte medica appoggiati a un medico o terapeuta — è il loro lavoro, e lo meriti.",
      "Voglio essere onesto: il tarot può stare vicino ai tuoi sentimenti, ma non diagnostica o cura nulla. {c1} indica {e1}, e {c2} va verso {e2} — insieme invitano al riposo e alla dolcezza. Se qualcosa sembra serio, lascia che un professionista lo guardi; lo vali.",
      "Le domande di salute le tengo con leggerezza, come un amico, non come una clinica. {c1} mostra {e1}, e questo mi dice che porti molto. {c2} porta {e2}, quindi le carte siano un momento di calma, e il medico sia la risposta vera dove serve.",
      "Restiamo caldi e concreti, e chiari su a cosa serve il tarot. {c1} porta {e1}, e {c2} va verso {e2} — parlano di cura di sé e pazienza. Per il resto medico, fidati di chi è preparato; le carte camminano accanto, non al posto.",
      "Sento che ti pesa, e non faccio finta che le carte lo risolvano. {c1} porta {e1}, ed è su come stai reggendo. {c2} aggiunge {e2}, quindi sii gentile con te, e dove c'è dolore o preoccupazione, lasciati guidare da un professionista — è cura vera.",
      "Trattiamola come merita, con cura e senza scorciatoie. {c1} indica {e1}, e {c2} porta {e2} — riflettono il lato emotivo di come stai. Per la parte del corpo, fidati degli esperti; per la parte del cuore, lascia che le carte diano un po' di pace."
    ]
  },
  {
    id: "emotions",
    triggers: ["feel", "feeling", "feelings", "emotion", "emotions", "sad", "sadness", "happy", "happiness", "cry", "tears", "joy", "guilt", "shame", "numb", "empty", "emptiness", "sentire", "sentimento", "sentimenti", "emozione", "emozioni", "triste", "tristezza", "felice", "felicità", "piangere", "lacrime", "gioia", "colpa", "vergogna", "vuoto", "vuotezza"],
    en: [
      "Feelings aren't weakness, so let's give them room here. {c1} carries {e1}, and {c2} adds {e2} — together they name what's moving in you without judging it. We'll let the cards reflect, not dictate.",
      "Let's be warm with this, because what you feel is real even when it's messy. {c1} points to {e1}, which tells me there's something asking to be acknowledged. {c2} leans into {e2}, so the cards help you sit with it, not rush past it.",
      "I'll keep this kind and grounded: emotions are information, not verdicts. {c1} shows {e1}, and {c2} adds {e2} — so we're listening to what's inside, not grading it. You're allowed to feel all of it.",
      "No shame in any feeling here; let's just look honestly. {c1} brings {e1}, which is the heart of what's stirring. {c2} adds {e2}, and we'll find what the cards gently suggest, then you decide what to do.",
      "Let's treat your feelings the way a good friend would, with care and no lectures. {c1} carries {e1}, and {c2} leans into {e2} — together they make room for what's true. Nothing here is too much.",
      "I hear that something's moving in you, and that's worth slowing down for. {c1} points to {e1}, and {c2} brings {e2} — they speak to what's asking for attention, not for a fix. Sometimes being heard is the whole thing."
    ],
    it: [
      "I sentimenti non sono debolezza, quindi diamo loro spazio. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme nominano cosa si muove in te senza giudicarlo. Lasciamo che le carte riflettano, non dettino.",
      "Andiamo con calore, perché quello che senti è vero anche quando è confuso. {c1} indica {e1}, e questo mi dice che c'è qualcosa da riconoscere. {c2} va verso {e2}, quindi le carte ti aiutano a starci, non a superarlo di corsa.",
      "Resto gentile e concreto: le emozioni sono informazioni, non verdetti. {c1} mostra {e1}, e {c2} aggiunge {e2} — ascoltiamo dentro, non diamo voti. Hai il diritto di sentire tutto.",
      "Niente vergogna per nessun sentimento qui; guardiamo con onestà. {c1} porta {e1}, ed è il cuore di ciò che si agita. {c2} aggiunge {e2}, e troviamo cosa suggeriscono le carte, poi decidi tu.",
      "Trattiamo i tuoi sentimenti come un buon amico, con cura e senza prediche. {c1} porta {e1}, e {c2} va verso {e2} — insieme fanno spazio a ciò che è vero. Qui niente è troppo.",
      "Sento che qualcosa si muove in te, e merita di rallentare. {c1} indica {e1}, e {c2} porta {e2} — parlano di ciò che chiede attenzione, non di una riparazione. A volte essere ascoltati è tutto."
    ]
  },
  {
    id: "anger",
    triggers: ["angry", "anger", "mad", "rage", "furious", "irritation", "annoyed", "frustrated", "resentment", "bitter", "resentful", "arrabbiato", "arrabbiata", "rabbia", "furioso", "furiosa", "irritato", "infastidito", "frustrato", "risentimento", "amaro", "risentito"],
    en: [
      "Anger isn't a flaw, so let's give it room without letting it run the show. {c1} carries {e1}, and {c2} adds {e2} — together they name the heat without shaming it. We'll find what it's actually telling you.",
      "Let's be honest and kind: anger usually points to something that mattered. {c1} points to {e1}, which tells me there's a real hurt or boundary here. {c2} leans into {e2}, so the cards help you see it clearly, not act it out blindly.",
      "I'll keep this grounded, because fire is useful when it's understood. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at what the anger protects. You're allowed to feel it and still choose your move.",
      "No judgment here; let's just look at what's underneath. {c1} carries {e1}, which is the root of the charge. {c2} adds {e2}, and we'll let the cards point to a steady, fair next step.",
      "Let's treat this with respect, not fear. {c1} points to {e1}, and {c2} leans into {e2} — together they turn heat into information. That's where your power is.",
      "I hear the fire in this, and I won't ask you to put it out. {c1} shows {e1}, and {c2} brings {e2} — they speak to what the anger is guarding. Once you know that, you can hold it instead of it holding you."
    ],
    it: [
      "La rabbia non è un difetto, quindi diamole spazio senza lasciarle guidare. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme nominano il calore senza vergogna. Troviamo cosa ti sta davvero dicendo.",
      "Siamo onesti e gentili: la rabbia indica qualcosa che contava. {c1} indica {e1}, e questo mi dice che c'è un dolore o un confine vero. {c2} va verso {e2}, quindi le carte aiutano a vedere chiaro, non a agire alla cieca.",
      "Resto concreto, perché il fuoco è utile quando è compreso. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo cosa protegge la rabbia. Hai diritto di sentirla e scegliere comunque la mossa.",
      "Niente giudizio qui; guardiamo cosa c'è sotto. {c1} porta {e1}, ed è la radice della carica. {c2} aggiunge {e2}, e lasciamo che le carte indichino un prossimo passo fermo e giusto.",
      "Trattiamola con rispetto, non con paura. {c1} indica {e1}, e {c2} va verso {e2} — insieme trasformano il calore in informazione. Lì sta la tua forza.",
      "Sento il fuoco qui, e non ti chiedo di spegnerlo. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che custodisce la rabbia. Quando lo sai, la tieni tu invece che tenerti lei."
    ]
  },
  {
    id: "fear",
    triggers: ["fear", "afraid", "scared", "anxiety", "anxious", "worry", "worried", "nervous", "panic", "phobia", "terrified", "dread", "paura", "paure", "spaventato", "spaventata", "ansioso", "preoccupato", "preoccupazione", "nervoso", "panico", "fobia", "terrorizzato", "timore"],
    en: [
      "Fear is allowed in the room, so let's not push it away. {c1} carries {e1}, and {c2} adds {e2} — together they shed light on what's scaring you without making it bigger. We'll go at your pace.",
      "Let's be gentle here, because worry wears you down when it's alone. {c1} points to {e1}, which tells me there's something asking for reassurance. {c2} leans into {e2}, so the cards can't fix everything, but they can sit with you.",
      "I'll keep this steady and warm: fear shrinks when it's named. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at it, not running from it. You're braver than the worry says.",
      "No shame in being afraid; let's just look at it kindly. {c1} carries {e1}, which is the shape of the worry. {c2} adds {e2}, and we'll let the cards offer a small, real step forward.",
      "Let's treat this the way you'd treat a scared friend, with patience. {c1} points to {e1}, and {c2} leans into {e2} — together they turn the dark corner a little lighter. One breath at a time.",
      "I hear the worry, and I won't dismiss it or feed it. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's under the fear, which is usually something you love. That's worth protecting, gently."
    ],
    it: [
      "La paura è ammessa nella stanza, quindi non cacciamola. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme fanno luce su ciò che spaventa senza ingrandirlo. Andiamo al tuo ritmo.",
      "Siamo dolci qui, perché la preoccupazione logora quando è sola. {c1} indica {e1}, e questo mi dice che qualcosa chiede rassicurazione. {c2} va verso {e2}, quindi le carte non sistemano tutto, ma stanno con te.",
      "Resto fermo e caldo: la paura si rimpicciolisce quando la nomini. {c1} mostra {e1}, e {c2} porta {e2} — la guardiamo, non scappiamo. Sei più coraggioso di quanto dice la preoccupazione.",
      "Niente vergogna ad avere paura; guardiamola con gentilezza. {c1} porta {e1}, ed è la forma del timore. {c2} aggiunge {e2}, e lasciamo che le carte offrano un piccolo passo vero avanti.",
      "Trattiamola come faresti con un amico spaventato, con pazienza. {c1} indica {e1}, e {c2} va verso {e2} — insieme rendono l'angolo buio un po' più chiaro. Un respiro alla volta.",
      "Sento la preoccupazione, e non la scarto né la nutro. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che sta sotto la paura, che di solito è qualcosa che ami. Merita cura, con dolcezza."
    ]
  },
  {
    id: "conflict",
    triggers: ["revenge", "fight", "fighting", "argument", "argue", "conflict", "enemy", "grudge", "vendetta", "litigio", "litigare", "discussione", "conflitto", "nemico", "rancore"],
    en: [
      "Let's slow this down, because conflict wants to rush us. {c1} carries {e1}, and {c2} adds {e2} — together they show where the hurt is, not where the revenge is. We'll look for the steady path, not the loud one.",
      "I'll keep this honest and fair: hurting back rarely heals. {c1} points to {e1}, which tells me there's a real wound underneath. {c2} leans into {e2}, so the cards help you protect yourself without becoming what hurt you.",
      "Let's be grounded here, because grudges cost you more than them. {c1} shows {e1}, and {c2} brings {e2} — so we're weighing your peace against your pride. Your peace is worth more.",
      "No judgment on the anger, but let's not hand it the steering wheel. {c1} carries {e1}, which is the root of the fight. {c2} adds {e2}, and we'll let the cards point to a boundary, not a battle.",
      "Let's treat this with care, because conflict leaves a mark. {c1} points to {e1}, and {c2} leans into {e2} — together they honor the hurt without asking you to stay in it. You get to step out.",
      "I hear the heat, and I won't tell you to just forgive and move on. {c1} shows {e1}, and {c2} brings {e2} — they speak to what would actually settle this for you, which might be distance, not words. That's allowed."
    ],
    it: [
      "Rallentiamo, perché il conflitto vuole correre. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme mostrano dov'è il dolore, non la vendetta. Cerchiamo la via ferma, non quella rumorosa.",
      "Resto onesto e giusto: restituire il male raramente guarisce. {c1} indica {e1}, e questo mi dice che c'è una ferita vera sotto. {c2} va verso {e2}, quindi le carte aiutano a proteggerti senza diventare ciò che ti ha ferito.",
      "Andiamo con i piedi per terra, perché i rancori costano a te più che a loro. {c1} mostra {e1}, e {c2} porta {e2} — pesiamo la tua pace contro l'orgoglio. La tua pace vale di più.",
      "Niente giudizio sulla rabbia, ma non le diamo il volante. {c1} porta {e1}, ed è la radice del litigio. {c2} aggiunge {e2}, e lasciamo che le carte indichino un confine, non una battaglia.",
      "Trattiamola con cura, perché il conflitto lascia il segno. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano il dolore senza chiederti di restarcene. Puoi uscirne.",
      "Sento il calore, e non ti dico di perdonare e basta. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che sistemerebbe davvero questo per te, che potrebbe essere distanza, non parole. È permesso."
    ]
  },
  {
    id: "forgiveness",
    triggers: ["forgiveness", "forgive", "forgiving", "apologize", "apology", "sorry", "reconcile", "reconciliation", "perdono", "perdonare", "perdonando", "scusarsi", "scusa", "scuse", "riconciliazione", "riconciliarsi"],
    en: [
      "Forgiveness is heavy, so let's be patient and not rush it. {c1} carries {e1}, and {c2} adds {e2} — together they speak to release, not to excusing what happened. You get to let go without saying it was okay.",
      "Let's be gentle with this, because forgiving isn't the same as forgetting. {c1} points to {e1}, which tells me there's something asking to lighten. {c2} leans into {e2}, so the cards can't force your heart; they can only keep it company.",
      "I'll keep this grounded: forgiveness is for you first, them second. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at your freedom, not their comfort. That's allowed.",
      "No pressure here; let's just see what's true. {c1} carries {e1}, which is the weight you're carrying. {c2} adds {e2}, and we'll let the cards suggest a pace that's honest for you.",
      "Let's treat this kindly, because mending takes time. {c1} points to {e1}, and {c2} leans into {e2} — together they make room for peace without demanding it. Your timing is the right timing.",
      "I hear the struggle in this, and I won't push you either way. {c1} shows {e1}, and {c2} brings {e2} — they speak to what would actually lighten you, whether that's forgiveness or firm distance. Both can be love."
    ],
    it: [
      "Perdonare è pesante, quindi andiamo con pazienza e senza fretta. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di lasciare, non di scusare ciò che è successo. Puoi lasciare andare senza dire che andava bene.",
      "Siamo dolci qui, perché perdonare non è dimenticare. {c1} indica {e1}, e questo mi dice che qualcosa chiede di alleggerirsi. {c2} va verso {e2}, quindi le carte non forzano il cuore; gli fanno solo compagnia.",
      "Resto concreto: il perdono è prima per te, poi per loro. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo la tua libertà, non il loro conforto. È permesso.",
      "Niente pressione qui; vediamo cos'è vero. {c1} porta {e1}, ed è il peso che porti. {c2} aggiunge {e2}, e lasciamo che le carte suggeriscano un passo onesto per te.",
      "Trattiamola con gentilezza, perché ricucire vuole tempo. {c1} indica {e1}, e {c2} va verso {e2} — insieme fanno spazio alla pace senza pretenderla. Il tuo tempo è quello giusto.",
      "Sento la lotta qui, e non ti spingo in nessuna direzione. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti alleggerirebbe davvero, che sia perdono o distanza ferma. Entrambe possono essere amore."
    ]
  },
  {
    id: "closure",
    triggers: ["closure", "move on", "moving on", "letting go", "let go", "ending", "over", "done", "finished", "done with", "chiusura", "andare avanti", "lasciare andare", "lasciar andare", "finita", "finito", "concluso", "conclusa", "chiuso con"],
    en: [
      "Closure is something you give yourself, so let's look at it that way. {c1} carries {e1}, and {c2} adds {e2} — together they speak to release, not to waiting for someone else to hand it to you. You're allowed to close the door yourself.",
      "Let's be warm with this, because moving on is grief and hope at once. {c1} points to {e1}, which tells me there's something ready to loosen. {c2} leans into {e2}, so we're looking at what you're releasing and what you're making room for. Both matter.",
      "I'll keep this grounded: 'over' doesn't always feel clean, and that's okay. {c1} shows {e1}, and {c2} brings {e2} — they speak to the slow work of letting go, not a single moment. Be patient with the pace of it.",
      "No need to force an ending; let's just see what's here. {c1} carries {e1}, which is the heart of what's completing. {c2} adds {e2}, and that tells me the reading is about acceptance, not erasure. You can let go and still remember kindly.",
      "Let's treat this with care, because endings deserve respect. {c1} points to {e1}, and {c2} leans into {e2} — together they honor what was without chaining you to it. You're more ready than you feel.",
      "I hear the longing for peace in this, and it's within reach. {c1} shows {e1}, and {c2} brings {e2} — they speak to what would actually help you turn the page. Sometimes it's a small ritual; sometimes it's just a quiet decision. Let's find yours."
    ],
    it: [
      "La chiusura te la dai tu, quindi guardiamola così. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di lasciare, non di aspettare che qualcun altro te la dia. Hai il diritto di chiudere la porta da solo.",
      "Siamo caldi qui, perché andare avanti è lutto e speranza insieme. {c1} indica {e1}, e questo mi dice che c'è qualcosa pronto ad allentarsi. {c2} va verso {e2}, quindi guardiamo ciò che lasci e ciò a cui fai spazio. Entrambe contano.",
      "Resto concreto: 'finito' non sempre è pulito, e va bene. {c1} mostra {e1}, e {c2} porta {e2} — parlano del lavoro lento del lasciare andare, non di un momento solo. Sii paziente con il ritmo.",
      "Non forzare una fine; vediamo cos'è. {c1} porta {e1}, ed è il cuore di ciò che si completa. {c2} aggiunge {e2}, e questo mi dice che la lettura è su accettazione, non su cancellazione. Puoi lasciare e ricordare con gentilezza.",
      "Trattiamola con cura, perché le fini meritano rispetto. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano ciò che era senza incatenartici. Sei più pronto di quanto senti.",
      "Sento il desiderio di pace qui, ed è a portata. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti aiuterebbe davvero a girare pagina. A volte è un piccolo rito; a volte è solo una decisione quieta. Trova la tua."
    ]
  },
  {
    id: "newbeginning",
    triggers: ["new beginning", "fresh start", "new chapter", "start over", "start again", "new start", "new life", "new path", "begin again", "nuovo inizio", "nuova partenza", "nuovo capitolo", "ricominciare", "ripartire", "nuova vita", "nuovo percorso", "iniziare di nuovo"],
    en: [
      "A new beginning is hopeful, so let's look at it with warm eyes. {c1} carries {e1}, and {c2} adds {e2} — together they speak to what's opening, not to a guaranteed path. We'll find the one honest first step.",
      "Let's be practical and kind, because fresh starts are built, not wished. {c1} points to {e1}, which tells me there's real energy for change here. {c2} leans into {e2}, so we're looking at foundation, not fantasy. The cards show the ground; you lay the first stone.",
      "I'll keep this grounded: a new chapter starts small, and that's enough. {c1} shows {e1}, and {c2} brings {e2} — they speak to what supports the change, not the whole story at once. One real step today beats a grand plan never taken.",
      "No need to have it all mapped; let's just see what's here. {c1} carries {e1}, which is the heart of the fresh start. {c2} adds {e2}, and that tells me the reading is about momentum, not perfection. You're allowed to begin messy.",
      "Let's treat this with hope and honesty, because beginnings are tender. {c1} points to {e1}, and {c2} leans into {e2} — together they sketch what the new chapter is actually built on. That's worth knowing before you turn the page.",
      "I hear the readiness in this, and I honor it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of the change, not a verdict on it. Trust the pull forward, and trust yourself to take it one step at a time."
    ],
    it: [
      "Un nuovo inizio è speranzoso, quindi guardiamolo con occhi caldi. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che si apre, non di un percorso garantito. Troviamo il primo passo onesto.",
      "Siamo pratici e gentili, perché le partenze fresche si costruiscono, non si desiderano. {c1} indica {e1}, e questo mi dice che c'è energia vera per il cambiamento qui. {c2} va verso {e2}, quindi guardiamo alla base, non alla fantasia. Le carte mostrano il terreno; tu posi la prima pietra.",
      "Resto concreto: un nuovo capitolo inizia piccolo, ed è abbastanza. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che sostiene il cambiamento, non di tutta la storia insieme. Un passo vero oggi batte un grande piano mai preso.",
      "Non devi avere tutto mappato; vediamo cos'è. {c1} porta {e1}, ed è il cuore della partenza fresca. {c2} aggiunge {e2}, e questo mi dice che la lettura è su slancio, non su perfezione. Puoi iniziare in disordine.",
      "Trattiamola con speranza e onestà, perché gli inizi sono teneri. {c1} indica {e1}, e {c2} va verso {e2} — insieme disegnano su cosa si costruisce davvero il nuovo capitolo. Vale la pena saperlo prima di girare pagina.",
      "Sento la prontezza qui, e la onoro. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del cambiamento, non un verdetto su di esso. Fidati della spinta avanti, e fidati di te per prenderla un passo alla volta."
    ]
  },
  {
    id: "dreams",
    triggers: ["dream", "dreams", "dreaming", "nightmare", "nightmares", "sign", "signs", "omen", "omens", "synchronicity", "synchronicities", "sogno", "sogni", "sognare", "incubo", "incubi", "segno", "segni", "presagio", "presagi", "sincronicità"],
    en: [
      "Dreams and signs speak in their own language, so let's listen carefully. {c1} carries {e1}, and {c2} adds {e2} — together they speak to what's trying to reach you, not a fixed omen. We'll look at what the symbols actually point to.",
      "Let's be warm and grounded, because meaning is personal. {c1} points to {e1}, which tells me there's something asking for attention. {c2} leans into {e2}, so we're looking at the message beneath the image, not a prediction. You're the best translator of your own signs.",
      "I'll keep this honest: not every dream is a prophecy, and that's okay. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's stirring in you, which is real even when it's not literal. Let's find what's actually useful.",
      "No need to chase every sign; let's just see what's here. {c1} carries {e1}, which is the heart of what's showing up. {c2} adds {e2}, and that tells me the reading is about awareness, not alarm. Trust what resonates; let the rest go.",
      "Let's treat this with curiosity, because the unconscious is wise. {c1} points to {e1}, and {c2} leans into {e2} — together they honor the message without overdramatizing it. A sign is a nudge, not a sentence.",
      "I hear that something's trying to get through to you, and that's worth slowing down for. {c1} shows {e1}, and {c2} brings {e2} — they reflect what's asking to be noticed. Sit with it a while; the meaning often comes in its own time."
    ],
    it: [
      "Sogni e segni parlano la loro lingua, quindi ascoltiamo con cura. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che cerca di raggiungerti, non di un presagio fisso. Guardiamo a cosa indicano davvero i simboli.",
      "Siamo caldi e concreti, perché il senso è personale. {c1} indica {e1}, e questo mi dice che c'è qualcosa che chiede attenzione. {c2} va verso {e2}, quindi guardiamo al messaggio sotto l'immagine, non a una previsione. Sei il miglior traduttore dei tuoi segni.",
      "Resto onesto: non ogni sogno è una profezia, e va bene. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si agita in te, che è vero anche quando non è letterale. Troviamo cosa serve davvero.",
      "Non rincorrere ogni segno; vediamo cos'è. {c1} porta {e1}, ed è il cuore di ciò che si mostra. {c2} aggiunge {e2}, e questo mi dice che la lettura è su consapevolezza, non su allarme. Fidati di ciò che risuona; lascia il resto.",
      "Trattiamola con curiosità, perché l'inconscio è saggio. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano il messaggio senza drammatizzarlo. Un segno è una spinta, non una sentenza.",
      "Sento che qualcosa cerca di arrivare a te, e merita di rallentare. {c1} mostra {e1}, e {c2} porta {e2} — riflettono ciò che chiede di essere notato. Stacci un po'; il senso arriva col suo tempo."
    ]
  },
  {
    id: "soulmate",
    triggers: ["soulmate", "soul mate", "twin flame", "twinflame", "the one", "right person", "right person for me", "my person", "destined", "anima gemella", "anime gemelle", "fiamma gemella", "fiamme gemelle", "la persona giusta", "la mia persona", "predestinato", "predestinata"],
    en: [
      "Soulmate questions carry a lot of longing, so let's hold them gently. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the kind of connection forming, not a guaranteed name or date. The cards show the climate of your heart's readiness; you still choose who you let in.",
      "Let's be warm and honest, because 'the one' is a real hope and a heavy expectation. {c1} points to {e1}, which tells me there's a longing asking to be heard. {c2} leans into {e2}, so we're looking at what you're ready for, not a fixed destiny. The right person meets a ready you.",
      "I'll keep this grounded: a soulmate isn't found, they're met — and meeting takes two whole people. {c1} shows {e1}, and {c2} brings {e2} — they speak to where you are in that, not where they are. Your part is the part you can tend.",
      "No need to wait for a sign; let's just see what's here. {c1} carries {e1}, which is the heart of the longing. {c2} adds {e2}, and that tells me the reading is about readiness, not a countdown. You're allowed to want this and still live fully now.",
      "Let's treat this with care, because the heart knows what it wants. {c1} points to {e1}, and {c2} leans into {e2} — together they sketch the connection that's actually forming in your life. Sometimes it's already closer than you think.",
      "I hear the hope in this, and I won't diminish it or overpromise. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of your heart right now. Trust the pull, and trust that being whole yourself is the real magnet."
    ],
    it: [
      "Le domande sull'anima gemella portano molto desiderio, quindi teniamole con dolcezza. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del tipo di connessione che si forma, non di un nome o data garantiti. Le carte mostrano il clima della prontezza del tuo cuore; scegli tu chi far entrare.",
      "Siamo caldi e onesti, perché 'la persona giusta' è una speranza vera e un'aspettativa pesante. {c1} indica {e1}, e questo mi dice che c'è un desiderio da ascoltare. {c2} va verso {e2}, quindi guardiamo a ciò per cui sei pronto, non a un destino fisso. La persona giusta incontra un te pronto.",
      "Resto concreto: un'anima gemella non si trova, si incontra — e incontrarsi vuole due persone intere. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove sei tu in questo, non di dove sono loro. La tua parte è quella che puoi curare.",
      "Non aspettare un segno; vediamo cos'è. {c1} porta {e1}, ed è il cuore del desiderio. {c2} aggiunge {e2}, e questo mi dice che la lettura è su prontezza, non su un conto alla rovescia. Puoi volere questo e vivere pienamente ora.",
      "Trattiamola con cura, perché il cuore sa cosa vuole. {c1} indica {e1}, e {c2} va verso {e2} — insieme disegnano la connessione che si forma davvero nella tua vita. A volte è già più vicina di quanto pensi.",
      "Sento la speranza qui, e non la riduco né prometto troppo. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del tuo cuore ora. Fidati della spinta, e fidati che essere intero tu sia il vero magnete."
    ]
  },
  {
    id: "spiritual",
    triggers: ["spell", "magic", "black magic", "white magic", "ritual", "manifest", "manifestation", "curse", "cursed", "energy", "energies", "spirit", "spirits", "occult", "divination", "incantesimo", "incantesimi", "magia", "magia nera", "magia bianca", "rito", "rituale", "manifestare", "manifestazione", "maledizione", "maledetto", "energia", "energie", "spirito", "spiriti", "occulto", "divinazione"],
    en: [
      "Let's keep this grounded, because the spiritual is real but so are you. {c1} carries {e1}, and {c2} adds {e2} — together they speak to intention, which matters more than any ritual. Your own clarity is the strongest magic here.",
      "I'll be honest and warm: the cards don't control outcomes, they clarify your part in them. {c1} points to {e1}, which tells me you're reaching for something meaningful. {c2} leans into {e2}, so keep your feet on the ground while you reach.",
      "Let's be steady with this, because mystery is fine, fear isn't. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at energy and intention, not curses and doom. You have more say than you think.",
      "No need to dress this up in shadows; let's just see it clearly. {c1} carries {e1}, which is the heart of what you're working with. {c2} adds {e2}, and the cards reflect your power; they don't take it away.",
      "Let's treat this with respect and common sense together. {c1} points to {e1}, and {c2} leans into {e2} — together they point to what you're really seeking beneath the ritual. That's worth knowing.",
      "I hear the seeking in this, and it's a good kind of seeking. {c1} shows {e1}, and {c2} brings {e2} — they speak to the intention behind the practice, which is where the real power always lives. Keep it honest, and it'll keep you steady."
    ],
    it: [
      "Restiamo con i piedi per terra, perché lo spirituale è vero ma anche tu lo sei. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano d'intenzione, che conta più di ogni rito. La tua chiarezza è la magia più forte qui.",
      "Sono onesto e caldo: le carte non controllano i risultati, chiariscono la tua parte. {c1} indica {e1}, e questo mi dice che cerchi qualcosa di significativo. {c2} va verso {e2}, quindi tieni i piedi per terra mentre tendi la mano.",
      "Andiamo con fermezza, perché il mistero va bene, la paura no. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo energia e intenzione, non maledizioni e rovina. Hai più voce di quanto pensi.",
      "Non vestiamola di ombre; vediamola chiara. {c1} porta {e1}, ed è il cuore di ciò con cui lavori. {c2} aggiunge {e2}, e le carte riflettono il tuo potere; non lo tolgono.",
      "Trattiamola con rispetto e buon senso insieme. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano ciò che cerchi davvero sotto il rito. Vale la pena saperlo.",
      "Sento la ricerca qui, ed è una buona ricerca. {c1} mostra {e1}, e {c2} porta {e2} — parlano dell'intenzione dietro la pratica, che è dove vive sempre il potere vero. Tienila onesta, e ti terrà fermo."
    ]
  },
  {
    id: "light",
    triggers: ["angel", "angels", "light", "darkness", "dark", "shadow", "evil", "good", "divine", "sacred", "holy", "blessing", "blessed", "angelo", "angeli", "luce", "oscurità", "buio", "ombra", "male", "bene", "divino", "sacro", "santo", "santa", "benedizione", "benedetto", "benedetta"],
    en: [
      "Let's keep this open and kind, because light and shadow both belong. {c1} carries {e1}, and {c2} adds {e2} — together they speak to balance, not to sides. You don't have to pick a team to be okay.",
      "I'll be warm with this: the dark isn't your enemy, it's just unlit. {c1} points to {e1}, which tells me you're seeking clarity, not a verdict. {c2} leans into {e2}, so the cards help you see, not divide.",
      "Let's be grounded here, because the sacred shows up in ordinary things too. {c1} shows {e1}, and {c2} brings {e2} — so we're looking for what's true, not what's dramatic. Quiet counts.",
      "No need to fear the dark in the reading; let's just understand it. {c1} carries {e1}, which is the heart of what's moving. {c2} adds {e2}, and we'll let the cards point to gentleness, not to alarm.",
      "Let's treat this with care, because meaning is personal. {c1} points to {e1}, and {c2} leans into {e2} — together they honor your search without telling you what to believe. That's yours to hold.",
      "I hear the seeking in this, and it's a beautiful one. {c1} shows {e1}, and {c2} brings {e2} — they speak to the balance you're reaching for, which is more about wholeness than purity. Both light and shadow are part of being whole."
    ],
    it: [
      "Restiamo aperti e gentili, perché luce e ombra appartengono entrambe. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di equilibrio, non di fazioni. Non devi scegliere una squadra per stare bene.",
      "Sono caldo qui: il buio non è il tuo nemico, è solo non illuminato. {c1} indica {e1}, e questo mi dice che cerchi chiarezza, non un verdetto. {c2} va verso {e2}, quindi le carte aiutano a vedere, non a dividere.",
      "Andiamo con i piedi per terra, perché il sacro si mostra anche nelle cose ordinarie. {c1} mostra {e1}, e {c2} porta {e2} — cerchiamo ciò che è vero, non ciò che è drammatico. Il quieto conta.",
      "Non temere il buio nella lettura; capiamolo e basta. {c1} porta {e1}, ed è il cuore di ciò che si muove. {c2} aggiunge {e2}, e lasciamo che le carte indichino dolcezza, non allarme.",
      "Trattiamola con cura, perché il senso è personale. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano la tua ricerca senza dirti cosa credere. Quello è tuo da tenere.",
      "Sento la ricerca qui, ed è bella. {c1} mostra {e1}, e {c2} porta {e2} — parlano dell'equilibrio che cerchi, che è più su interezza che su purezza. Luce e ombra sono entrambe parte dell'essere interi."
    ]
  },
  {
    id: "addiction",
    triggers: ["addiction", "addicted", "drink", "drinking", "alcohol", "drunk", "drugs", "drug", "smoking", "smoke", "gamble", "gambling", "gambling", "sober", "sobriety", "relapse", "craving", "dipendenza", "dipendente", "bere", "bevo", "alcol", "ubriaco", "droghe", "droga", "fumare", "fumo", "giocare", "gioco d'azzardo", "sobrio", "sobrietà", "ricaduta", "voglia"],
    en: [
      "This takes courage to ask, so let's be honest and kind with it. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the pull and your power in it, not a verdict. The cards can reflect; for real support, please lean on the people and programs trained to help. You deserve that.",
      "Let's be warm and grounded, because this kind of struggle is hard and real. {c1} points to {e1}, which tells me there's something asking for care here. {c2} leans into {e2}, so we're looking at one honest step, not a whole cure. Small and steady is how this actually moves.",
      "I'll keep this steady: the cards don't replace the work, but they can sit with you while you do it. {c1} shows {e1}, and {c2} brings {e2} — they speak to what supports you, not what shames you. Shame never helped anyone heal.",
      "No judgment here, not one ounce; let's just see what's here. {c1} carries {e1}, which is the heart of what you're facing. {c2} adds {e2}, and that tells me the reading is about compassion, not condemnation. You're more than the habit.",
      "Let's treat this the way it deserves, with respect and no lectures. {c1} points to {e1}, and {c2} leans into {e2} — together they point to the next kind, true move. One day at a time isn't a cliché; it's how freedom is actually built.",
      "I hear the weight of this, and I won't minimize it or moralize it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of your resolve right now. Trust the support around you, and trust yourself to take the next honest step. Both matter."
    ],
    it: [
      "Chiederlo vuole coraggio, quindi siamo onesti e gentili. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano della spinta e del tuo potere, non di un verdetto. Le carte riflettono; per il supporto vero, appoggiati a chi e ai programmi preparati ad aiutare. Lo meriti.",
      "Siamo caldi e concreti, perché questa lotta è dura e vera. {c1} indica {e1}, e questo mi dice che c'è qualcosa che chiede cura qui. {c2} va verso {e2}, quindi guardiamo a un passo onesto, non a una cura intera. Piccolo e fermo è come si muove davvero.",
      "Resto fermo: le carte non sostituiscono il lavoro, ma possono stare con te mentre lo fai. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti sostiene, non di ciò che ti vergogna. La vergogna non ha mai guarito nessuno.",
      "Niente giudizio qui, nemmeno un grammo; vediamo cos'è. {c1} porta {e1}, ed è il cuore di ciò che affronti. {c2} aggiunge {e2}, e questo mi dice che la lettura è su compassione, non su condanna. Sei più dell'abitudine.",
      "Trattiamola come merita, con rispetto e senza prediche. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano la prossima mossa gentile e vera. Un giorno alla volta non è un cliché; è come si costruisce davvero la libertà.",
      "Sento il peso di questo, e non lo minimizzo né lo moralizzo. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima della tua risolutezza ora. Fidati del supporto attorno a te, e fidati di te per il prossimo passo onesto. Entrambe contano."
    ]
  },
  {
    id: "motivation",
    triggers: ["motivation", "motivate", "motivated", "procrastinate", "procrastination", "procrastinating", "lazy", "laziness", "stuck", "stuck in a rut", "discipline", "focus", "driven", "drive", "motivazione", "motivare", "motivato", "procrastinare", "procrastinazione", "pigro", "pigrizia", "bloccato", "bloccata", "disciplina", "concentrazione", "spinta"],
    en: [
      "Motivation questions are practical, so let's be kind and useful. {c1} carries {e1}, and {c2} adds {e2} — together they speak to what's blocking the spark, not a verdict on your character. We'll find the one small thing that actually gets you moving.",
      "Let's be honest without being hard on yourself, because stuck isn't lazy. {c1} points to {e1}, which tells me there's something underneath the stillness. {c2} leans into {e2}, so we're looking at what would actually help, not what you 'should' do. Shame is terrible fuel.",
      "I'll keep this grounded: momentum comes from small moves, not big feelings. {c1} shows {e1}, and {c2} brings {e2} — they speak to the next tiny step, not the whole mountain. One honest action beats a week of waiting to feel ready.",
      "No need to whip yourself; let's just see what's here. {c1} carries {e1}, which is the heart of the stall. {c2} adds {e2}, and that tells me the reading is about gentleness with a direction, not force. You can be kind to yourself and still move.",
      "Let's treat this the way a good coach would, with warmth and a clear next play. {c1} points to {e1}, and {c2} leans into {e2} — together they point to what would actually loosen the stuck. Often it's rest, not more pushing.",
      "I hear the frustration in this, and it's valid. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of your drive right now. Start smaller than you think you should, and let the momentum build its own energy. That's how it actually works."
    ],
    it: [
      "Le domande di motivazione sono pratiche, quindi siamo gentili e utili. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che blocca la scintilla, non di un verdetto sul tuo carattere. Troviamo la cosa piccola che ti muove davvero.",
      "Siamo onesti senza essere duri con te, perché bloccato non è pigro. {c1} indica {e1}, e questo mi dice che c'è qualcosa sotto la quiete. {c2} va verso {e2}, quindi guardiamo a ciò che aiuterebbe davvero, non a ciò che 'dovresti' fare. La vergogna è un carburante pessimo.",
      "Resto concreto: lo slancio viene da piccole mosse, non da grandi sentimenti. {c1} mostra {e1}, e {c2} porta {e2} — parlano del prossimo piccolo passo, non della montagna intera. Un'azione onesta batte una settimana ad aspettare di sentirti pronto.",
      "Non frustarti; vediamo cos'è. {c1} porta {e1}, ed è il cuore dello stallo. {c2} aggiunge {e2}, e questo mi dice che la lettura è su gentilezza con una direzione, non su forza. Puoi essere gentile con te e muoverti comunque.",
      "Trattiamola come farebbe un buon allenatore, con calore e una prossima mossa chiara. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano ciò che allenterebbe davvero il blocco. Spesso è riposo, non più spinta.",
      "Sento la frustrazione qui, ed è valida. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima della tua spinta ora. Inizia più piccolo di quanto pensi di dover fare, e lascia che lo slancio costruisca la sua energia. È così che funziona."
    ]
  },
  {
    id: "selfworth",
    triggers: ["self-worth", "self worth", "confidence", "self-esteem", "self esteem", "worthy", "worth", "good enough", "enough", "value myself", "self doubt", "self-doubt", "insecure", "insecurity", "autostima", "fiducia in me", "fiducia in me stesso", "degno", "valore", "abbastanza", "abbastanza buono", "valutare me stesso", "insicuro", "insicurezza", "dubbio su di me"],
    en: [
      "This is a tender one, so let's be gentle and honest at once. {c1} carries {e1}, and {c2} adds {e2} — together they speak to how you see yourself, not to a fixed truth about you. The cards reflect you kindly; the verdict was never theirs to give.",
      "Let's be warm with this, because worth isn't earned, it's remembered. {c1} points to {e1}, which tells me there's something asking to be recognized in you. {c2} leans into {e2}, so we're looking at what's clouding the view, not what's wrong with you. Nothing is.",
      "I'll keep this grounded: confidence is built one honest moment at a time, not summoned. {c1} shows {e1}, and {c2} brings {e2} — they speak to where your footing is steadier than you feel. You're more enough than the doubt lets you see.",
      "No need to prove anything here; let's just see what's true. {c1} carries {e1}, which is the heart of how you're holding yourself. {c2} adds {e2}, and that tells me the reading is about gentleness, not grading. You don't have to earn your place.",
      "Let's treat this the way you'd treat a good friend, with care and no criticism. {c1} points to {e1}, and {c2} leans into {e2} — together they point to what would actually help you stand a little taller. Often it's rest, not achievement.",
      "I hear the doubt in this, and I won't argue with it or feed it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of how you're seeing yourself right now. You were never broken; you were just tired. That's a different thing."
    ],
    it: [
      "È una domanda tenera, quindi siamo gentili e onesti insieme. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di come ti vedi, non di una verità fissa su di te. Le carte ti riflettono con gentilezza; il verdetto non era mai loro da dare.",
      "Siamo caldi qui, perché il valore non si guadagna, si ricorda. {c1} indica {e1}, e questo mi dice che c'è qualcosa da riconoscere in te. {c2} va verso {e2}, quindi guardiamo a ciò che offusca la vista, non a cosa c'è di sbagliato in te. Niente.",
      "Resto concreto: la fiducia si costruisce un momento onesto alla volta, non si evoca. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove il tuo appoggio è più fermo di quanto senti. Sei più abbastanza di quanto ti lasci vedere il dubbio.",
      "Non devi provare niente qui; vediamo cos'è vero. {c1} porta {e1}, ed è il cuore di come tieni te stesso. {c2} aggiunge {e2}, e questo mi dice che la lettura è su gentilezza, non su voti. Non devi guadagnarti il tuo posto.",
      "Trattiamola come faresti con un buon amico, con cura e senza critica. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano ciò che ti aiuterebbe davvero a stare un po' più dritto. Spesso è riposo, non risultato.",
      "Sento il dubbio qui, e non discuto con lui né lo nutro. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima di come ti vedi ora. Non sei mai stato rotto; eri solo stanco. È una cosa diversa."
    ]
  },
  {
    id: "change",
    triggers: ["change", "changing", "transition", "transitions", "transform", "transformation", "shift", "shifting", "new phase", "new season", "cambiamento", "cambiamenti", "cambiare", "transizione", "transizioni", "trasformare", "trasformazione", "spostamento", "nuova fase", "nuova stagione"],
    en: [
      "Change is unsettling even when it's good, so let's look at it steadily. {c1} carries {e1}, and {c2} adds {e2} — together they speak to what's shifting, not a guaranteed destination. We'll find what the cards actually support.",
      "Let's be warm and practical, because transitions ask a lot of us. {c1} points to {e1}, which tells me there's real movement here. {c2} leans into {e2}, so we're looking at what helps you move with it, not against it. Flow beats force.",
      "I'll keep this grounded: change isn't a single moment, it's a season. {c1} shows {e1}, and {c2} brings {e2} — they speak to the climate of the shift, not the whole outcome. Be patient with the middle part; that's where most of it happens.",
      "No need to brace; let's just see what's here. {c1} carries {e1}, which is the heart of what's transforming. {c2} adds {e2}, and that tells me the reading is about adaptability, not control. You're more flexible than you feel.",
      "Let's treat this with care, because even wanted change is loss and gain together. {c1} points to {e1}, and {c2} leans into {e2} — together they honor both. You're allowed to grieve what's going and welcome what's coming, at the same time.",
      "I hear the uncertainty in this, and it's natural. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of the change, not a verdict on it. Trust the process, and trust yourself to meet it. That's always been enough."
    ],
    it: [
      "Il cambiamento inquieta anche quando è buono, quindi guardiamolo con calma. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che si sposta, non di una destinazione garantita. Troviamo cosa sostengono davvero le carte.",
      "Siamo caldi e pratici, perché le transizioni ci chiedono molto. {c1} indica {e1}, e questo mi dice che c'è movimento vero qui. {c2} va verso {e2}, quindi guardiamo a ciò che ti aiuta a muoverti con esso, non contro. Il flusso batte la forza.",
      "Resto concreto: il cambiamento non è un momento, è una stagione. {c1} mostra {e1}, e {c2} porta {e2} — parlano del clima del cambiamento, non dell'esito intero. Sii paziente con la parte di mezzo; è lì che succede quasi tutto.",
      "Non prepararti; vediamo cos'è. {c1} porta {e1}, ed è il cuore di ciò che si trasforma. {c2} aggiunge {e2}, e questo mi dice che la lettura è su adattabilità, non su controllo. Sei più flessibile di quanto senti.",
      "Trattiamola con cura, perché anche il cambiamento voluto è perdita e guadagno insieme. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano entrambi. Puoi piangere ciò che va e accogliere ciò che arriva, insieme.",
      "Sento l'incertezza qui, ed è naturale. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del cambiamento, non un verdetto su di esso. Fidati del processo, e fidati di te per incontrarlo. È sempre bastato."
    ]
  },
  {
    id: "grief",
    triggers: ["grief", "loss", "lost", "death", "died", "grieving", "mourn", "mourning", "passed away", "passed on", "funeral", "lutto", "perdita", "perso", "persa", "morte", "morto", "morta", "elaborare il lutto", "luttuoso", "venuto a mancare", "funerale"],
    en: [
      "Let's be gentle, because this one's tender. {c1} carries {e1}, and {c2} adds {e2} — together they acknowledge the hurt without asking you to perform being okay. You're allowed to take your time.",
      "I'll keep this kind: grief is real, and the cards don't rush it. {c1} points to {e1}, which tells me there's a wound asking for care. {c2} leans into {e2}, so we'll let the cards sit with you, not push you.",
      "Let's be honest and soft, because healing isn't linear. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at what you need, not what's expected. Rest counts as a step.",
      "No shame in still hurting; let's just look at it warmly. {c1} carries {e1}, which is the heart of the ache. {c2} adds {e2}, and we'll let the cards point to a small kindness for yourself.",
      "Let's treat this the way grief deserves, with patience. {c1} points to {e1}, and {c2} leans into {e2} — together they make room for the loss without rushing it out. You set the pace.",
      "I hear the weight of this, and I won't try to fix it with words. {c1} shows {e1}, and {c2} brings {e2} — they speak to the love that's underneath the loss, which is why it hurts so much. That love doesn't go anywhere."
    ],
    it: [
      "Andiamo con dolcezza, perché qui è tenero. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme riconoscono il dolore senza chiederti di fare finta di stare bene. Puoi prenderti il tuo tempo.",
      "Resto gentile: il lutto è vero, e le carte non lo affrettano. {c1} indica {e1}, e questo mi dice che c'è una ferita che chiede cura. {c2} va verso {e2}, quindi lasciamo che le carte stiano con te, non ti spingano.",
      "Siamo onesti e morbidi, perché guarire non è lineare. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo cosa ti serve, non cosa si aspetta. Riposare conta come passo.",
      "Niente vergogna a soffrire ancora; guardiamolo con calore. {c1} porta {e1}, ed è il cuore del male. {c2} aggiunge {e2}, e lasciamo che le carte indichino una piccola gentilezza per te.",
      "Trattiamola come merita il lutto, con pazienza. {c1} indica {e1}, e {c2} va verso {e2} — insieme fanno spazio alla perdita senza cacciarla. Il ritmo lo decidi tu.",
      "Sento il peso di questo, e non provo a sistemarlo con le parole. {c1} mostra {e1}, e {c2} porta {e2} — parlano dell'amore che sta sotto la perdita, che è perché fa così male. Quell'amore non va da nessuna parte."
    ]
  },
  {
    id: "trust",
    triggers: ["trust", "trusting", "trustworthy", "trust him", "trust her", "trust them", "can i trust", "fiducia", "fidarsi", "fidarmi", "affidabile", "fidarmi di lui", "fidarmi di lei", "fidarmi di loro", "posso fidarmi"],
    en: [
      "Trust is the real question beneath a lot of questions, so let's look at it honestly. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the climate of faith between you, not a verdict. The cards reflect the energy; your gut and the real evidence matter too.",
      "Let's be warm and careful, because trust is built and broken in small moments. {c1} points to {e1}, which tells me there's something asking to be weighed. {c2} leans into {e2}, so we're looking at what supports trust, not what demands it. Both are worth hearing.",
      "I'll keep this grounded: trust isn't a single decision, it's a pattern. {c1} shows {e1}, and {c2} brings {e2} — they speak to the track record and the current weather together. You're allowed to trust slowly and still be wise.",
      "No need to force a yes or no; let's just see what's here. {c1} carries {e1}, which is the heart of what's between you. {c2} adds {e2}, and that tells me the reading is about discernment, not suspicion. There's a difference.",
      "Let's treat this with care, because trust given wisely is a gift, not a gamble. {c1} points to {e1}, and {c2} leans into {e2} — together they point to what would actually help you decide. Often it's time, not more thinking.",
      "I hear the weighing in this, and it's a wise kind of weighing. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of trust right now. You don't have to decide everything at once; one honest observation at a time is enough."
    ],
    it: [
      "La fiducia è la vera domanda sotto molte domande, quindi guardiamola con onestà. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del clima di fede tra voi, non di un verdetto. Le carte riflettono l'energia; la tua pancia e le prove vere contano anche.",
      "Siamo caldi e attenti, perché la fiducia si costruisce e si rompe in piccoli momenti. {c1} indica {e1}, e questo mi dice che c'è qualcosa da pesare. {c2} va verso {e2}, quindi guardiamo a ciò che sostiene la fiducia, non a ciò che la pretende. Entrambe valgono.",
      "Resto concreto: la fiducia non è una decisione sola, è un pattern. {c1} mostra {e1}, e {c2} porta {e2} — parlano del track record e del clima attuale insieme. Hai il diritto di fidarti lentamente e restare saggio.",
      "Non forzare un sì o un no; vediamo cos'è. {c1} porta {e1}, ed è il cuore di ciò che c'è tra voi. {c2} aggiunge {e2}, e questo mi dice che la lettura è su discernimento, non su sospetto. C'è una differenza.",
      "Trattiamola con cura, perché la fiducia data con saggezza è un dono, non una scommessa. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano ciò che ti aiuterebbe davvero a decidere. Spesso è tempo, non più pensiero.",
      "Sento la pesatura qui, ed è una pesatura saggia. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima della fiducia ora. Non devi decidere tutto insieme; un'osservazione onesta alla volta basta."
    ]
  },
  {
    id: "boundaries",
    triggers: ["boundaries", "boundary", "toxic", "narcissist", "narcissistic", "narcissism", "manipulate", "manipulation", "manipulative", "controlling", "control freak", "gaslight", "gaslighting", "confini", "limite", "limiti", "tossico", "tossica", "narcisista", "narcisistico", "manipolare", "manipolazione", "manipolatore", "controllare", "gaslighting"],
    en: [
      "Let's be steady with this, because boundaries are an act of care, not cruelty. {c1} carries {e1}, and {c2} adds {e2} — together they speak to what's healthy for you, not what's expected of you. You're allowed to protect your peace.",
      "Let's be honest and kind: you can love someone and still not let them run you. {c1} points to {e1}, which tells me there's something asking for a line. {c2} leans into {e2}, so we're looking at what steadies you, not what pleases them. Your wellbeing isn't negotiable.",
      "I'll keep this grounded: a boundary isn't a wall, it's a door with a handle on your side. {c1} shows {e1}, and {c2} brings {e2} — they speak to where you get to choose who comes in and how close. That's always been your right.",
      "No shame in needing distance; let's just see what's here. {c1} carries {e1}, which is the heart of what's draining you. {c2} adds {e2}, and that tells me the reading is about self-respect, not selfishness. There's a real difference.",
      "Let's treat this with care, because setting a limit is brave. {c1} points to {e1}, and {c2} leans into {e2} — together they point to the next kind, firm step. You don't have to explain it to death; a clear, gentle no is enough.",
      "I hear the weariness in this, and it's real. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of the dynamic and what it's costing you. You're not unkind for stepping back; you're wise. Trust that."
    ],
    it: [
      "Andiamo fermi qui, perché i confini sono un atto di cura, non di crudeltà. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che è sano per te, non di ciò che ci si aspetta da te. Hai il diritto di proteggere la tua pace.",
      "Siamo onesti e gentili: puoi amare qualcuno e non lasciare che ti comandi. {c1} indica {e1}, e questo mi dice che c'è qualcosa che chiede una linea. {c2} va verso {e2}, quindi guardiamo a ciò che ti ferma, non a ciò che li accontenta. Il tuo benessere non è negoziabile.",
      "Resto concreto: un confine non è un muro, è una porta con la maniglia dalla tua parte. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove scegli tu chi entra e quanto vicino. È sempre stato un tuo diritto.",
      "Niente vergogna ad aver bisogno di distanza; vediamo cos'è. {c1} porta {e1}, ed è il cuore di ciò che ti prosciuga. {c2} aggiunge {e2}, e questo mi dice che la lettura è su rispetto di sé, non su egoismo. C'è una differenza vera.",
      "Trattiamola con cura, perché mettere un limite è coraggio. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano il prossimo passo gentile e fermo. Non devi spiegarlo fino alla morte; un no chiaro e gentile basta.",
      "Sento la stanchezza qui, ed è vera. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima della dinamica e ciò che ti costa. Non sei cattivo a fare un passo indietro; sei saggio. Fidati."
    ]
  },
  {
    id: "connection",
    triggers: ["together", "alone", "lonely", "loneliness", "connection", "connected", "disconnect", "isolated", "isolation", "unity", "belonging", "insieme", "solo", "solitudine", "solitario", "solitaria", "connessione", "connesso", "connessa", "isolato", "isolata", "isolamento", "unità", "appartenenza"],
    en: [
      "Let's be honest and warm about this, because belonging is a real need. {c1} carries {e1}, and {c2} adds {e2} — together they speak to closeness and the space around it. You're not as alone as it feels.",
      "I'll keep this kind: being alone isn't the same as being unwanted. {c1} points to {e1}, which tells me there's a longing asking to be heard. {c2} leans into {e2}, so the cards keep it company while you find your way.",
      "Let's be grounded here, because connection starts with how you meet yourself. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at the bridge, not just the gap. Small steps count.",
      "No shame in feeling lonely; let's just look at it gently. {c1} carries {e1}, which is the heart of the longing. {c2} adds {e2}, and we'll let the cards point to one honest place to start.",
      "Let's treat this with care, because togetherness is built, not found. {c1} points to {e1}, and {c2} leans into {e2} — together they show where the opening is. That's enough to begin.",
      "I hear the ache in this, and it's a human ache. {c1} shows {e1}, and {c2} brings {e2} — they speak to the connection that's possible, not just the distance you feel. Sometimes it starts with one small reach."
    ],
    it: [
      "Siamo onesti e caldi, perché appartenere è un bisogno vero. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di vicinanza e dello spazio attorno. Non sei solo come sembra.",
      "Resto gentile: essere soli non è come non essere desiderati. {c1} indica {e1}, e questo mi dice che c'è un desiderio da ascoltare. {c2} va verso {e2}, quindi le carte gli fanno compagnia mentre trovi la via.",
      "Andiamo con i piedi per terra, perché la connessione inizia da come incontri te. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo il ponte, non solo il vuoto. I piccoli passi contano.",
      "Niente vergogna a sentirsi soli; guardiamolo con dolcezza. {c1} porta {e1}, ed è il cuore del desiderio. {c2} aggiunge {e2}, e lasciamo che le carte indichino un posto onesto da cui partire.",
      "Trattiamola con cura, perché lo stare insieme si costruisce, non si trova. {c1} indica {e1}, e {c2} va verso {e2} — insieme mostrano dov'è l'apertura. Basta per cominciare.",
      "Sento il dolore qui, ed è un dolore umano. {c1} mostra {e1}, e {c2} porta {e2} — parlano della connessione possibile, non solo della distanza che senti. A volte inizia con una piccola mano tesa."
    ]
  },
  {
    id: "communication",
    triggers: ["communication", "communicate", "call", "text", "message", "talk", "speak", "miss", "contact", "reach", "reply", "respond", "conversation", "reach out", "hear from", "comunicare", "comunicazione", "chiamare", "chiamata", "messaggio", "parlare", "mancare", "manchi", "contattare", "rispondere", "conversazione", "farsi sentire", "sentire da"],
    en: [
      "Let's look at the words between you, because that's where this lives. {c1} carries {e1}, and {c2} adds {e2} — together they speak to reaching out and being heard. We'll find the honest thing to say, not the clever one.",
      "Communication is practical, so let's keep it warm and clear. {c1} points to {e1}, which tells me there's something real waiting to be said. {c2} leans into {e2}, so the cards don't script your words; they help you find your own.",
      "I'll keep this grounded: most of these questions come down to timing and tone. {c1} shows {e1}, and {c2} brings {e2} — so we're weighing when and how, not if you're allowed. You're allowed.",
      "Let's be gentle with this, because reaching out takes courage. {c1} carries {e1}, which is the heart of the message. {c2} adds {e2}, and we'll let the cards point to a kind, honest way forward.",
      "No need to overthink the words; let's see what the cards actually suggest. {c1} points to {e1}, and {c2} leans into {e2} — together they nudge toward connection, not performance. Keep it simple and true.",
      "I hear the wanting in this, and it's okay to want to be heard. {c1} shows {e1}, and {c2} brings {e2} — they speak to what would actually move the conversation forward. Sometimes it's less words, not more."
    ],
    it: [
      "Guardiamo le parole tra voi, perché è lì che vive la questione. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di farsi sentire. Troviamo la cosa onesta da dire, non quella furba.",
      "La comunicazione è pratica, quindi restiamo caldi e chiari. {c1} indica {e1}, e questo mi dice che c'è qualcosa di vero da dire. {c2} va verso {e2}, quindi le carte non scrivono le parole; ti aiutano a trovare le tue.",
      "Dico terra-terra: gran parte di queste domande è tempismo e tono. {c1} mostra {e1}, e {c2} porta {e2} — pesiamo quando e come, non se ti è permesso. Ti è permesso.",
      "Andiamo con dolcezza, perché farsi avanti vuole coraggio. {c1} porta {e1}, ed è il cuore del messaggio. {c2} aggiunge {e2}, e lasciamo che le carte indichino una via gentile e onesta.",
      "Non pensare troppo alle parole; vediamo cosa suggeriscono le carte. {c1} indica {e1}, e {c2} va verso {e2} — insieme spingono verso la connessione, non la recita. Semplice e vero.",
      "Sento il desiderio qui, ed è okay voler essere ascoltato. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che farebbe davvero andare avanti la conversazione. A volte sono meno parole, non di più."
    ]
  },
  {
    id: "time",
    triggers: ["future", "past", "present", "timing", "soon", "wait", "waiting", "when", "how long", "how soon", "futuro", "passato", "presente", "presto", "aspettare", "attesa", "quando", "quanto tempo", "quanto presto", "tempismo"],
    en: [
      "Let's not rush the timing, because 'when' is rarely the real question. {c1} carries {e1}, and {c2} adds {e2} — together they speak to readiness, not to a date. You're allowed to move when you're ready.",
      "I'll keep this grounded: the future isn't fixed, it's shaped. {c1} points to {e1}, which tells me you're looking ahead, and that's wise. {c2} leans into {e2}, so the cards show direction, not a deadline.",
      "Let's be warm with the waiting, because patience is hard. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at what the pause is for. It's not empty time.",
      "No need to force a date; let's see what's actually moving. {c1} carries {e1}, which is the heart of the timing. {c2} adds {e2}, and we'll let the cards point to the next honest moment.",
      "Let's treat the past gently and the future calmly. {c1} points to {e1}, and {c2} leans into {e2} — together they keep you in the present, where your choices live. That's where your power is.",
      "I hear the impatience in this, and it's understandable. {c1} shows {e1}, and {c2} brings {e2} — they speak to the pace of things, not a fixed schedule. Trust the unfolding; you're not behind."
    ],
    it: [
      "Non affrettiamo il tempismo, perché 'quando' raramente è la vera domanda. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di prontezza, non di una data. Puoi muoverti quando sei pronto.",
      "Resto concreto: il futuro non è fisso, si modella. {c1} indica {e1}, e questo mi dice che guardi avanti, ed è saggio. {c2} va verso {e2}, quindi le carte mostrano direzione, non scadenza.",
      "Andiamo con dolcezza nell'attesa, perché la pazienza è dura. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo a cosa serve la pausa. Non è tempo vuoto.",
      "Non forziamo una data; vediamo cosa si muove davvero. {c1} porta {e1}, ed è il cuore del tempismo. {c2} aggiunge {e2}, e lasciamo che le carte indichino il prossimo momento onesto.",
      "Trattiamo il passato con dolcezza e il futuro con calma. {c1} indica {e1}, e {c2} va verso {e2} — insieme ti tengono nel presente, dove vivono le tue scelte. Lì sta il tuo potere.",
      "Sento l'impazienza qui, ed è comprensibile. {c1} mostra {e1}, e {c2} porta {e2} — parlano del ritmo delle cose, non di un calendario fisso. Fidati dello svolgersi; non sei in ritardo."
    ]
  },
  {
    id: "life",
    triggers: ["life", "lives", "purpose", "meaning", "path", "journey", "destiny", "fate", "direction", "calling", "vita", "vite", "scopo", "significato", "percorso", "cammino", "viaggio", "destino", "fato", "direzione", "vocazione"],
    en: [
      "Let's keep this human, because purpose isn't a prize, it's a path. {c1} carries {e1}, and {c2} adds {e2} — together they speak to direction, not to a fixed destiny. You're allowed to grow into it.",
      "I'll be warm with this: big questions deserve small, honest steps. {c1} points to {e1}, which tells me you're reaching for meaning, and that's enough. {c2} leans into {e2}, so the cards don't solve it; they walk with you.",
      "Let's be grounded here, because a life is built day by day. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at where your effort wants to go. That's the real question.",
      "No need to have it all figured out; let's just see the next step. {c1} carries {e1}, which is the heart of where you are. {c2} adds {e2}, and we'll let the cards point to one honest direction.",
      "Let's treat this with care, because your path is yours, not a template. {c1} points to {e1}, and {c2} leans into {e2} — together they honor the search without rushing it. Meaning finds you as you move.",
      "I hear the bigness of this, and I won't shrink it or solve it cheaply. {c1} shows {e1}, and {c2} brings {e2} — they speak to the direction that's already forming in you. You don't have to find it; you have to let it find you."
    ],
    it: [
      "Restiamo umani, perché lo scopo non è un premio, è un cammino. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di direzione, non di un destino fisso. Puoi crescerci dentro.",
      "Sono caldo qui: le domande grandi vogliono passi piccoli e onesti. {c1} indica {e1}, e questo mi dice che cerchi senso, e basta. {c2} va verso {e2}, quindi le carte non lo risolvono; camminano con te.",
      "Andiamo con i piedi per terra, perché una vita si costruisce giorno per giorno. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo dove vuole andare il tuo sforzo. È la domanda vera.",
      "Non devi avere tutto chiaro; vediamo il prossimo passo. {c1} porta {e1}, ed è il cuore di dove sei. {c2} aggiunge {e2}, e lasciamo che le carte indichino una direzione onesta.",
      "Trattiamola con cura, perché il tuo percorso è tuo, non un modello. {c1} indica {e1}, e {c2} va verso {e2} — insieme onorano la ricerca senza affrettarla. Il senso ti raggiunge mentre cammini.",
      "Sento la grandezza di questo, e non la rimpicciolisco né la risolvo a buon mercato. {c1} mostra {e1}, e {c2} porta {e2} — parlano della direzione che già si forma in te. Non devi trovarla; devi lasciare che ti trovi."
    ]
  },
  {
    id: "questioning",
    triggers: ["what", "which", "why", "how", "should", "decide", "decision", "choice", "choose", "doubt", "unsure", "cosa", "quale", "perché", "come", "dovrei", "decidere", "decisione", "scelta", "scegliere", "dubbio", "incerto", "incerta"],
    en: [
      "Let's not let the question get bigger than you. {c1} carries {e1}, and {c2} adds {e2} — together they narrow it down to something you can actually hold. A small clear step beats a grand uncertain one.",
      "I'll keep this practical, because doubt shrinks when you have one real option. {c1} points to {e1}, which tells me the choice matters to you. {c2} leans into {e2}, so the cards don't decide for you; they clear the view.",
      "Let's be warm with the uncertainty, because not knowing is hard. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at what's true now, not what's guaranteed. Now is where you have power.",
      "No need to have it all certain; let's just see the next move. {c1} carries {e1}, which is the heart of the decision. {c2} adds {e2}, and we'll let the cards point to what feels honest in your gut.",
      "Let's treat this kindly, because choosing is brave. {c1} points to {e1}, and {c2} leans into {e2} — together they turn the fork in the road into a real conversation. You're more ready than you think.",
      "I hear the weight of the choice, and I won't add to it. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's actually moving in you, beneath the indecision. Often you already know; you're just asking permission."
    ],
    it: [
      "Non lasciamo che la domanda diventi più grande di te. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme la restringono a qualcosa che puoi tenere in mano. Un passo piccolo e chiaro vale più di uno grande e incerto.",
      "Resto pratico, perché il dubbio si restringe quando hai un'opzione vera. {c1} indica {e1}, e questo mi dice che la scelta conta per te. {c2} va verso {e2}, quindi le carte non decidono per te; schiariscono la vista.",
      "Andiamo con dolcezza nell'incertezza, perché non sapere è duro. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo ciò che è vero ora, non ciò che è garantito. Ora è dove hai potere.",
      "Non devi avere tutto certo; vediamo la prossima mossa. {c1} porta {e1}, ed è il cuore della decisione. {c2} aggiunge {e2}, e lasciamo che le carte indichino ciò che sentono onesto nella pancia.",
      "Trattiamola con gentilezza, perché scegliere è coraggio. {c1} indica {e1}, e {c2} va verso {e2} — insieme trasformano il bivio in una conversazione vera. Sei più pronto di quanto pensi.",
      "Sento il peso della scelta, e non lo aggiungo. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si muove davvero in te, sotto l'indecisione. Spesso sai già; chiedi solo il permesso."
    ]
  },
  {
    id: "self",
    triggers: ["me", "him", "her", "them", "myself", "yourself", "identity", "self", "me stesso", "me stessa", "lui", "lei", "identità", "chi sono", "sé"],
    en: [
      "Let's bring this back to you, gently, because you're the one living it. {c1} carries {e1}, and {c2} adds {e2} — together they point to where you are in all of it. Your part matters, and so does your rest.",
      "I'll keep this warm: you're allowed to be in your own story. {c1} points to {e1}, which tells me there's something about how you see yourself. {c2} leans into {e2}, so the cards reflect you kindly, not critically.",
      "Let's be grounded here, because self is the ground everything stands on. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at your footing, not your flaws. Steady is enough.",
      "No need to explain yourself; let's just look honestly. {c1} carries {e1}, which is the heart of where you are. {c2} adds {e2}, and we'll let the cards point to a kind way to be with yourself.",
      "Let's treat this with care, because you matter in your own life. {c1} points to {e1}, and {c2} leans into {e2} — together they keep the focus on what you can do, not what you should have done.",
      "I hear that this is about you, and that's not selfish — it's where everything starts. {c1} shows {e1}, and {c2} brings {e2} — they speak to where you are right now, which is exactly where you can begin."
    ],
    it: [
      "Riportiamola a te, con dolcezza, perché sei tu a viverla. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme indicano dove sei in tutto questo. La tua parte conta, e anche il tuo riposo.",
      "Resto caldo: hai il diritto di stare nella tua storia. {c1} indica {e1}, e questo mi dice che c'è qualcosa su come ti vedi. {c2} va verso {e2}, quindi le carte ti riflettono con gentilezza, non con critica.",
      "Andiamo con i piedi per terra, perché il sé è il terreno su cui tutto poggia. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo il tuo appoggio, non i tuoi difetti. Fermo basta.",
      "Non devi spiegarti; guardiamo con onestà. {c1} porta {e1}, ed è il cuore di dove sei. {c2} aggiunge {e2}, e lasciamo che le carte indichino un modo gentile di stare con te.",
      "Trattiamola con cura, perché conti nella tua vita. {c1} indica {e1}, e {c2} va verso {e2} — insieme tengono il fuoco su ciò che puoi fare, non su ciò che avresti dovuto.",
      "Sento che è su di te, e non è egoismo — è da dove parte tutto. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove sei ora, che è esattamente dove puoi cominciare."
    ]
  }
];

// Fallback when no topic group matches — gentle, practical, card-aware.
const FALLBACK = {
  en: [
    "Let's keep this simple and kind, and see what's actually in front of you. {c1} carries {e1}, and {c2} adds {e2} — together they give us a place to start. We'll take it one honest step at a time.",
    "I won't dress this up; let's just look at it warmly. {c1} points to {e1}, which tells me there's something real here worth your attention. {c2} leans into {e2}, so the cards shed light; you still hold the choices.",
    "Let's be steady with this, because not every question needs a big answer. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at what's true now. That's enough to go on.",
    "No need to rush; let's let the cards speak plainly. {c1} carries {e1}, which is the heart of the matter. {c2} adds {e2}, and we'll find the one thing you can actually do today.",
    "Let's treat this the way I like to, grounded and warm. {c1} points to {e1}, and {c2} leans into {e2} — together they point to a small, real next step. One honest move beats a week of worry.",
    "I hear you, and I won't make this more complicated than it needs to be. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's actually here, not what fear imagines. Let's look together."
  ],
  it: [
    "Teniamola semplice e gentile, e guardiamo cos'hai davvero davanti. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme danno un punto da cui partire. Un passo onesto alla volta.",
    "Non vestiamola; guardiamola con calore. {c1} indica {e1}, e questo mi dice che c'è qualcosa di vero che merita la tua attenzione. {c2} va verso {e2}, quindi le carte fanno luce; le scelte le tieni tu.",
    "Andiamo con calma, perché non ogni domanda vuole una risposta grande. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo ciò che è vero ora. Basta per andare avanti.",
    "Non corriamo; lasciamo che le carte parlino chiaro. {c1} porta {e1}, ed è il cuore della questione. {c2} aggiunge {e2}, e troviamo la cosa che puoi fare davvero oggi.",
    "Trattiamola come mi piace, con i piedi per terra e calore. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano un piccolo passo vero. Una mossa onesta vale una settimana di preoccupazione.",
    "Ti sento, e non la faccio più complicata del necessario. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che è davvero qui, non di ciò che immagina la paura. Guardiamo insieme."
  ]
};

// --- warmth wrapper --------------------------------------------------------
// Marcello's voice stays grounded and practical, but we open with a warm
// greeting and close with a grounding, encouraging line. This softens the
// tone and expands each overview without rewriting the practical core.

const WARM_OPENERS = {
  en: [
    "Hey — thanks for bringing this to the cards. ",
    "Take a breath here with me for a second. ",
    "I'm glad you asked this; it matters. ",
    "Let's settle in and look at this together. ",
    "Good question, and a brave one to ask out loud. ",
    "Alright, let's give this the care it deserves. ",
  ],
  it: [
    "Ehi — grazie per aver portato questo alle carte. ",
    "Fai un respiro qui con me un momento. ",
    "Sono contento che l'hai chiesto; conta. ",
    "Sediamoci e guardiamolo insieme. ",
    "Bella domanda, e coraggiosa a dirla ad alta voce. ",
    "Diamo a questo la cura che merita. ",
  ],
};

const WARM_CLOSERS = {
  en: [
    " Whatever comes of this, you don't have to carry it alone — that's what these cards are for, and what I'm here for too.",
    " Be gentle with yourself through this; you're doing better than the worry lets you feel, and I mean that.",
    " You've got more steadiness in you than this moment shows, and the cards will keep pointing the way if you let them.",
    " Trust yourself here — you know more than you think you do, and the cards are just confirming what's already in you.",
    " Whatever the next step is, take it at your own pace. The cards don't rush you, and neither do I.",
    " You're in good hands with this — yours and the deck's together. That's always been enough.",
  ],
  it: [
    " Qualunque ne venga, non devi portarlo da solo — è per questo che ci sono le carte, ed è per questo che ci sono io.",
    " Sii gentile con te attraverso questo; stai andando meglio di quanto ti fa sentire la preoccupazione, e lo penso davvero.",
    " Hai più fermezza in te di quanto mostri questo momento, e le carte continueranno a indicare la via se le lasci fare.",
    " Fidati di te qui — sai più di quanto pensi, e le carte confermano solo ciò che già hai dentro.",
    " Qualunque sia il prossimo passo, fallo al tuo ritmo. Le carte non ti affrettano, e nemmeno io.",
    " Sei in buone mani con questo — le tue e quelle del mazzo insieme. È sempre bastato.",
  ],
};

// --- selection -------------------------------------------------------------

export function selectMarcelloOverview(question, cards, lang) {
  const l = lang === "it" ? "it" : "en";
  const q = normalize(question);

  let best = null;
  let bestScore = 0;
  for (const group of GROUPS) {
    let score = 0;
    for (const trig of group.triggers) {
      if (matchesWholeWord(q, trig)) score++;
    }
    if (score > bestScore) {
      bestScore = score;
      best = group;
    }
  }

  const ctx = buildCtx(cards, l);
  const seed = hashStr((question || "") + "|" + cards.map((c) => c.name).join(","));

  let body;
  if (!best || bestScore === 0) {
    const pool = FALLBACK[l];
    body = fillTemplate(pool[seed % pool.length], ctx);
  } else {
    const pool = best[l] || best.en;
    body = fillTemplate(pool[seed % pool.length], ctx);
  }

  // Wrap with a warm opener and a grounding closer — same seed keeps them
  // stable across re-reads of the same question and cards.
  const opener = WARM_OPENERS[l][seed % WARM_OPENERS[l].length];
  const closer = WARM_CLOSERS[l][seed % WARM_CLOSERS[l].length];
  return opener + body + closer;
}