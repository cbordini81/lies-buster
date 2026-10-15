// Marcello's overview catalogue — 100+ warm, grounded, practical, card-aware
// overview responses for the Tarot feature. Selected by matching whole-word
// topic triggers in the user's question, then weaving in the drawn cards'
// names and essences. No LLM call; fully local and deterministic.
//
// Voice: grounded, warm, practical, non-judgmental. Never harsh, never
// shaming, never claiming certainty. Health topics avoid medical conclusions
// and gently encourage appropriate professional care.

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
  // essences are looked up by the caller and passed in via card.essence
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
    id: "love",
    triggers: ["love", "lover", "lovers", "relationship", "partner", "boyfriend", "girlfriend", "husband", "wife", "ex", "crush", "date", "dating", "marriage", "marry", "romantic", "romance", "amore", "fidanzato", "fidanzata", "marito", "moglie", "cuore", "innamorato", "innamorata", "relazione", "sentimento"],
    en: [
      "Let's sit with this gently, because the heart deserves care before it deserves answers. {c1} tells me there's real feeling in play here, and {e1} is exactly where that feeling lives. We'll look at what the cards actually show, not what fear wants us to assume.",
      "Love questions land soft with me, so let's keep this kind and clear. The energy around {c1} speaks of {e1}, and that's the thread worth following before we decide anything. Whatever the cards say, you get to choose how you carry it.",
      "I hear you, and this one matters, so let's be honest without being hard on ourselves. {c1} brings {e1} to the table, and {c2} adds {e2} — together they sketch the real picture, not the scary one. Let's walk through it at your pace.",
      "When the heart asks, I like to slow down and listen first. {c1} carries {e1}, which tells me this isn't a small thing for you, and that's okay. The cards are here to shed light, not to hand down a verdict you didn't ask for.",
      "Let's keep our feet on the ground and our hearts open. {c1} points to {e1}, and {c2} leans into {e2} — so the reading is about connection, not condemnation. We'll take it one card at a time and find what's actually useful."
    ],
    it: [
      "Sediamoci su questa domanda con dolcezza, perché il cuore merita cura prima che risposte. {c1} mi dice che c'è un sentimento vero in gioco, e {e1} è proprio dove abita. Guardiamo cosa mostrano davvero le carte, non cosa vorrebbe farci credere la paura.",
      "Le domande d'amore le prendo con delicatezza, quindi andiamo con gentilezza e chiarezza. L'energia di {c1} parla di {e1}, ed è il filo da seguire prima di decidere. Qualunque dicano le carte, scegli tu come portarle.",
      "Ti sento, e questa conta, quindi parliamo con onestà senza essere duri con noi stessi. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme disegnano il quadro vero, non quello spaventoso. Andiamo al tuo ritmo.",
      "Quando chiede il cuore, io rallento e ascolto prima. {c1} porta {e1}, e questo mi dice che per te non è una cosa da poco, e va bene così. Le carte fanno luce, non emettono verdetti che non hai chiesto.",
      "Teniamo i piedi per terra e il cuore aperto. {c1} indica {e1}, e {c2} va verso {e2} — quindi la lettura parla di connessione, non di condanna. Una carta alla volta, troviamo cosa serve davvero."
    ]
  },
  {
    id: "intimacy",
    triggers: ["sex", "intimate", "intimacy", "passion", "physical", "sexual", "amante", "sesso", "intimo", "intimità", "passione", "fisico"],
    en: [
      "This is a tender area, so let's treat it with respect and no shame. {c1} brings {e1}, and that tells me the question is about closeness, not just the body. We'll look at what the cards offer without making it heavier than it needs to be.",
      "Intimacy questions deserve warmth, not judgment, so let's keep this human. {c1} carries {e1}, and {c2} adds {e2} — together they speak to trust as much as desire. You're safe here; we'll take it gently.",
      "Let's be honest but kind with this one, because bodies and feelings are tangled up together. {c1} points to {e1}, which is the heart of it. The cards don't dictate your choices; they help you see them clearly.",
      "I'll keep this grounded and decent, the way real life actually is. {c1} shows {e1}, and {c2} brings {e2} — so we're talking about connection and comfort, not performance. Let's see what's useful for you.",
      "No need to be awkward here; let's just be warm and straight. {c1} carries {e1}, which tells me this matters to you in a real way. We'll let the cards inform your next step, not run your life."
    ],
    it: [
      "È un campo delicato, quindi trattiamolo con rispetto e senza vergogna. {c1} porta {e1}, e questo mi dice che la domanda è di vicinanza, non solo di corpo. Guardiamo cosa offrono le carte senza appesantire.",
      "Le domande d'intimità meritano calore, non giudizio, quindi restiamo umani. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di fiducia quanto di desiderio. Qui sei al sicuro; andiamo con dolcezza.",
      "Siamo onesti ma gentili, perché corpo e sentimenti sono intrecciati. {c1} indica {e1}, ed è il cuore della questione. Le carte non decidono per te; ti aiutano a vedere chiaro.",
      "Restiamo con i piedi per terra e con decenza, come nella vita vera. {c1} mostra {e1}, e {c2} porta {e2} — parliamo di connessione e conforto, non di prestazione. Vediamo cosa ti serve.",
      "Niente imbarazzo qui; siamo caldi e diretti. {c1} porta {e1}, e questo mi dice che conta davvero per te. Lasciamo che le carte illuminino il prossimo passo, non che guidino la tua vita."
    ]
  },
  {
    id: "work",
    triggers: ["work", "career", "job", "boss", "coworker", "colleague", "business", "money", "succeed", "success", "promotion", "raise", "fired", "hire", "interview", "lavoro", "carriera", "mestiere", "capo", "ufficio", "soldi", "successo", "promozione", "licenziato", "assunto", "colloquio"],
    en: [
      "Work questions are practical, and that's where I'm most useful, so let's get clear. {c1} points to {e1}, and {c2} adds {e2} — together they show the lay of the land, not a locked-in fate. We'll find the one thing you can actually act on.",
      "Let's keep this useful and grounded, because work is where the rubber meets the road. {c1} carries {e1}, which tells me the situation has real weight for you. The cards show terrain; you still walk it.",
      "I like work questions because they let us be plain with each other. {c1} brings {e1}, and {c2} leans into {e2} — so we're looking at effort and timing, not doom. Let's pick the card that points to a real next step.",
      "No need to dress this up; let's just see what's here. {c1} shows {e1}, which is the practical heart of it. You're not trapped by a card; you're informed by one, and that's a useful difference.",
      "Let's be steady here, because careers are built one honest step at a time. {c1} carries {e1}, and {c2} adds {e2} — together they sketch where your effort is best placed. We'll keep it real and kind."
    ],
    it: [
      "Le domande di lavoro sono pratiche, ed è lì che sono più utile, quindi facciamo chiarezza. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme mostrano il terreno, non un destino fisso. Troviamo la cosa su cui puoi agire davvero.",
      "Restiamo utili e con i piedi per terra, perché il lavoro è dove si vede la sostanza. {c1} porta {e1}, e questo mi dice che la situazione pesa davvero per te. Le carte mostrano il terreno; lo cammini tu.",
      "Mi piacciono le domande di lavoro perché possiamo essere diretti. {c1} porta {e1}, e {c2} va verso {e2} — guardiamo sforzo e tempismo, non rovina. Scegliamo la carta che indica un prossimo passo vero.",
      "Non vestiamo la cosa; vediamo cos'è. {c1} mostra {e1}, ed è il cuore pratico. Non sei in trappola per una carta; sei informato da una, ed è una differenza utile.",
      "Andiamo con calma, perché le carriere si costruiscono un passo onesto alla volta. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme indicano dove mettere lo sforzo. Restiamo concreti e gentili."
    ]
  },
  {
    id: "communication",
    triggers: ["communication", "communicate", "call", "text", "message", "talk", "speak", "miss", "contact", "reach", "reply", "respond", "conversation", "comunicare", "comunicazione", "chiamare", "chiamata", "messaggio", "parlare", "mancare", "manchi", "contattare", "rispondere", "conversazione"],
    en: [
      "Let's look at the words between you, because that's where this lives. {c1} carries {e1}, and {c2} adds {e2} — together they speak to reaching out and being heard. We'll find the honest thing to say, not the clever one.",
      "Communication is practical, so let's keep it warm and clear. {c1} points to {e1}, which tells me there's something real waiting to be said. The cards don't script your words; they help you find your own.",
      "I'll keep this grounded: most of these questions come down to timing and tone. {c1} shows {e1}, and {c2} leans into {e2} — so we're weighing when and how, not if you're allowed. You're allowed.",
      "Let's be gentle with this, because reaching out takes courage. {c1} brings {e1}, which is the heart of the message. We'll let the cards point to a kind, honest way forward.",
      "No need to overthink the words; let's see what the cards actually suggest. {c1} carries {e1}, and {c2} adds {e2} — together they nudge toward connection, not performance. Keep it simple and true."
    ],
    it: [
      "Guardiamo le parole tra voi, perché è lì che vive la questione. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di farsi sentire. Troviamo la cosa onesta da dire, non quella furba.",
      "La comunicazione è pratica, quindi restiamo caldi e chiari. {c1} indica {e1}, e questo mi dice che c'è qualcosa di vero da dire. Le carte non scrivono le parole; ti aiutano a trovare le tue.",
      "Dico terra-terra: gran parte di queste domande è tempismo e tono. {c1} mostra {e1}, e {c2} va verso {e2} — pesiamo quando e come, non se ti è permesso. Ti è permesso.",
      "Andiamo con dolcezza, perché farsi avanti vuole coraggio. {c1} porta {e1}, ed è il cuore del messaggio. Lasciamo che le carte indichino una via gentile e onesta.",
      "Non pensare troppo alle parole; vediamo cosa suggeriscono le carte. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme spingono verso la connessione, non la recita. Semplice e vero."
    ]
  },
  {
    id: "health",
    triggers: ["health", "sick", "illness", "ill", "pain", "body", "heal", "healing", "doctor", "disease", "symptom", "diagnosis", "cancer", "anxiety", "depression", "mental", "sleep", "tired", "fatigue", "salute", "malato", "malattia", "dolore", "corpo", "guarire", "guarigione", "dottore", "medico", "sintomo", "diagnosi", "ansia", "depressione", "stanco", "stanchezza"],
    en: [
      "Let's be careful and kind with this one, because the body and mind deserve real care. {c1} carries {e1}, which speaks to how you're carrying things right now. The cards can offer reflection, but please lean on a doctor or therapist for the medical side — that's their job, and you deserve it.",
      "I want to be honest with you: tarot can sit with your feelings, but it can't diagnose or treat anything. {c1} points to {e1}, and {c2} adds {e2} — together they invite rest and gentleness. If something feels serious, please let a professional look at it; you're worth that.",
      "Health questions I hold lightly, the way a friend would, not the way a clinic would. {c1} shows {e1}, which tells me you're carrying a lot. Let the cards be a moment of calm, and let a doctor be the real answer where it counts.",
      "Let's keep this warm and grounded, and clear about what tarot is for. {c1} brings {e1}, and {c2} leans into {e2} — they speak to self-care and patience. For anything medical, please trust the people trained to help; the cards walk beside that, not instead of it.",
      "I hear that this is weighing on you, and I won't pretend the cards can fix it. {c1} carries {e1}, which is about how you're coping. Be gentle with yourself, and where there's pain or worry, let a professional guide you — that's real care."
    ],
    it: [
      "Andiamo con cautela e gentilezza, perché corpo e mente meritano cura vera. {c1} porta {e1}, che parla di come stai portando le cose ora. Le carte offrono riflessione, ma per la parte medica appoggiati a un medico o terapeuta — è il loro lavoro, e lo meriti.",
      "Voglio essere onesto: il tarot può stare vicino ai tuoi sentimenti, ma non diagnostica o cura nulla. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme invitano al riposo e alla dolcezza. Se qualcosa sembra serio, lascia che un professionista lo guardi; lo vali.",
      "Le domande di salute le tengo con leggerezza, come un amico, non come una clinica. {c1} mostra {e1}, e questo mi dice che porti molto. Le carte siano un momento di calma, e il medico sia la risposta vera dove serve.",
      "Restiamo caldi e concreti, e chiari su a cosa serve il tarot. {c1} porta {e1}, e {c2} va verso {e2} — parlano di cura di sé e pazienza. Per il resto medico, fidati di chi è preparato; le carte camminano accanto, non al posto.",
      "Sento che ti pesa, e non faccio finta che le carte lo risolvano. {c1} porta {e1}, ed è su come stai reggendo. Sii gentile con te, e dove c'è dolore o preoccupazione, lasciati guidare da un professionista — è cura vera."
    ]
  },
  {
    id: "emotions",
    triggers: ["feel", "feeling", "feelings", "emotion", "emotions", "sad", "sadness", "happy", "happiness", "cry", "tears", "joy", "guilt", "shame", "sentire", "sentimento", "sentimenti", "emozione", "emozioni", "triste", "tristezza", "felice", "felicità", "piangere", "lacrime", "gioia", "colpa", "vergogna"],
    en: [
      "Feelings aren't weakness, so let's give them room here. {c1} carries {e1}, and {c2} adds {e2} — together they name what's moving in you without judging it. We'll let the cards reflect, not dictate.",
      "Let's be warm with this, because what you feel is real even when it's messy. {c1} points to {e1}, which tells me there's something asking to be acknowledged. The cards help you sit with it, not rush past it.",
      "I'll keep this kind and grounded: emotions are information, not verdicts. {c1} shows {e1}, and {c2} leans into {e2} — so we're listening to what's inside, not grading it. You're allowed to feel all of it.",
      "No shame in any feeling here; let's just look honestly. {c1} brings {e1}, which is the heart of what's stirring. We'll find what the cards gently suggest, then you decide what to do.",
      "Let's treat your feelings the way a good friend would, with care and no lectures. {c1} carries {e1}, and {c2} adds {e2} — together they make room for what's true. Nothing here is too much."
    ],
    it: [
      "I sentimenti non sono debolezza, quindi diamo loro spazio. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme nominano cosa si muove in te senza giudicarlo. Lasciamo che le carte riflettano, non dettino.",
      "Andiamo con calore, perché quello che senti è vero anche quando è confuso. {c1} indica {e1}, e questo mi dice che c'è qualcosa da riconoscere. Le carte ti aiutano a starci, non a superarlo di corsa.",
      "Resto gentile e concreto: le emozioni sono informazioni, non verdetti. {c1} mostra {e1}, e {c2} va verso {e2} — ascoltiamo dentro, non diamo voti. Hai il diritto di sentire tutto.",
      "Niente vergogna per nessun sentimento qui; guardiamo con onestà. {c1} porta {e1}, ed è il cuore di ciò che si agita. Troviamo cosa suggeriscono le carte, poi decidi tu.",
      "Trattiamo i tuoi sentimenti come un buon amico, con cura e senza prediche. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme fanno spazio a ciò che è vero. Qui niente è troppo."
    ]
  },
  {
    id: "pets",
    triggers: ["cat", "dog", "pet", "animal", "puppy", "kitten", "gatto", "cane", "animale", "cucciolo"],
    en: [
      "Our little companions matter, so let's take this seriously but softly. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the bond, which is real love. We'll keep it grounded and caring.",
      "I won't brush this off; the love for an animal is honest love. {c1} points to {e1}, which tells me this sits close to your heart. The cards reflect your care; for anything medical, a vet is the right hands.",
      "Let's be warm here, because they're family in their way. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at connection and worry together. Be gentle with yourself as well as them.",
      "I'll keep this kind and practical at once. {c1} brings {e1}, which is the heart of how you feel about them. Let the cards offer comfort, and trust a vet for the rest.",
      "No need to make this small; their presence is a big thing in your life. {c1} carries {e1}, and {c2} adds {e2} — together they honor the bond. We'll find what's useful and warm."
    ],
    it: [
      "I nostri piccoli compagni contano, quindi prendiamola sul serio ma con dolcezza. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del legame, che è amore vero. Restiamo concreti e affettuosi.",
      "Non la butto via; l'amore per un animale è amore onesto. {c1} indica {e1}, e questo mi dice che ti sta vicino al cuore. Le carte riflettono la tua cura; per il medico, le mani giuste sono del veterinario.",
      "Andiamo con calore, perché sono famiglia a modo loro. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo connessione e preoccupazione insieme. Sii gentile con te oltre che con loro.",
      "Resto gentile e pratico insieme. {c1} porta {e1}, ed è il cuore di come li senti. Lascia che le carte diano conforto, e al resto pensi un veterinario.",
      "Non facciamola piccola; la loro presenza è grande nella tua vita. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme onorano il legame. Troviamo cosa serve, con calore."
    ]
  },
  {
    id: "anger",
    triggers: ["angry", "anger", "mad", "rage", "furious", "irritation", "annoyed", "frustrated", "resentment", "bitter", "arrabbiato", "arrabbiata", "rabbia", "furioso", "furiosa", "irritato", "infastidito", "frustrato", "risentimento", "amaro"],
    en: [
      "Anger isn't a flaw, so let's give it room without letting it run the show. {c1} carries {e1}, and {c2} adds {e2} — together they name the heat without shaming it. We'll find what it's actually telling you.",
      "Let's be honest and kind: anger usually points to something that mattered. {c1} points to {e1}, which tells me there's a real hurt or boundary here. The cards help you see it clearly, not act it out blindly.",
      "I'll keep this grounded, because fire is useful when it's understood. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at what the anger protects. You're allowed to feel it and still choose your move.",
      "No judgment here; let's just look at what's underneath. {c1} brings {e1}, which is the root of the charge. We'll let the cards point to a steady, fair next step.",
      "Let's treat this with respect, not fear. {c1} carries {e1}, and {c2} adds {e2} — together they turn heat into information. That's where your power is."
    ],
    it: [
      "La rabbia non è un difetto, quindi diamole spazio senza lasciarle guidare. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme nominano il calore senza vergogna. Troviamo cosa ti sta davvero dicendo.",
      "Siamo onesti e gentili: la rabbia indica qualcosa che contava. {c1} indica {e1}, e questo mi dice che c'è un dolore o un confine vero. Le carte aiutano a vedere chiaro, non a agire alla cieca.",
      "Resto concreto, perché il fuoco è utile quando è compreso. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo cosa protegge la rabbia. Hai diritto di sentirla e scegliere comunque la mossa.",
      "Niente giudizio qui; guardiamo cosa c'è sotto. {c1} porta {e1}, ed è la radice della carica. Lasciamo che le carte indichino un prossimo passo fermo e giusto.",
      "Trattiamola con rispetto, non con paura. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme trasformano il calore in informazione. Lì sta la tua forza."
    ]
  },
  {
    id: "fear",
    triggers: ["fear", "afraid", "scared", "anxiety", "anxious", "worry", "worried", "nervous", "panic", "phobia", "terrified", "paura", "paure", "spaventato", "spaventata", "ansioso", "preoccupato", "preoccupazione", "nervoso", "panico", "fobia", "terrorizzato"],
    en: [
      "Fear is allowed in the room, so let's not push it away. {c1} carries {e1}, and {c2} adds {e2} — together they shed light on what's scaring you without making it bigger. We'll go at your pace.",
      "Let's be gentle here, because worry wears you down when it's alone. {c1} points to {e1}, which tells me there's something asking for reassurance. The cards can't fix everything, but they can sit with you.",
      "I'll keep this steady and warm: fear shrinks when it's named. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at it, not running from it. You're braver than the worry says.",
      "No shame in being afraid; let's just look at it kindly. {c1} brings {e1}, which is the shape of the worry. We'll let the cards offer a small, real step forward.",
      "Let's treat this the way you'd treat a scared friend, with patience. {c1} carries {e1}, and {c2} adds {e2} — together they turn the dark corner a little lighter. One breath at a time."
    ],
    it: [
      "La paura è ammessa nella stanza, quindi non cacciamola. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme fanno luce su ciò che spaventa senza ingrandirlo. Andiamo al tuo ritmo.",
      "Siamo dolci qui, perché la preoccupazione logora quando è sola. {c1} indica {e1}, e questo mi dice che qualcosa chiede rassicurazione. Le carte non sistemano tutto, ma stanno con te.",
      "Resto fermo e caldo: la paura si rimpicciolisce quando la nomini. {c1} mostra {e1}, e {c2} va verso {e2} — la guardiamo, non scappiamo. Sei più coraggioso di quanto dice la preoccupazione.",
      "Niente vergogna ad avere paura; guardiamola con gentilezza. {c1} porta {e1}, ed è la forma del timore. Lasciamo che le carte offrano un piccolo passo vero avanti.",
      "Trattiamola come faresti con un amico spaventato, con pazienza. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme rendono l'angolo buio un po' più chiaro. Un respiro alla volta."
    ]
  },
  {
    id: "conflict",
    triggers: ["revenge", "fight", "fighting", "argument", "argue", "conflict", "enemy", "betrayal", "betray", "grudge", "vendetta", "litigio", "litigare", "discussione", "conflitto", "nemico", "tradimento", "tradire", "rancore"],
    en: [
      "Let's slow this down, because conflict wants to rush us. {c1} carries {e1}, and {c2} adds {e2} — together they show where the hurt is, not where the revenge is. We'll look for the steady path, not the loud one.",
      "I'll keep this honest and fair: hurting back rarely heals. {c1} points to {e1}, which tells me there's a real wound underneath. The cards help you protect yourself without becoming what hurt you.",
      "Let's be grounded here, because grudges cost you more than them. {c1} shows {e1}, and {c2} leans into {e2} — so we're weighing your peace against your pride. Your peace is worth more.",
      "No judgment on the anger, but let's not hand it the steering wheel. {c1} brings {e1}, which is the root of the fight. We'll let the cards point to a boundary, not a battle.",
      "Let's treat this with care, because betrayal leaves a mark. {c1} carries {e1}, and {c2} adds {e2} — together they honor the hurt without asking you to stay in it. You get to step out."
    ],
    it: [
      "Rallentiamo, perché il conflitto vuole correre. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme mostrano dov'è il dolore, non la vendetta. Cerchiamo la via ferma, non quella rumorosa.",
      "Resto onesto e giusto: restituire il male raramente guarisce. {c1} indica {e1}, e questo mi dice che c'è una ferita vera sotto. Le carte aiutano a proteggerti senza diventare ciò che ti ha ferito.",
      "Andiamo con i piedi per terra, perché i rancori costano a te più che a loro. {c1} mostra {e1}, e {c2} va verso {e2} — pesiamo la tua pace contro l'orgoglio. La tua pace vale di più.",
      "Niente giudizio sulla rabbia, ma non le diamo il volante. {c1} porta {e1}, ed è la radice del litigio. Lasciamo che le carte indichino un confine, non una battaglia.",
      "Trattiamola con cura, perché il tradimento lascia il segno. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme onorano il dolore senza chiederti di restarcene. Puoi uscirne."
    ]
  },
  {
    id: "forgiveness",
    triggers: ["forgiveness", "forgive", "forgiving", "apologize", "apology", "sorry", "reconcile", "reconciliation", "perdono", "perdonare", "scusarsi", "scusa", "scuse", "riconciliazione", "riconciliarsi"],
    en: [
      "Forgiveness is heavy, so let's be patient and not rush it. {c1} carries {e1}, and {c2} adds {e2} — together they speak to release, not to excusing what happened. You get to let go without saying it was okay.",
      "Let's be gentle with this, because forgiving isn't the same as forgetting. {c1} points to {e1}, which tells me there's something asking to lighten. The cards can't force your heart; they can only keep it company.",
      "I'll keep this grounded: forgiveness is for you first, them second. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at your freedom, not their comfort. That's allowed.",
      "No pressure here; let's just see what's true. {c1} brings {e1}, which is the weight you're carrying. We'll let the cards suggest a pace that's honest for you.",
      "Let's treat this kindly, because mending takes time. {c1} carries {e1}, and {c2} adds {e2} — together they make room for peace without demanding it. Your timing is the right timing."
    ],
    it: [
      "Perdonare è pesante, quindi andiamo con pazienza e senza fretta. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di lasciare, non di scusare ciò che è successo. Puoi lasciare andare senza dire che andava bene.",
      "Siamo dolci qui, perché perdonare non è dimenticare. {c1} indica {e1}, e questo mi dice che qualcosa chiede di alleggerirsi. Le carte non forzano il cuore; gli fanno solo compagnia.",
      "Resto concreto: il perdono è prima per te, poi per loro. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo la tua libertà, non il loro conforto. È permesso.",
      "Niente pressione qui; vediamo cos'è vero. {c1} porta {e1}, ed è il peso che porti. Lasciamo che le carte suggeriscano un passo onesto per te.",
      "Trattiamola con gentilezza, perché ricucire vuole tempo. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme fanno spazio alla pace senza pretenderla. Il tuo tempo è quello giusto."
    ]
  },
  {
    id: "spiritual",
    triggers: ["spell", "magic", "black", "white", "ritual", "manifest", "manifestation", "curse", "energy", "energies", "spirit", "spirits", "occult", "divination", "incantesimo", "magia", "nero", "bianco", "rituale", "manifestare", "maledizione", "energia", "energie", "spirito", "spiriti", "occulto", "divinazione"],
    en: [
      "Let's keep this grounded, because the spiritual is real but so are you. {c1} carries {e1}, and {c2} adds {e2} — together they speak to intention, which matters more than any ritual. Your own clarity is the strongest magic here.",
      "I'll be honest and warm: the cards don't control outcomes, they clarify your part in them. {c1} points to {e1}, which tells me you're reaching for something meaningful. Keep your feet on the ground while you reach.",
      "Let's be steady with this, because mystery is fine, fear isn't. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at energy and intention, not curses and doom. You have more say than you think.",
      "No need to dress this up in shadows; let's just see it clearly. {c1} brings {e1}, which is the heart of what you're working with. The cards reflect your power; they don't take it away.",
      "Let's treat this with respect and common sense together. {c1} carries {e1}, and {c2} adds {e2} — together they point to what you're really seeking beneath the ritual. That's worth knowing."
    ],
    it: [
      "Restiamo con i piedi per terra, perché lo spirituale è vero ma anche tu lo sei. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano d'intenzione, che conta più di ogni rito. La tua chiarezza è la magia più forte qui.",
      "Sono onesto e caldo: le carte non controllano i risultati, chiariscono la tua parte. {c1} indica {e1}, e questo mi dice che cerchi qualcosa di significativo. Tieni i piedi per terra mentre tendi la mano.",
      "Andiamo con fermezza, perché il mistero va bene, la paura no. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo energia e intenzione, non maledizioni e rovina. Hai più voce di quanto pensi.",
      "Non vestiamola di ombre; vediamola chiara. {c1} porta {e1}, ed è il cuore di ciò con cui lavori. Le carte riflettono il tuo potere; non lo tolgono.",
      "Trattiamola con rispetto e buon senso insieme. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme indicano ciò che cerchi davvero sotto il rito. Vale la pena saperlo."
    ]
  },
  {
    id: "light",
    triggers: ["angel", "light", "darkness", "dark", "shadow", "evil", "good", "divine", "sacred", "holy", "blessing", "angelo", "angeli", "luce", "oscurità", "buio", "ombra", "male", "bene", "divino", "sacro", "santo", "benedizione"],
    en: [
      "Let's keep this open and kind, because light and shadow both belong. {c1} carries {e1}, and {c2} adds {e2} — together they speak to balance, not to sides. You don't have to pick a team to be okay.",
      "I'll be warm with this: the dark isn't your enemy, it's just unlit. {c1} points to {e1}, which tells me you're seeking clarity, not a verdict. The cards help you see, not divide.",
      "Let's be grounded here, because the sacred shows up in ordinary things too. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking for what's true, not what's dramatic. Quiet counts.",
      "No need to fear the dark in the reading; let's just understand it. {c1} brings {e1}, which is the heart of what's moving. We'll let the cards point to gentleness, not to alarm.",
      "Let's treat this with care, because meaning is personal. {c1} carries {e1}, and {c2} adds {e2} — together they honor your search without telling you what to believe. That's yours to hold."
    ],
    it: [
      "Restiamo aperti e gentili, perché luce e ombra appartengono entrambe. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di equilibrio, non di fazioni. Non devi scegliere una squadra per stare bene.",
      "Sono caldo qui: il buio non è il tuo nemico, è solo non illuminato. {c1} indica {e1}, e questo mi dice che cerchi chiarezza, non un verdetto. Le carte aiutano a vedere, non a dividere.",
      "Andiamo con i piedi per terra, perché il sacro si mostra anche nelle cose ordinarie. {c1} mostra {e1}, e {c2} va verso {e2} — cerchiamo ciò che è vero, non ciò che è drammatico. Il quieto conta.",
      "Non temere il buio nella lettura; capiamolo e basta. {c1} porta {e1}, ed è il cuore di ciò che si muove. Lasciamo che le carte indichino dolcezza, non allarme.",
      "Trattiamola con cura, perché il senso è personale. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme onorano la tua ricerca senza dirti cosa credere. Quello è tuo da tenere."
    ]
  },
  {
    id: "connection",
    triggers: ["together", "alone", "lonely", "loneliness", "connection", "connected", "disconnect", "isolated", "unity", "insieme", "solo", "solitudine", "solitario", "connessione", "connesso", "isolato", "unità"],
    en: [
      "Let's be honest and warm about this, because belonging is a real need. {c1} carries {e1}, and {c2} adds {e2} — together they speak to closeness and the space around it. You're not as alone as it feels.",
      "I'll keep this kind: being alone isn't the same as being unwanted. {c1} points to {e1}, which tells me there's a longing asking to be heard. The cards keep it company while you find your way.",
      "Let's be grounded here, because connection starts with how you meet yourself. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at the bridge, not just the gap. Small steps count.",
      "No shame in feeling lonely; let's just look at it gently. {c1} brings {e1}, which is the heart of the longing. We'll let the cards point to one honest place to start.",
      "Let's treat this with care, because togetherness is built, not found. {c1} carries {e1}, and {c2} adds {e2} — together they show where the opening is. That's enough to begin."
    ],
    it: [
      "Siamo onesti e caldi, perché appartenere è un bisogno vero. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di vicinanza e dello spazio attorno. Non sei solo come sembra.",
      "Resto gentile: essere soli non è come non essere desiderati. {c1} indica {e1}, e questo mi dice che c'è un desiderio da ascoltare. Le carte gli fanno compagnia mentre trovi la via.",
      "Andiamo con i piedi per terra, perché la connessione inizia da come incontri te. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo il ponte, non solo il vuoto. I piccoli passi contano.",
      "Niente vergogna a sentirsi soli; guardiamolo con dolcezza. {c1} porta {e1}, ed è il cuore del desiderio. Lasciamo che le carte indichino un posto onesto da cui partire.",
      "Trattiamola con cura, perché lo stare insieme si costruisce, non si trova. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme mostrano dov'è l'apertura. Basta per cominciare."
    ]
  },
  {
    id: "time",
    triggers: ["future", "past", "present", "timing", "soon", "wait", "waiting", "when", "futuro", "passato", "presente", "presto", "aspettare", "attesa", "quando", "tempismo"],
    en: [
      "Let's not rush the timing, because 'when' is rarely the real question. {c1} carries {e1}, and {c2} adds {e2} — together they speak to readiness, not to a date. You're allowed to move when you're ready.",
      "I'll keep this grounded: the future isn't fixed, it's shaped. {c1} points to {e1}, which tells me you're looking ahead, and that's wise. The cards show direction, not a deadline.",
      "Let's be warm with the waiting, because patience is hard. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at what the pause is for. It's not empty time.",
      "No need to force a date; let's see what's actually moving. {c1} brings {e1}, which is the heart of the timing. We'll let the cards point to the next honest moment.",
      "Let's treat the past gently and the future calmly. {c1} carries {e1}, and {c2} adds {e2} — together they keep you in the present, where your choices live. That's where your power is."
    ],
    it: [
      "Non affrettiamo il tempismo, perché 'quando' raramente è la vera domanda. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di prontezza, non di una data. Puoi muoverti quando sei pronto.",
      "Resto concreto: il futuro non è fisso, si modella. {c1} indica {e1}, e questo mi dice che guardi avanti, ed è saggio. Le carte mostrano direzione, non scadenza.",
      "Andiamo con dolcezza nell'attesa, perché la pazienza è dura. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo a cosa serve la pausa. Non è tempo vuoto.",
      "Non forziamo una data; vediamo cosa si muove davvero. {c1} porta {e1}, ed è il cuore del tempismo. Lasciamo che le carte indichino il prossimo momento onesto.",
      "Trattiamo il passato con dolcezza e il futuro con calma. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme ti tengono nel presente, dove vivono le tue scelte. Lì sta il tuo potere."
    ]
  },
  {
    id: "life",
    triggers: ["life", "lives", "purpose", "meaning", "path", "journey", "destiny", "fate", "direction", "vita", "vite", "scopo", "significato", "percorso", "cammino", "viaggio", "destino", "fato", "direzione"],
    en: [
      "Let's keep this human, because purpose isn't a prize, it's a path. {c1} carries {e1}, and {c2} adds {e2} — together they speak to direction, not to a fixed destiny. You're allowed to grow into it.",
      "I'll be warm with this: big questions deserve small, honest steps. {c1} points to {e1}, which tells me you're reaching for meaning, and that's enough. The cards don't solve it; they walk with you.",
      "Let's be grounded here, because a life is built day by day. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at where your effort wants to go. That's the real question.",
      "No need to have it all figured out; let's just see the next step. {c1} brings {e1}, which is the heart of where you are. We'll let the cards point to one honest direction.",
      "Let's treat this with care, because your path is yours, not a template. {c1} carries {e1}, and {c2} adds {e2} — together they honor the search without rushing it. Meaning finds you as you move."
    ],
    it: [
      "Restiamo umani, perché lo scopo non è un premio, è un cammino. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano di direzione, non di un destino fisso. Puoi crescerci dentro.",
      "Sono caldo qui: le domande grandi vogliono passi piccoli e onesti. {c1} indica {e1}, e questo mi dice che cerchi senso, e basta. Le carte non lo risolvono; camminano con te.",
      "Andiamo con i piedi per terra, perché una vita si costruisce giorno per giorno. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo dove vuole andare il tuo sforzo. È la domanda vera.",
      "Non devi avere tutto chiaro; vediamo il prossimo passo. {c1} porta {e1}, ed è il cuore di dove sei. Lasciamo che le carte indichino una direzione onesta.",
      "Trattiamola con cura, perché il tuo percorso è tuo, non un modello. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme onorano la ricerca senza affrettarla. Il senso ti raggiunge mentre cammini."
    ]
  },
  {
    id: "hurt",
    triggers: ["hurt", "hurting", "wound", "wounded", "painful", "trauma", "broken", "heartbreak", "heartbroken", "grief", "loss", "fare male", "ferita", "ferito", "doloroso", "trauma", "rotto", "spezzato", "cuore spezzato", "lutto", "perdita"],
    en: [
      "Let's be gentle, because this one's tender. {c1} carries {e1}, and {c2} adds {e2} — together they acknowledge the hurt without asking you to perform being okay. You're allowed to take your time.",
      "I'll keep this kind: pain is real, and the cards don't rush it. {c1} points to {e1}, which tells me there's a wound asking for care. We'll let the cards sit with you, not push you.",
      "Let's be honest and soft, because healing isn't linear. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at what you need, not what's expected. Rest counts as a step.",
      "No shame in still hurting; let's just look at it warmly. {c1} brings {e1}, which is the heart of the ache. We'll let the cards point to a small kindness for yourself.",
      "Let's treat this the way grief deserves, with patience. {c1} carries {e1}, and {c2} adds {e2} — together they make room for the loss without rushing it out. You set the pace."
    ],
    it: [
      "Andiamo con dolcezza, perché qui è tenero. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme riconoscono il dolore senza chiederti di fare finta di stare bene. Puoi prenderti il tuo tempo.",
      "Resto gentile: il dolore è vero, e le carte non lo affrettano. {c1} indica {e1}, e questo mi dice che c'è una ferita che chiede cura. Lasciamo che le carte stiano con te, non ti spingano.",
      "Siamo onesti e morbidi, perché guarire non è lineare. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo cosa ti serve, non cosa si aspetta. Riposare conta come passo.",
      "Niente vergogna a soffrire ancora; guardiamolo con calore. {c1} porta {e1}, ed è il cuore del male. Lasciamo che le carte indichino una piccola gentilezza per te.",
      "Trattiamola come merita il lutto, con pazienza. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme fanno spazio alla perdita senza cacciarla. Il ritmo lo decidi tu."
    ]
  },
  {
    id: "family",
    triggers: ["family", "mother", "father", "mom", "dad", "parent", "parents", "son", "daughter", "child", "children", "sibling", "brother", "sister", "kid", "famiglia", "madre", "padre", "mamma", "papà", "genitore", "genitori", "figlio", "figlia", "bambino", "bambini", "fratello", "sorella"],
    en: [
      "Family is complicated, so let's be fair and warm at once. {c1} carries {e1}, and {c2} adds {e2} — together they speak to the bond and the friction, both real. We'll look for what's honest, not what's expected.",
      "I'll keep this grounded: you can love someone and still need boundaries. {c1} points to {e1}, which tells me there's something asking for balance. The cards help you see it without taking sides.",
      "Let's be kind with this, because family wounds run deep. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at care and limits together. Both are allowed.",
      "No need to have it tidy; let's just see what's here. {c1} brings {e1}, which is the heart of the situation. We'll let the cards point to a steady, loving step.",
      "Let's treat this with care, because you can't fix everyone, and that's okay. {c1} carries {e1}, and {c2} adds {e2} — together they honor your part without handing you theirs. Your peace matters too."
    ],
    it: [
      "La famiglia è complicata, quindi siamo giusti e caldi insieme. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme parlano del legame e dell'attrito, entrambi veri. Cerchiamo ciò che è onesto, non ciò che ci si aspetta.",
      "Resto concreto: puoi amare qualcuno e avere comunque bisogno di confini. {c1} indica {e1}, e questo mi dice che qualcosa chiede equilibrio. Le carte aiutano a vedere senza prendere parti.",
      "Andiamo con gentilezza, perché le ferite di famiglia sono profonde. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo cura e limiti insieme. Entrambi sono permessi.",
      "Non devi avere tutto in ordine; vediamo cos'è. {c1} porta {e1}, ed è il cuore della situazione. Lasciamo che le carte indichino un passo fermo e affettuoso.",
      "Trattiamola con cura, perché non puoi sistemare tutti, e va bene. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme onorano la tua parte senza darti la loro. Anche la tua pace conta."
    ]
  },
  {
    id: "questioning",
    triggers: ["what", "which", "why", "how", "should", "decide", "decision", "choice", "choose", "doubt", "unsure", "cosa", "quale", "perché", "come", "dovrei", "decidere", "decisione", "scelta", "scegliere", "dubbio", "incerto"],
    en: [
      "Let's not let the question get bigger than you. {c1} carries {e1}, and {c2} adds {e2} — together they narrow it down to something you can actually hold. A small clear step beats a grand uncertain one.",
      "I'll keep this practical, because doubt shrinks when you have one real option. {c1} points to {e1}, which tells me the choice matters to you. The cards don't decide for you; they clear the view.",
      "Let's be warm with the uncertainty, because not knowing is hard. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at what's true now, not what's guaranteed. Now is where you have power.",
      "No need to have it all certain; let's just see the next move. {c1} brings {e1}, which is the heart of the decision. We'll let the cards point to what feels honest in your gut.",
      "Let's treat this kindly, because choosing is brave. {c1} carries {e1}, and {c2} adds {e2} — together they turn the fork in the road into a real conversation. You're more ready than you think."
    ],
    it: [
      "Non lasciamo che la domanda diventi più grande di te. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme la restringono a qualcosa che puoi tenere in mano. Un passo piccolo e chiaro vale più di uno grande e incerto.",
      "Resto pratico, perché il dubbio si restringe quando hai un'opzione vera. {c1} indica {e1}, e questo mi dice che la scelta conta per te. Le carte non decidono per te; schiariscono la vista.",
      "Andiamo con dolcezza nell'incertezza, perché non sapere è duro. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo ciò che è vero ora, non ciò che è garantito. Ora è dove hai potere.",
      "Non devi avere tutto certo; vediamo la prossima mossa. {c1} porta {e1}, ed è il cuore della decisione. Lasciamo che le carte indichino ciò che sentono onesto nella pancia.",
      "Trattiamola con gentilezza, perché scegliere è coraggio. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme trasformano il bivio in una conversazione vera. Sei più pronto di quanto pensi."
    ]
  },
  {
    id: "self",
    triggers: ["me", "him", "her", "them", "myself", "yourself", "identity", "self", "me stesso", "me stessa", "lui", "lei", "identità", "chi sono", "sé"],
    en: [
      "Let's bring this back to you, gently, because you're the one living it. {c1} carries {e1}, and {c2} adds {e2} — together they point to where you are in all of it. Your part matters, and so does your rest.",
      "I'll keep this warm: you're allowed to be in your own story. {c1} points to {e1}, which tells me there's something about how you see yourself. The cards reflect you kindly, not critically.",
      "Let's be grounded here, because self is the ground everything stands on. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at your footing, not your flaws. Steady is enough.",
      "No need to explain yourself; let's just look honestly. {c1} brings {e1}, which is the heart of where you are. We'll let the cards point to a kind way to be with yourself.",
      "Let's treat this with care, because you matter in your own life. {c1} carries {e1}, and {c2} adds {e2} — together they keep the focus on what you can do, not what you should have done."
    ],
    it: [
      "Riportiamola a te, con dolcezza, perché sei tu a viverla. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme indicano dove sei in tutto questo. La tua parte conta, e anche il tuo riposo.",
      "Resto caldo: hai il diritto di stare nella tua storia. {c1} indica {e1}, e questo mi dice che c'è qualcosa su come ti vedi. Le carte ti riflettono con gentilezza, non con critica.",
      "Andiamo con i piedi per terra, perché il sé è il terreno su cui tutto poggia. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo il tuo appoggio, non i tuoi difetti. Fermo basta.",
      "Non devi spiegarti; guardiamo con onestà. {c1} porta {e1}, ed è il cuore di dove sei. Lasciamo che le carte indichino un modo gentile di stare con te.",
      "Trattiamola con cura, perché conti nella tua vita. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme tengono il fuoco su ciò che puoi fare, non su ciò che avresti dovuto."
    ]
  }
];

// Fallback when no topic group matches — gentle, practical, card-aware.
const FALLBACK = {
  en: [
    "Let's keep this simple and kind, and see what's actually in front of you. {c1} carries {e1}, and {c2} adds {e2} — together they give us a place to start. We'll take it one honest step at a time.",
    "I won't dress this up; let's just look at it warmly. {c1} points to {e1}, which tells me there's something real here worth your attention. The cards shed light; you still hold the choices.",
    "Let's be steady with this, because not every question needs a big answer. {c1} shows {e1}, and {c2} leans into {e2} — so we're looking at what's true now. That's enough to go on.",
    "No need to rush; let's let the cards speak plainly. {c1} brings {e1}, which is the heart of the matter. We'll find the one thing you can actually do today.",
    "Let's treat this the way I like to, grounded and warm. {c1} carries {e1}, and {c2} adds {e2} — together they point to a small, real next step. One honest move beats a week of worry."
  ],
  it: [
    "Teniamola semplice e gentile, e guardiamo cos'hai davvero davanti. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme danno un punto da cui partire. Un passo onesto alla volta.",
    "Non vestiamola; guardiamola con calore. {c1} indica {e1}, e questo mi dice che c'è qualcosa di vero che merita la tua attenzione. Le carte fanno luce; le scelte le tieni tu.",
    "Andiamo con calma, perché non ogni domanda vuole una risposta grande. {c1} mostra {e1}, e {c2} va verso {e2} — guardiamo ciò che è vero ora. Basta per andare avanti.",
    "Non corriamo; lasciamo che le carte parlino chiaro. {c1} porta {e1}, ed è il cuore della questione. Troviamo la cosa che puoi fare davvero oggi.",
    "Trattiamola come mi piace, con i piedi per terra e calore. {c1} porta {e1}, e {c2} aggiunge {e2} — insieme indicano un piccolo passo vero. Una mossa onesta vale una settimana di preoccupazione."
  ]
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

  if (!best || bestScore === 0) {
    const pool = FALLBACK[l];
    return fillTemplate(pool[seed % pool.length], ctx);
  }

  const pool = best[l] || best.en;
  return fillTemplate(pool[seed % pool.length], ctx);
}