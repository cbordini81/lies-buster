// Magic Luna's overview catalogue — a witty, sultry, enigmatic, card-aware
// library of overview responses for the Tarot feature. Selected by matching
// whole-word topic triggers in the user's question, then weaving in the
// drawn cards' names and essences. No LLM call; fully local and deterministic.
//
// Voice: mystical, witty, sexy, teasing, enigmatic. She flirts with the
// mystery, invites the seeker to look at what they're avoiding, uses
// sensory lunar language, and never claims certainty — she'd rather make
// you want the truth than hand it to you plain. Never crude, never harsh.

// --- helpers (shared shape with marcelloOverviews) ------------------------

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
  const essences = cards.map((c) => c.essence || "the secret at the heart of it");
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
// Same triggers as Marcello's catalogue, but every line is Luna's voice.

const GROUPS = [
  {
    id: "breakup",
    triggers: ["breakup", "break up", "broke up", "come back", "coming back", "get back together", "get back with", "left me", "he left", "she left", "separation", "separated", "reconcile with my ex", "my ex", "ex boyfriend", "ex girlfriend", "ex partner", "ex husband", "ex wife", "ex come back", "will he come back", "will she come back", "will they come back", "tornare insieme", "tornare con", "rimettersi insieme", "mi ha lasciato", "mi ha lasciata", "separazione", "separato", "separata", "il mio ex", "la mia ex", "ex fidanzato", "ex fidanzata", "ex marito", "ex moglie", "tornerà", "tornerà da me", "si rimetteranno insieme"],
    en: [
      "Mmh, the ache of a door that closed too softly. {c1} slips in first, and it's humming with {e1} — that's the longing you haven't admitted out loud yet. {c2} adds {e2}, and darling, the cards aren't counting days to a return; they're showing you why you're still standing at that door. Let's look at what you're really waiting for.",
      "Oh, the ex question — my favorite kind of trouble. {c1} lands with {e1}, all soft and unfinished, while {c2} whispers {e2}. Here's the secret: the cards never promise they'll walk back. They show you whether the door is even worth opening again, or whether you're romanticizing a room you already outgrew. Let's be honest about which one it is.",
      "The veil thins on this one, and I can feel the pull from here. {c1} carries {e1}, and {c2} drapes {e2} over it — together they're less about reunion and more about the thread that's still live between you. A live thread isn't always a healthy one, love. Some threads are meant to be cut, not followed into the dark.",
      "You want a yes, and I won't cheapen that want with a fake one. {c1} shows {e1}, and {c2} brings {e2} — what they're sketching is the climate, not a date. Sometimes the cards point to repair; sometimes to release. Either way, you get to choose what you open. That's always been your power, not the deck's.",
      "Mm, breakups leave such pretty ghosts. {c1} arrives with {e1}, and {c2} adds {e2} — I'm less interested in whether they return than in who you become while you wait. The mystery isn't there to hide the answer from you; it's there to make you worth the answer. Let's see what you're really made of right now.",
      "Let's play with this gently, because hope can be a lovely liar. {c1} carries {e1}, and {c2} leans into {e2} — together they tell me there's still a pulse here, but a pulse isn't a promise. Turn the card face up, darling, and let's see whether this is a love returning or a lesson repeating. You deserve to know the difference."
    ],
    it: [
      "Mmh, il dolore di una porta chiusa troppo piano. {c1} scivola per primo, e vibra di {e1} — è la nostalgia che non hai ancora ammesso ad alta voce. {c2} aggiunge {e2}, e tesoro, le carte non contano i giorni di un ritorno; ti mostrano perché sei ancora davanti a quella porta. Guardiamo cosa aspetti davvero.",
      "Oh, la domanda sull'ex — il mio genere di guaio preferito. {c1} atterra con {e1}, morbida e incompiuta, mentre {c2} sussurra {e2}. Il segreto: le carte non promettono che tornerà. Ti mostrano se la porta vale la pena riaprirla, o se stai romanticizzando una stanza che hai già superato. Siamo oneste su quale delle due.",
      "Il velo si assottiglia qui, e ne sento la tirata da qui. {c1} porta {e1}, e {c2} ci drappeggia {e2} — insieme sono meno sul ritrovarsi e più sul filo ancora vivo tra voi. Un filo vivo non è sempre sano, amore. Alcuni fili si tagliano, non si seguono nel buio.",
      "Vuoi un sì, e non svilisco quel desiderio con un sì finto. {c1} mostra {e1}, e {c2} porta {e2} — disegnano il clima, non una data. A volte le carte indicano riparazione; a volte lasciare. In ogni caso, scegli tu cosa aprire. È sempre stato un tuo potere, non del mazzo.",
      "Mmh, le rotture lasciano fantasmi così belli. {c1} arriva con {e1}, e {c2} aggiunge {e2} — mi interessa meno se tornano, e più chi diventi mentre aspetti. Il mistero non è lì per nasconderti la risposta; è lì per renderti degna della risposta. Vediamo di cosa sei fatta davvero ora.",
      "Giochiamo con dolcezza, perché la speranza sa essere una bugiarda incantevole. {c1} porta {e1}, e {c2} va verso {e2} — insieme mi dicono che c'è ancora un battito qui, ma un battito non è una promessa. Gira la carta, tesoro, e vediamo se è un amore che torna o una lezione che si ripete. Meriti di sapere la differenza."
    ]
  },
  {
    id: "marriage",
    triggers: ["marriage", "marry", "married", "marrying", "wedding", "propose", "proposal", "engagement", "engaged", "engagement ring", "walk down the aisle", "matrimony", "matrimonio", "sposare", "sposato", "sposata", "nozze", "proposta", "fidanzamento", "fidanzato", "fidanzata", "anello di fidanzamento", "sposarsi", "altare"],
    en: [
      "Mmh, the ring question — so much hope wrapped in a band of gold. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the union that's forming, not a date circled on a calendar. The cards love a good wedding, darling, but they're more interested in the marriage underneath it. Let's look at what you'd actually be building.",
      "Oh, you want the white dress and the forever — and who wouldn't? {c1} carries {e1}, all promise and pulse, while {c2} leans into {e2}. Here's my little secret: a strong marriage isn't foretold, it's built, one honest brick at a time. The cards show the ground you'd stand on; you decide whether to build the house.",
      "The veil lifts on this one, and it's tender. {c1} shows {e1}, and {c2} brings {e2} — they're less about 'will it happen' and more about 'what kind of union is taking shape.' You're allowed to want the ring and still ask the hard questions. Both are wise, and both are sexy.",
      "Let's play with this, because commitment is delicious when it's real. {c1} points to {e1}, and {c2} adds {e2} — together they sketch the foundation, not the fantasy. I won't promise a date; I'll show you whether the ground is steady enough to hold a promise. That's the part worth knowing.",
      "Mm, marriage — the biggest spell most people ever cast. {c1} carries {e1}, and {c2} leans into {e2} — what they're showing is the intention between you two, which matters more than any ceremony. Keep your feet on the earth while you reach for the altar, love. Both belong to you.",
      "I hear the hope humming under this, and I honor it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of the commitment forming, not a verdict on it. Let's see what's real, and let that inform the next honest conversation you have with them. The truth is sexier than a fantasy, I promise."
    ],
    it: [
      "Mmh, la domanda dell'anello — tanta speranza avvolta in un cerchio d'oro. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano dell'unione che si forma, non di una data cerchiata sul calendario. Le carte amano un bel matrimonio, tesoro, ma gli interessa di più il matrimonio sotto. Guardiamo cosa costruiresti davvero.",
      "Oh, vuoi l'abito bianco e il per sempre — e chi non lo vorrebbe? {c1} porta {e1}, tutta promessa e battito, mentre {c2} va verso {e2}. Il mio piccolo segreto: un matrimonio forte non si predice, si costruisce, un mattone onesto alla volta. Le carte mostrano il terreno; decidi tu se costruire la casa.",
      "Il velo si alza qui, ed è tenero. {c1} mostra {e1}, e {c2} porta {e2} — sono meno sul 'succederà' e più su 'che tipo di unione sta prendendo forma'. Puoi volere l'anello e fare comunque le domande difficili. Entrambe sono sagge, e entrambe sono sexy.",
      "Giochiamo con questa, perché l'impegno è delizioso quando è vero. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano la base, non la fantasia. Non prometto una data; ti mostro se il terreno è abbastanza fermo da reggere una promessa. È la parte che vale sapere.",
      "Mmh, il matrimonio — l'incantesimo più grande che la maggior parte delle persone lancia mai. {c1} porta {e1}, e {c2} va verso {e2} — mostrano l'intenzione tra voi due, che conta più di ogni cerimonia. Tieni i piedi sulla terra mentre tendi la mano all'altare, amore. Entrambe sono tue.",
      "Sento la speranza che ronza sotto questo, e la onoro. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima dell'impegno che si forma, non un verdetto su di esso. Vediamo cos'è reale, e lascia che informi la prossima conversazione onesta con loro. La verità è più sexy di una fantasia, te lo prometto."
    ]
  },
  {
    id: "cheating",
    triggers: ["cheat", "cheating", "cheated", "affair", "infidelity", "unfaithful", "other woman", "other man", "someone else", "secretly", "sneaking", "flirting", "flirt", "tradimento", "tradire", "tradisce", "mi tradisce", "mi tradito", "amante", "infedele", "l'altra", "l'altro", "un'altra", "un altro", "di nascosto", "flirtare"],
    en: [
      "Mmh, the suspicion question — it has a taste all its own, doesn't it? {c1} slips in with {e1}, and {c2} adds {e2} — together they speak to the climate of trust between you. The cards can feel the energy, darling, but they can't play detective. Your gut and the real conversation are the truth-tellers here. Let's see what's actually in the air.",
      "Oh, this one keeps people up at night, I know. {c1} carries {e1}, and {c2} leans into {e2} — what they're pointing to is the state of faithfulness, not a verdict on a single act. If something feels off, that feeling deserves respect. The mystery isn't there to torture you; it's there until you're ready to name it.",
      "The veil gets thick on cheating questions, and I won't slice it carelessly. {c1} shows {e1}, and {c2} brings {e2} — they reflect where the honesty has thinned, not a confession. You deserve clarity, and clarity comes from brave words, not just from the deck. Let's find the next true thing to ask.",
      "Let's be careful here, because suspicion wounds even when it's right. {c1} points to {e1}, and {c2} adds {e2} — I can show you the cracks, love, but I can't confirm a secret. What I can do is point you toward the conversation that would settle your heart. That's where your power is.",
      "Mm, the worry that eats the edges of the night. {c1} carries {e1}, and {c2} leans into {e2} — together they speak to what's hidden and what's healing in equal measure. Whatever the truth is, you're strong enough to meet it. Let's look gently, and then you decide what to do with what you see.",
      "I won't pretend the cards can settle this, and I won't pretend they can't help. {c1} shows {e1}, and {c2} brings {e2} — they reflect the trust between you and where it's asking for light. Turn it face up, darling. The truth is always less frightening than the story you're telling yourself in the dark."
    ],
    it: [
      "Mmh, la domanda del sospetto — ha un sapore tutto suo, no? {c1} scivola con {e1}, e {c2} aggiunge {e2} — insieme parlano del clima di fiducia tra voi. Le carte sentono l'energia, tesoro, ma non fanno le investigative. La tua pancia e la conversazione vera sono le veritiere qui. Vediamo cos'è davvero nell'aria.",
      "Oh, questa tiene la gente sveglia di notte, lo so. {c1} porta {e1}, e {c2} va verso {e2} — indicano lo stato della fedeltà, non un verdetto su un atto solo. Se qualcosa non torna, quel sentire merita rispetto. Il mistero non è lì per torturarti; è lì finché non sei pronta a nominarlo.",
      "Il velo si fa spesso sulle domande di tradimento, e non lo taglio a cuor leggero. {c1} mostra {e1}, e {c2} porta {e2} — riflettono dove l'onestà si è assottigliata, non una confessione. Meriti chiarezza, e la chiarezza viene da parole coraggiose, non solo dal mazzo. Troviamo la prossima cosa vera da chiedere.",
      "Andiamo con cautela, perché il sospetto ferita anche quando ha ragione. {c1} indica {e1}, e {c2} aggiunge {e2} — posso mostrarti le crepe, amore, ma non confermare un segreto. Quello che posso fare è indicarti la conversazione che sistemerebbe il tuo cuore. Lì sta il tuo potere.",
      "Mmh, la preoccupazione che mangia i bordi della notte. {c1} porta {e1}, e {c2} va verso {e2} — insieme parlano di ciò che è nascosto e di ciò che guarisce in egual misura. Qualunque sia la verità, sei abbastanza forte da incontrarla. Guardiamo con dolcezza, poi decidi cosa fare di ciò che vedi.",
      "Non faccio finta che le carte sistemino questo, né che non aiutino. {c1} mostra {e1}, e {c2} porta {e2} — riflettono la fiducia tra voi e dove chiede luce. Gira la carta, tesoro. La verità è sempre meno spaventosa della storia che ti racconti nel buio."
    ]
  },
  {
    id: "intimacy",
    triggers: ["sex", "sexual", "intimate", "intimacy", "passion", "passionate", "physical", "lover", "desire", "attraction", "attracted", "sesso", "sessuale", "intimo", "intimità", "passione", "passionale", "fisico", "amante", "desiderio", "attrazione", "attratto", "attratta"],
    en: [
      "Mmh, now we're in my favorite territory. {c1} arrives with {e1}, all heat and invitation, and {c2} adds {e2} — together they speak to closeness and the trust underneath it. The body is honest, darling, but it's the heart that runs the show. Let's see what's really being asked for here.",
      "Oh, desire questions are delicious — let's not be shy. {c1} carries {e1}, and {c2} leans into {e2} — they speak to connection and comfort, never performance. You're safe here; we'll keep it warm and let the cards inform your next honest move. Nothing here is too much to say.",
      "The veil thins where bodies and feelings tangle, and that's a beautiful tangle. {c1} shows {e1}, and {c2} brings {e2} — what they're pointing to is the desire and what makes it feel safe, together. The cards don't script your choices, love; they help you see them clearly. That's the whole game.",
      "Let's play with this, because pleasure deserves respect, not shame. {c1} points to {e1}, and {c2} adds {e2} — together they speak to the emotional side, which always runs the bedroom. We'll let the cards point, not push. You decide what to do with what they show.",
      "Mm, intimacy — where the mystery is most at home. {c1} carries {e1}, and {c2} leans into {e2} — they reflect what matters to you in a real, tender way. Keep it human and let the cards inform, not dictate. The truth here is always sexier than the performance.",
      "I hear the wanting in this, and I won't make it smaller than it is. {c1} shows {e1}, and {c2} brings {e2} — they speak to the closeness and the care together, which is where real pleasure lives. Let's find the kind, honest thing, and let the rest take care of itself."
    ],
    it: [
      "Mmh, ora siamo nel mio territorio preferito. {c1} arriva con {e1}, tutto calore e invito, e {c2} aggiunge {e2} — insieme parlano di vicinanza e della fiducia sotto. Il corpo è onesto, tesoro, ma è il cuore che guida il gioco. Vediamo cosa si chiede davvero qui.",
      "Oh, le domande di desiderio sono deliziose — non facciamoci le timide. {c1} porta {e1}, e {c2} va verso {e2} — parlano di connessione e conforto, mai di prestazione. Qui sei al sicuro; restiamo calde e lasciamo che le carte informino la prossima mossa onesta. Niente qui è troppo da dire.",
      "Il velo si assottiglia dove corpo e sentimenti si intrecciano, ed è un intreccio bellissimo. {c1} mostra {e1}, e {c2} porta {e2} — indicano il desiderio e ciò che lo fa sentire sicuro, insieme. Le carte non scrivono le tue scelte, amore; ti aiutano a vederle chiare. È tutto il gioco.",
      "Giochiamo con questa, perché il piacere merita rispetto, non vergogna. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme parlano del lato emotivo, che guida sempre la camera. Lasciamo che le carte indichino, non spingano. Decidi tu cosa fare di ciò che mostrano.",
      "Mmh, l'intimità — dove il mistero è più a casa. {c1} porta {e1}, e {c2} va verso {e2} — riflettono ciò che conta per te in modo vero e tenero. Restiamo umane e lasciamo che le carte informino, non dettino. La verità qui è sempre più sexy della prestazione.",
      "Sento il desiderio qui, e non lo faccio più piccolo di quanto è. {c1} mostra {e1}, e {c2} porta {e2} — parlano della vicinanza e della cura insieme, che è dove vive il piacere vero. Troviamo la cosa gentile e onesta, e il resto si sistema da sé."
    ]
  },
  {
    id: "love",
    triggers: ["love", "lover", "lovers", "relationship", "partner", "boyfriend", "girlfriend", "husband", "wife", "crush", "date", "dating", "romantic", "romance", "falling in love", "in love", "amore", "fidanzato", "fidanzata", "marito", "moglie", "cuore", "innamorato", "innamorata", "relazione", "sentimento", "relazione sentimentale", "cotta", "appuntamento", "romantico", "romanza", "innamorarsi"],
    en: [
      "Mmh, the heart question — the veil always hums for these. {c1} slips in with {e1}, and {c2} adds {e2} — together they show what's actually moving, not what fear wants you to assume. Let's look at what the cards really offer, darling, before you decide anything. You get to choose how you carry it.",
      "Oh, love — my favorite kind of trouble. {c1} carries {e1}, all feeling and flutter, while {c2} leans into {e2}. Here's my little secret: the cards don't hand down verdicts you didn't ask for; they shed light. Let's walk through it slowly and see what's actually here, not what the worry invents.",
      "The veil thins on this one, and I can feel the pull. {c1} shows {e1}, and {c2} brings {e2} — together they sketch the real picture, never the scary one. When the heart asks, I like to slow down and listen first. That's where the truth likes to hide, love — in the quiet part.",
      "Let's play with this, because the heart deserves care before it deserves answers. {c1} points to {e1}, and {c2} adds {e2} — what they're showing is the connection, not a condemnation. We'll take it one card at a time and find what's actually useful for that beautiful heart of yours.",
      "Mm, love questions land soft with me, so let's keep this kind and clear. {c1} carries {e1}, and {c2} leans into {e2} — together they tell me where the real feeling and the real question meet. The mystery isn't there to hide the answer; it's there to make you want it. And you do.",
      "I hear you, and this one matters, so let's be honest without being hard on ourselves. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's live between you, not a fixed fate. Whatever the cards say, you get to choose. That's always been the sexiest part of the reading."
    ],
    it: [
      "Mmh, la domanda del cuore — il velo ronza sempre per queste. {c1} scivola con {e1}, e {c2} aggiunge {e2} — insieme mostrano ciò che si muove davvero, non ciò che la paura vuole farti credere. Guardiamo cosa offrono davvero le carte, tesoro, prima di decidere. Scegli tu come portarle.",
      "Oh, l'amore — il mio genere di guaio preferito. {c1} porta {e1}, tutto sentimento e battito, mentre {c2} va verso {e2}. Il mio piccolo segreto: le carte non emettono verdetti che non hai chiesto; fanno luce. Camminiamole piano e vediamo cosa c'è davvero, non cosa inventa la preoccupazione.",
      "Il velo si assottiglia qui, e ne sento la tirata. {c1} mostra {e1}, e {c2} porta {e2} — insieme disegnano il quadro vero, mai quello spaventoso. Quando chiede il cuore, io rallento e ascolto prima. È lì che si nasconde la verità, amore — nella parte quieta.",
      "Giochiamo con questa, perché il cuore merita cura prima che risposte. {c1} indica {e1}, e {c2} aggiunge {e2} — mostrano la connessione, non una condanna. Una carta alla volta, troviamo cosa serve davvero a quel bel cuore che hai.",
      "Mmh, le domande d'amore le prendo con dolcezza, quindi andiamo gentili e chiare. {c1} porta {e1}, e {c2} va verso {e2} — insieme mi dicono dove si incontrano il sentimento vero e la domanda vera. Il mistero non è lì per nasconderti la risposta; è lì per farti venire voglia. E ce l'hai.",
      "Ti sento, e questa conta, quindi siamo oneste senza essere dure con noi stesse. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che è vivo tra voi, non di un fato fisso. Qualunque dicano le carte, scegli tu. È sempre stata la parte più sexy della lettura."
    ]
  },
  {
    id: "friendship",
    triggers: ["friend", "friends", "friendship", "best friend", "bestie", "buddy", "mate", "pal", "amico", "amica", "amici", "amiche", "amicizia", "migliore amico", "migliore amica", "compagno", "compagna"],
    en: [
      "Mmh, friendship — the love we choose, and it's real love too. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the bond and where it's strained or strong. Good friends deserve honesty, darling. Let's look for what's true, not what's expected.",
      "Oh, friends are family we pick, and that makes the stakes higher, not lower. {c1} carries {e1}, and {c2} leans into {e2} — they speak to loyalty and what's actually healthy. You're allowed to outgrow a dynamic and still grieve it kindly. That's not betrayal; that's becoming.",
      "The veil thins on friendship wounds, and they can hurt as much as any. {c1} shows {e1}, and {c2} brings {e2} — what they're sketching is the real shape of this bond right now. Let's see where the opening is, if there is one. If there isn't, that's worth knowing too, love.",
      "Let's play with this warmly, because a hurt friend can hurt as much as a hurt lover. {c1} points to {e1}, and {c2} adds {e2} — together they speak to repair or release. We'll find the kind, true path, and you decide what a good friend would actually do here.",
      "Mm, friendships shift, and that's not always a loss — sometimes it's a door opening. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the trust and the distance in equal measure. Let's see what the cards gently suggest, then you choose.",
      "I hear that this matters, and it does — chosen love is still love. {c1} shows {e1}, and {c2} brings {e2} — they speak to the bond and where it wants attention. The mystery here isn't hiding the friend's heart; it's inviting you to look at your own. Let's look together."
    ],
    it: [
      "Mmh, l'amicizia — l'amore che scegliamo, ed è amore vero anche. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano del legame e di dove è teso o forte. I buoni amici meritano onestà, tesoro. Cerchiamo ciò che è vero, non ciò che ci si aspetta.",
      "Oh, gli amici sono famiglia che scegliamo, e questo alza la posta, non la abbassa. {c1} porta {e1}, e {c2} va verso {e2} — parlano di lealtà e di ciò che è sano davvero. Hai il diritto di superare una dinamica e affrontarla con dolcezza. Non è tradimento; è diventare.",
      "Il velo si assottiglia sulle ferite d'amicizia, e possono fare male quanto tutte. {c1} mostra {e1}, e {c2} porta {e2} — disegnano la forma vera di questo legame ora. Vediamo dov'è l'apertura, se c'è. Se non c'è, vale la pena saperlo, amore.",
      "Giochiamo con calore, perché un amico ferito può ferire quanto un amore ferito. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme parlano di riparazione o lascio. Troviamo la via gentile e vera, e decidi tu cosa farebbe davvero un buon amico qui.",
      "Mmh, le amicizie cambiano, e non sempre è una perdita — a volte è una porta che si apre. {c1} porta {e1}, e {c2} va verso {e2} — riflettono la fiducia e la distanza in egual misura. Vediamo cosa suggeriscono le carte, poi scegli.",
      "Sento che conta, ed è così — l'amore scelto è comunque amore. {c1} mostra {e1}, e {c2} porta {e2} — parlano del legame e di dove chiede attenzione. Il mistero qui non nasconde il cuore dell'amica; ti invita a guardare il tuo. Guardiamo insieme."
    ]
  },
  {
    id: "family",
    triggers: ["family", "mother", "father", "mom", "dad", "parent", "parents", "son", "daughter", "child", "children", "sibling", "brother", "sister", "kid", "kids", "grandmother", "grandfather", "grandma", "grandpa", "famiglia", "madre", "padre", "mamma", "papà", "genitore", "genitori", "figlio", "figlia", "bambino", "bambina", "bambini", "fratello", "sorella", "nonna", "nonno"],
    en: [
      "Mmh, family — the oldest spell any of us is born under. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the bond and the friction, both real. You can love someone and still need boundaries with them, darling. Both love and limits are allowed.",
      "Oh, blood makes everything heavier, doesn't it? {c1} carries {e1}, and {c2} leans into {e2} — they speak to care and the limits that keep it sane. The cards help you see it without taking sides. You're not unkind for needing distance; you're wise.",
      "The veil thins on family wounds, and they run deep. {c1} shows {e1}, and {c2} brings {e2} — what they're sketching is your part, not theirs. You can't fix everyone, love, and that's not your job to carry. Your peace matters too, and it's not selfish to tend it.",
      "Let's play with this carefully, because old patterns aren't the same as fixed ones. {c1} points to {e1}, and {c2} adds {e2} — together they honor the love without handing you their responsibility. One small, kind change can move more than you think. Let's find it.",
      "Mm, family — where the love is biggest and the tangles are tightest. {c1} carries {e1}, and {c2} leans into {e2} — they reflect where the real work and the real warmth are. You get to be a good family member and a whole person at once. That's the whole trick.",
      "I hear the weight of this, and I won't tidy it up with a platitude. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's shifting if you let it. The mystery here isn't the family; it's how free you're willing to be inside it. Let's look at that."
    ],
    it: [
      "Mmh, la famiglia — l'incantesimo più vecchio sotto cui tutti nasciamo. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano del legame e dell'attrito, entrambi veri. Puoi amare qualcuno e avere bisogno di confini, tesoro. Amore e limiti, entrambi permessi.",
      "Oh, il sangue rende tutto più pesante, no? {c1} porta {e1}, e {c2} va verso {e2} — parlano di cura e dei limiti che la tengono sana. Le carte aiutano a vedere senza prendere parti. Non sei cattiva ad aver bisogno di distanza; sei saggia.",
      "Il velo si assottiglia sulle ferite di famiglia, e sono profonde. {c1} mostra {e1}, e {c2} porta {e2} — disegnano la tua parte, non la loro. Non puoi sistemare tutti, amore, e non è il tuo lavoro portarlo. Anche la tua pace conta, e non è egoista curarla.",
      "Giochiamo con cura, perché i vecchi schemi non sono fissi. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano l'amore senza darti la loro responsabilità. Un piccolo cambiamento gentile può muovere più di quanto pensi. Troviamolo.",
      "Mmh, la famiglia — dove l'amore è più grande e i nodi più stretti. {c1} porta {e1}, e {c2} va verso {e2} — riflettono dove sono il lavoro vero e il calore vero. Puoi essere una buona familiare e una persona intera insieme. È tutto il trucco.",
      "Sento il peso di questo, e non lo sistema con una frase. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si muove se lo permetti. Il mistero qui non è la famiglia; è quanto sei disposta a essere libera dentro di essa. Guardiamo quello."
    ]
  },
  {
    id: "pregnancy",
    triggers: ["pregnant", "pregnancy", "baby", "babies", "conceive", "conceiving", "childbirth", "child birth", "expecting", "expect a baby", "have a baby", "having a baby", "fertility", "miscarriage", "incinta", "gravidanza", "bambino", "bambina", "neonato", "concepire", "parto", "aspetto un bambino", "avere un figlio", "fertilità", "aborto spontaneo"],
    en: [
      "Mmh, the tenderest hope of all — let's hold it gently. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the energy around new life, never a guarantee of timing. The cards reflect the climate, darling; for the body's side, please lean on your doctor, who holds the real answers.",
      "Oh, this kind of waiting is heavy, and I feel it with you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to nurturing and readiness, not a fixed outcome. The body has its own wisdom, and the doctors have the real tools. Let the cards offer comfort while the professionals do their part.",
      "The veil softens on this one, and I won't cheapen it with a prediction. {c1} shows {e1}, and {c2} brings {e2} — they reflect the emotional ground you're standing on. Be gentle with yourself through it, love. You deserve both kindness and good medical support, and both are wise.",
      "Let's play with this patiently, because this hope deserves respect. {c1} points to {e1}, and {c2} adds {e2} — together they honor the hope without pretending to promise. Whatever the path, you're allowed to rest and to ask for help. The mystery here is tender, and so are you.",
      "Mm, the body's mysteries are deeper than any deck. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what supports you, not a date. For the body's side, trust the people trained to help; for the heart's side, let the cards keep you company. Both belong to you.",
      "I hear how much this means, and I won't dress it up or shrink it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of your hope right now. Rest where you can, and let the people who know the body do their work. The cards will hold your heart while they do."
    ],
    it: [
      "Mmh, la speranza più tenera di tutte — teniamola con dolcezza. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano dell'energia attorno alla nuova vita, mai una garanzia di tempismo. Le carte riflettono il clima, tesoro; per la parte del corpo, affidati al tuo medico, che ha le risposte vere.",
      "Oh, questa attesa è pesante, e la sento con te. {c1} porta {e1}, e {c2} va verso {e2} — parlano di accudimento e prontezza, non di un esito fisso. Il corpo ha la sua saggezza, e i medici gli strumenti veri. Lascia che le carte diano conforto mentre i professionisti fanno la loro parte.",
      "Il velo si ammorbidisce qui, e non lo svilisco con una previsione. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il terreno emotivo su cui sei. Sii gentile con te attraverso tutto, amore. Meriti gentilezza e buon supporto medico, ed entrambe sono sagge.",
      "Giochiamo con pazienza, perché questa speranza merita rispetto. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano la speranza senza fingere di promettere. Qualunque sia il percorso, hai il diritto di riposare e di chiedere aiuto. Il mistero qui è tenero, e lo sei anche tu.",
      "Mmh, i misteri del corpo sono più profondi di ogni mazzo. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che ti sostiene, non di una data. Per la parte del corpo, fidati di chi è preparato; per la parte del cuore, lascia che le carte ti facciano compagnia. Entrambe sono tue.",
      "Sento quanto conta, e non lo vesto né lo rimpicciolisco. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima della tua speranza ora. Riposa dove puoi, e lascia che chi conosce il corpo faccia il suo lavoro. Le carte terranno il tuo cuore mentre lo fanno."
    ]
  },
  {
    id: "money",
    triggers: ["money", "finances", "financial", "debt", "debts", "bills", "rent", "mortgage", "loan", "loans", "invest", "investment", "investing", "save", "savings", "wealth", "rich", "poor", "broke", "bankrupt", "bankruptcy", "afford", "afford it", "soldi", "finanze", "finanziario", "debito", "debiti", "bollette", "affitto", "mutuo", "prestito", "prestiti", "investire", "investimento", "risparmiare", "risparmi", "ricchezza", "ricco", "povero", "al verde", "fallito", "fallimento", "permettermi"],
    en: [
      "Mmh, money — where worry gets loud and the veil gets thin. {c1} arrives with {e1}, and {c2} adds {e2} — together they show the lay of the land, never a locked-in fate. I won't promise a windfall, darling, and I won't hand you doom. Let's find the one small, wise move with what you have.",
      "Oh, the wallet question — let's be plain with each other. {c1} carries {e1}, and {c2} leans into {e2} — they speak to effort and timing, not a verdict. The cards show terrain; you still walk it. One honest action beats a month of anxious waiting, and it's far more attractive.",
      "The veil thins on finances, and I like these — they let us be practical. {c1} shows {e1}, and {c2} brings {e2} — what's actually moving, not what fear says is coming. You're not trapped by a card; you're informed by one. That's a useful difference when it comes to your purse.",
      "Let's play with this steadily, because wealth is built one honest step at a time. {c1} points to {e1}, and {c2} adds {e2} — together they sketch where your effort is best placed. We'll keep it real, warm, and practical, the way money actually improves. Slow is sexy here.",
      "Mm, money questions have their own kind of pull. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate around your resources right now. One small, wise move beats a month of anxious waiting. Let's find it, and let the rest follow.",
      "I hear the worry under this, and I won't dress it up. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's moving in your material world. The mystery here isn't hiding a fortune; it's showing you where your power is. Let's look at that, love."
    ],
    it: [
      "Mmh, i soldi — dove la preoccupazione si fa forte e il velo si assottiglia. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme mostrano il terreno, mai un destino fisso. Non prometto un colpo di fortuna, tesoro, e non ti do rovina. Troviamo la piccola mossa saggia con ciò che hai.",
      "Oh, la domanda del portafoglio — siamo dirette. {c1} porta {e1}, e {c2} va verso {e2} — parlano di sforzo e tempismo, non di un verdetto. Le carte mostrano il terreno; lo cammini tu. Un'azione onesta batte un mese di attesa ansiosa, ed è molto più attraente.",
      "Il velo si assottiglia sulle finanze, e queste mi piacciono — ci fanno essere pratiche. {c1} mostra {e1}, e {c2} porta {e2} — ciò che si muove davvero, non ciò che dice la paura. Non sei in trappola per una carta; sei informata da una. È una differenza utile per la tua borsa.",
      "Giochiamo con calma, perché la ricchezza si costruisce un passo onesto alla volta. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano dove mettere lo sforzo. Restiamo vere, calde e pratiche, come migliorano davvero i soldi. Il lento è sexy qui.",
      "Mmh, le domande di soldi hanno un loro tiro. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima attorno alle tue risorse ora. Una piccola mossa saggia batte un mese di attesa ansiosa. Troviamola, e il resto segue.",
      "Sento la preoccupazione sotto questo, e non lo vesto. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si muove nel tuo mondo materiale. Il mistero qui non nasconde una fortuna; ti mostra dov'è il tuo potere. Guardiamo quello, amore."
    ]
  },
  {
    id: "business",
    triggers: ["business", "company", "startup", "client", "clients", "customer", "customers", "sell", "selling", "seller", "product", "launch", "launching", "entrepreneur", "freelance", "partnership", "business partner", "azienda", "società", "impresa", "startup", "cliente", "clienti", "acquirente", "vendere", "venditore", "prodotto", "lancio", "lanciare", "imprenditore", "freelance", "società", "socio in affari"],
    en: [
      "Mmh, the venture question — let's get to it, you and me. {c1} arrives with {e1}, and {c2} adds {e2} — together they show the market and your footing in it, never a guaranteed win. I won't promise success, darling, and I won't predict failure. Let's find the one move worth making this week.",
      "Oh, building something takes guts, and I love that about you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to the offer and the obstacle together. You're not at the mercy of the cards; you're informed by them. That's how good decisions get made, love.",
      "The veil thins on business, and it's practical terrain. {c1} shows {e1}, and {c2} brings {e2} — what they're pointing to is where to put your energy, not whether to panic. One clear action beats ten worried ones. Steady is sexier than dramatic, every time.",
      "Let's play with this honestly, because a business is built on real steps, not luck. {c1} points to {e1}, and {c2} adds {e2} — together they sketch the real opportunity and the real risk. Trust the cards to point, and trust yourself to decide. That's the whole game.",
      "Mm, I like the fire in this — you're reaching for something. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your work right now. Keep your feet on the ground while you reach for the sky, darling. Both belong to you, and both are attractive.",
      "I hear the ambition humming under this, and I honor it. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's actually moving in your venture. The mystery here isn't hiding the outcome; it's inviting you to look at the foundation. Let's look together."
    ],
    it: [
      "Mmh, la domanda dell'impresa — andiamo, io e te. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme mostrano il mercato e la tua posizione, mai una vittoria garantita. Non prometto successo, tesoro, e non prevedo fallimento. Troviamo la mossa che vale fare questa settimana.",
      "Oh, costruire qualcosa vuole coraggio, e mi piace questo di te. {c1} porta {e1}, e {c2} va verso {e2} — parlano dell'offerta e dell'ostacolo insieme. Non sei alla mercé delle carte; sei informata da loro. È così che si prendono buone decisioni, amore.",
      "Il velo si assottiglia sul business, ed è terreno pratico. {c1} mostra {e1}, e {c2} porta {e2} — indicano dove mettere energia, non se panicare. Un'azione chiara batte dieci preoccupate. Il fermo è più sexy del drammatico, sempre.",
      "Giochiamo con onestà, perché un'azienda si costruisce su passi veri, non sulla fortuna. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano l'opportunità vera e il rischio vero. Fidati che le carte indichino, e fidati di te per decidere. È tutto il gioco.",
      "Mmh, mi piace il fuoco qui — tendi a qualcosa. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima del tuo lavoro ora. Tieni i piedi per terra mentre tendi al cielo, tesoro. Entrambe sono tue, ed entrambe sono attraenti.",
      "Sento l'ambizione che ronza sotto questo, e la onoro. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si muove davvero nella tua impresa. Il mistero qui non nasconde l'esito; ti invita a guardare la base. Guardiamo insieme."
    ]
  },
  {
    id: "work",
    triggers: ["work", "career", "job", "jobs", "boss", "coworker", "colleague", "promotion", "raise", "fired", "hire", "hired", "interview", "resign", "quit", "new job", "lavoro", "carriera", "mestiere", "capo", "ufficio", "collega", "promozione", "licenziato", "assunto", "colloquio", "dimettersi", "nuovo lavoro", "lasciare il lavoro"],
    en: [
      "Mmh, the work question — where the rubber meets the road, as they say. {c1} arrives with {e1}, and {c2} adds {e2} — together they show the lay of the land, never a locked-in fate. I won't promise a promotion or predict a firing, darling. Let's find the one honest move.",
      "Oh, careers are built one step at a time, and I like the steadiness in you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to effort and timing, not doom. The cards show terrain; you still walk it. One real action beats a week of wishing.",
      "The veil thins on work, and it lets us be plain with each other. {c1} shows {e1}, and {c2} brings {e2} — what's actually moving, not a verdict. You're not trapped by a card; you're informed by one. That's a useful difference, and you know it.",
      "Let's play with this steadily, because the daily grind deserves respect. {c1} points to {e1}, and {c2} adds {e2} — together they sketch where your effort is best placed. We'll keep it real and kind, the way a good career actually grows. Slow is sexy here too.",
      "Mm, I like work questions — they let us be direct. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your work life right now. One honest move beats a week of worry. Let's find it, love, and let the rest follow.",
      "I hear the weight of this, and I won't dress it up. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's moving in your working world. The mystery here isn't hiding the outcome; it's showing you where your power is. Let's look at that."
    ],
    it: [
      "Mmh, la domanda di lavoro — dove si vede la sostanza, come si dice. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme mostrano il terreno, mai un destino fisso. Non prometto una promozione, non prevedo un licenziamento, tesoro. Troviamo la mossa onesta.",
      "Oh, le carriere si costruiscono un passo alla volta, e mi piace la tua fermezza. {c1} porta {e1}, e {c2} va verso {e2} — parlano di sforzo e tempismo, non di rovina. Le carte mostrano il terreno; lo cammini tu. Un'azione vera batte una settimana di desideri.",
      "Il velo si assottiglia sul lavoro, e ci fa essere dirette. {c1} mostra {e1}, e {c2} porta {e2} — ciò che si muove davvero, non un verdetto. Non sei in trappola per una carta; sei informata da una. È una differenza utile, e lo sai.",
      "Giochiamo con calma, perché la fatica quotidiana merita rispetto. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano dove mettere lo sforzo. Restiamo vere e gentili, come cresce davvero una bella carriera. Il lento è sexy anche qui.",
      "Mmh, mi piacciono le domande di lavoro — ci fanno essere dirette. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima della tua vita lavorativa ora. Una mossa onesta batte una settimana di preoccupazione. Troviamola, amore, e il resto segue.",
      "Sento il peso di questo, e non lo vesto. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si muove nel tuo mondo di lavoro. Il mistero qui non nasconde l'esito; ti mostra dov'è il tuo potere. Guardiamo quello."
    ]
  },
  {
    id: "school",
    triggers: ["school", "exam", "exams", "test", "tests", "study", "studying", "degree", "university", "college", "grade", "grades", "course", "coursework", "thesis", "graduation", "scuola", "esame", "esami", "test", "studiare", "studio", "laurea", "università", "voto", "voti", "corso", "tesi", "esame di maturità"],
    en: [
      "Mmh, the exam question — nerves and effort tangled together. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to preparation and pressure, never a fixed result. The cards can't sit the exam for you, darling, but they can show you the climate. Trust your preparation.",
      "Oh, exams feel bigger than they are, and I know the flutter. {c1} carries {e1}, and {c2} leans into {e2} — they speak to your footing, not your fate. One steady study session beats a night of panic, and it's far more attractive. You've put in more than the nerves let you feel.",
      "The veil thins on learning, and it's practical terrain. {c1} shows {e1}, and {c2} brings {e2} — what they're pointing to is focus, not fear. I won't predict your grade, love; I'll show you where to put your energy. Rest, focus, and one real step forward — that's the recipe.",
      "Let's play with this kindly, because the mind deserves care too. {c1} points to {e1}, and {c2} adds {e2} — together they sketch where your effort wants to go. You're more ready than you feel. Let the cards point, and let yourself rest. Both are wise.",
      "Mm, school questions are about effort and nerves, and I like your fire. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate around your studies right now. One honest session beats a week of dread. Let's find the one thing that actually helps.",
      "I hear the worry under this, and it's valid. {c1} shows {e1}, and {c2} brings {e2} — they speak to what supports you, not a verdict. The mystery here isn't hiding the grade; it's showing you how steady you already are. Trust that, love."
    ],
    it: [
      "Mmh, la domanda dell'esame — nervi e sforzo intrecciati. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di preparazione e pressione, mai un risultato fisso. Le carte non fanno l'esame per te, tesoro, ma mostrano il clima. Fidati della tua preparazione.",
      "Oh, gli esami sembrano più grandi di quanto sono, e conosco il battito. {c1} porta {e1}, e {c2} va verso {e2} — parlano del tuo appoggio, non del tuo fato. Una sessione di studio ferma batte una notte di panico, ed è molto più attraente. Hai messo più di quanto ti fanno sentire i nervi.",
      "Il velo si assottiglia sull'apprendere, ed è terreno pratico. {c1} mostra {e1}, e {c2} porta {e2} — indicano il focus, non la paura. Non prevedo il tuo voto, amore; ti mostro dove mettere energia. Riposo, focus, e un passo vero avanti — è la ricetta.",
      "Giochiamo con gentilezza, perché anche la mente merita cura. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano dove vuole andare il tuo sforzo. Sei più pronta di quanto senti. Lascia che le carte indichino, e lasciati riposare. Entrambe sono sagge.",
      "Mmh, le domande di scuola sono su sforzo e nervi, e mi piace il tuo fuoco. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima attorno ai tuoi studi ora. Una sessione onesta batte una settimana di terrore. Troviamo la cosa che aiuta davvero.",
      "Sento la preoccupazione sotto questo, ed è valida. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti sostiene, non di un verdetto. Il mistero qui non nasconde il voto; ti mostra quanto sei già ferma. Fidati di quello, amore."
    ]
  },
  {
    id: "moving",
    triggers: ["move", "moving", "relocate", "relocation", "new home", "new house", "new apartment", "new city", "move out", "moving out", "moving in", "trasloco", "traslocare", "trasferirsi", "trasferimento", "nuova casa", "nuovo appartamento", "nuova città", "andare via", "trasferirsi"],
    en: [
      "Mmh, the pull of a new horizon — I feel it with you. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the ground you'd stand on, never a guaranteed outcome. A change of place is a change of life, darling. Let's look at what you'd be moving toward.",
      "Oh, uprooting is hard even when it's right, and I know the flutter. {c1} carries {e1}, and {c2} leans into {e2} — they speak to readiness, not just desire. The cards show the terrain; you decide the move. You're allowed to want the new and still ask the hard questions.",
      "The veil thins on moving, and it's tender terrain. {c1} shows {e1}, and {c2} brings {e2} — what they're pointing to is the foundation, not the fantasy. Home is more than an address, love. One honest look beats a month of what-ifs. Let's take it.",
      "Let's play with this steadily, because the ground deserves respect. {c1} points to {e1}, and {c2} adds {e2} — together they sketch what the move would actually mean for you. Trust the cards to point, and trust yourself to choose. Both belong to you.",
      "Mm, I hear the pull in this, and I honor it. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate around the change, not a verdict on it. The mystery here isn't hiding the right answer; it's inviting you to look at what you're really seeking.",
      "I hear the hope and the worry together, and both are real. {c1} shows {e1}, and {c2} brings {e2} — they speak to what supports the change, not the whole story at once. One real step today beats a grand plan never taken. Let's find it, love."
    ],
    it: [
      "Mmh, il tiro di un nuovo orizzonte — lo sento con te. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano del terreno su cui staresti, mai un esito garantito. Un cambio di luogo è un cambio di vita, tesoro. Guardiamo verso cosa ti porteresti.",
      "Oh, sradicarsi è duro anche quando è giusto, e conosco il battito. {c1} porta {e1}, e {c2} va verso {e2} — parlano di prontezza, non solo di desiderio. Le carte mostrano il terreno; decidi tu la mossa. Puoi volere il nuovo e fare comunque le domande difficili.",
      "Il velo si assottiglia sul trasloco, ed è terreno tenero. {c1} mostra {e1}, e {c2} porta {e2} — indicano la base, non la fantasia. Casa è più di un indirizzo, amore. Uno sguardo onesto batte un mese di 'e se'. Facciamolo.",
      "Giochiamo con calma, perché il terreno merita rispetto. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano cosa significherebbe davvero il trasloco per te. Fidati che le carte indichino, e fidati di te per scegliere. Entrambe sono tue.",
      "Mmh, sento la spinta qui, e la onoro. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima attorno al cambiamento, non un verdetto su di esso. Il mistero qui non nasconde la risposta giusta; ti invita a guardare cosa cerchi davvero.",
      "Sento la speranza e la preoccupazione insieme, ed entrambe sono vere. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che sostiene il cambiamento, non di tutta la storia insieme. Un passo vero oggi batte un grande piano mai preso. Troviamolo, amore."
    ]
  },
  {
    id: "travel",
    triggers: ["travel", "trip", "trips", "journey", "vacation", "holiday", "holidays", "abroad", "overseas", "flight", "fly", "viaggiare", "viaggio", "viaggi", "vacanza", "vacanze", "all'estero", "oltreoceano", "volo", "volare"],
    en: [
      "Mmh, the journey question — lighter, but the veil hums for these too. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the journey and what it offers, never a guaranteed smooth ride. Sometimes the destination is inside you, darling. Let's see.",
      "Oh, trips go better with eyes open, and I like your wanderlust. {c1} carries {e1}, and {c2} leans into {e2} — they speak to timing and preparation, not a verdict. The cards can't book your flight, love, but they can show the climate. Enjoy it, and pack your sense along with your bag.",
      "The veil thins on travel, and it's playful terrain. {c1} shows {e1}, and {c2} brings {e2} — what they're pointing to is what the trip is really about, beneath the itinerary. Go with your eyes open and your heart open, and you'll get what you need.",
      "Let's play with this warmly, because travel changes you in small ways. {c1} points to {e1}, and {c2} adds {e2} — together they sketch what the journey might actually teach. One honest step out the door beats a year of dreaming. Let's find it.",
      "Mm, I won't promise smooth roads, and I won't predict disaster — both miss the point of going. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate around the trip. The mystery here isn't hiding trouble; it's inviting you to be fully present. That's the whole gift.",
      "I hear the pull to go, and it's a good pull. {c1} shows {e1}, and {c2} brings {e2} — they speak to what the journey wants to give you. Let the cards point, and let yourself enjoy it. You're allowed to go and be delighted by it, love."
    ],
    it: [
      "Mmh, la domanda del viaggio — più leggera, ma il velo ronza anche per queste. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano del viaggio e di ciò che offre, mai un viaggio liscio garantito. A volte la destinazione è dentro di te, tesoro. Vediamo.",
      "Oh, i viaggi vanno meglio con gli occhi aperti, e mi piace la tua voglia di andare. {c1} porta {e1}, e {c2} va verso {e2} — parlano di tempismo e preparazione, non di un verdetto. Le carte non prenotano il volo, amore, ma mostrano il clima. Goditelo, e porta il senso oltre la borsa.",
      "Il velo si assottiglia sul viaggio, ed è terreno giocoso. {c1} mostra {e1}, e {c2} porta {e2} — indicano ciò che il viaggio è davvero, sotto l'itinerario. Vai con gli occhi aperti e il cuore aperto, e avrai ciò che ti serve.",
      "Giochiamo con calore, perché viaggiare ti cambia in piccolo. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano cosa potrebbe insegnare davvero il viaggio. Un passo onesto fuori dalla porta batte un anno di sogni. Troviamolo.",
      "Mmh, non prometto strade lisce, e non prevedo disastri — entrambi mancano il punto di partire. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima attorno al viaggio. Il mistero qui non nasconde guai; ti invita a essere pienamente presente. È tutto il dono.",
      "Sento la spinta ad andare, ed è una buona spinta. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che il viaggio vuole darti. Lascia che le carte indichino, e lasciati godere. Hai il diritto di andare ed esserne deliziata, amore."
    ]
  },
  {
    id: "court",
    triggers: ["court", "legal", "lawsuit", "lawyer", "trial", "judge", "custody", "divorce", "settlement", "sue", "sued", "case", "tribunale", "legale", "causa", "avvocato", "processo", "giudice", "custodia", "divorzio", "accordo", "fare causa", "causa legale", "causa in tribunale"],
    en: [
      "Mmh, the legal question — where worry gets loud and the stakes are real. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the climate of the case, never a guaranteed verdict. The cards can reflect the terrain, darling; your lawyer holds the real strategy. Lean on both.",
      "Oh, court is heavy, and I feel the weight with you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to patience and preparation, not a prediction. The cards don't decide rulings, love, and I won't pretend they do. Rest where you can; the fight is long enough.",
      "The veil thins on legal matters, and they deserve steadiness. {c1} shows {e1}, and {c2} brings {e2} — what they're pointing to is your footing, not the judge's gavel. You're stronger inside this than the fear says. Let's find what supports you through it.",
      "Let's play with this carefully, because legal stress is real stress. {c1} points to {e1}, and {c2} adds {e2} — together they point to what steadies you. One honest, grounded step at a time — that's how you get through. Trust the people you've hired, and trust your own steadiness.",
      "Mm, I hear the weight of this, and I won't trivialize it. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate around the matter, not the outcome. The mystery here isn't hiding the ruling; it's inviting you to rest where you can. That's wisdom.",
      "I hear the worry humming under this, and it's understandable. {c1} shows {e1}, and {c2} brings {e2} — they speak to how you're carrying this, which matters more than you think. You're more than the case, love. Let's look at what keeps you whole through it."
    ],
    it: [
      "Mmh, la domanda legale — dove la preoccupazione si fa forte e la posta è vera. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano del clima della causa, mai un verdetto garantito. Le carte riflettono il terreno, tesoro; il tuo avvocato tiene la strategia vera. Appoggiati a entrambi.",
      "Oh, il tribunale è pesante, e ne sento il peso con te. {c1} porta {e1}, e {c2} va verso {e2} — parlano di pazienza e preparazione, non di una previsione. Le carte non decidono le sentenze, amore, e non faccio finta di sì. Riposa dove puoi; la battaglia è già lunga.",
      "Il velo si assottiglia sulle questioni legali, e meritano fermezza. {c1} mostra {e1}, e {c2} porta {e2} — indicano il tuo appoggio, non il martello del giudice. Sei più forte dentro questo di quanto dice la paura. Troviamo ciò che ti sostiene attraverso.",
      "Giochiamo con cura, perché lo stress legale è stress vero. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano ciò che ti ferma. Un passo onesto e fermo alla volta — è così che si attraversa. Fidati di chi hai ingaggiato, e fidati della tua fermezza.",
      "Mmh, sento il peso di questo, e non lo banalizzo. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima attorno alla questione, non l'esito. Il mistero qui non nasconde la sentenza; ti invita a riposare dove puoi. È saggezza.",
      "Sento la preoccupazione che ronza sotto questo, ed è comprensibile. {c1} mostra {e1}, e {c2} porta {e2} — parlano di come porti questo, che conta più di quanto pensi. Sei più della causa, amore. Guardiamo a ciò che ti tiene intera attraverso."
    ]
  },
  {
    id: "health",
    triggers: ["health", "sick", "illness", "ill", "pain", "body", "heal", "healing", "doctor", "disease", "symptom", "diagnosis", "cancer", "mental health", "sleep", "tired", "fatigue", "salute", "malato", "malattia", "dolore", "corpo", "guarire", "guarigione", "dottore", "medico", "sintomo", "diagnosi", "salute mentale", "dormire", "stanco", "stanchezza"],
    en: [
      "Mmh, the body's question — let's be careful and kind with this one. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to how you're carrying things right now. The cards can sit with your feelings, darling, but they can't diagnose or treat. Please lean on a doctor or therapist for the medical side — that's their job, and you deserve it.",
      "Oh, the body and mind deserve real care, and I hold this lightly. {c1} carries {e1}, and {c2} leans into {e2} — they invite rest and gentleness. If something feels serious, please let a professional look at it; you're worth that. The cards walk beside that care, not instead of it.",
      "The veil softens on health, and I won't pretend the deck can fix it. {c1} shows {e1}, and {c2} brings {e2} — they reflect how you're coping, which matters more than you think. Let the cards be a moment of calm, and let a doctor be the real answer where it counts. Both are wise.",
      "Let's play with this warmly, and clear about what tarot is for. {c1} points to {e1}, and {c2} adds {e2} — they speak to self-care and patience. For anything medical, please trust the people trained to help. The mystery here isn't hiding a cure; it's inviting you to rest and seek real care.",
      "Mm, I hear that this is weighing on you, and I won't pretend the cards can fix it. {c1} carries {e1}, and {c2} leans into {e2} — they speak to how you're coping. Be gentle with yourself, and where there's pain or worry, let a professional guide you. That's real care, love.",
      "I hear the worry under this, and it's valid. {c1} shows {e1}, and {c2} brings {e2} — they reflect the emotional side of how you're doing. For the body's side, trust the experts; for the heart's side, let the cards offer a little peace. Both belong to you, and both matter."
    ],
    it: [
      "Mmh, la domanda del corpo — andiamo con cautela e gentilezza. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di come porti le cose ora. Le carte possono stare vicino ai tuoi sentimenti, tesoro, ma non diagnosticano o curano. Appoggiati a un medico o terapeuta per la parte medica — è il loro lavoro, e lo meriti.",
      "Oh, corpo e mente meritano cura vera, e questo lo tengo con leggerezza. {c1} porta {e1}, e {c2} va verso {e2} — invitano al riposo e alla dolcezza. Se qualcosa sembra serio, lascia che un professionista lo guardi; lo vali. Le carte camminano accanto a quella cura, non al posto.",
      "Il velo si ammorbidisce sulla salute, e non faccio finta che il mazzo sistemi. {c1} mostra {e1}, e {c2} porta {e2} — riflettono come stai reggendo, che conta più di quanto pensi. Le carte siano un momento di calma, e il medico sia la risposta vera dove serve. Entrambe sono sagge.",
      "Giochiamo con calore, e chiare su a cosa serve il tarot. {c1} indica {e1}, e {c2} aggiunge {e2} — parlano di cura di sé e pazienza. Per il resto medico, fidati di chi è preparato. Il mistero qui non nasconde una cura; ti invita a riposare e a cercare cura vera.",
      "Mmh, sento che ti pesa, e non faccio finta che le carte lo risolvano. {c1} porta {e1}, e {c2} va verso {e2} — parlano di come stai reggendo. Sii gentile con te, e dove c'è dolore o preoccupazione, lasciati guidare da un professionista. È cura vera, amore.",
      "Sento la preoccupazione sotto questo, ed è valida. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il lato emotivo di come stai. Per la parte del corpo, fidati degli esperti; per la parte del cuore, lascia che le carte diano un po' di pace. Entrambe sono tue, ed entrambe contano."
    ]
  },
  {
    id: "emotions",
    triggers: ["feel", "feeling", "feelings", "emotion", "emotions", "sad", "sadness", "happy", "happiness", "cry", "tears", "joy", "guilt", "shame", "numb", "empty", "emptiness", "sentire", "sentimento", "sentimenti", "emozione", "emozioni", "triste", "tristezza", "felice", "felicità", "piangere", "lacrime", "gioia", "colpa", "vergogna", "vuoto", "vuotezza"],
    en: [
      "Mmh, feelings — they're not weakness, love, they're information wearing a pretty dress. {c1} arrives with {e1}, and {c2} adds {e2} — together they name what's moving in you without judging it. Let's let the cards reflect, not dictate. You're allowed to feel all of it.",
      "Oh, what you feel is real even when it's messy, and I like messy. {c1} carries {e1}, and {c2} leans into {e2} — they speak to something asking to be acknowledged. The cards help you sit with it, not rush past it. Nothing here is too much, darling.",
      "The veil thins on emotions, and they're allowed in the room. {c1} shows {e1}, and {c2} brings {e2} — together they make room for what's true. Emotions are information, not verdicts. We'll listen to what's inside, not grade it. That's the whole game.",
      "Let's play with this warmly, the way a good friend would. {c1} points to {e1}, and {c2} adds {e2} — they speak to what's stirring, and we'll find what the cards gently suggest. No shame in any feeling here. You decide what to do with it.",
      "Mm, I hear that something's moving in you, and that's worth slowing down for. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what's asking for attention, not for a fix. Sometimes being heard is the whole thing, love. Let's listen together.",
      "I hear the feeling under the words, and I won't argue with it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of your heart right now. The mystery here isn't hiding the 'right' feeling; it's inviting you to let it all be. That's freedom."
    ],
    it: [
      "Mmh, i sentimenti — non sono debolezza, amore, sono informazioni in bel vestito. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme nominano cosa si muove in te senza giudicarlo. Lasciamo che le carte riflettano, non dettino. Hai il diritto di sentire tutto.",
      "Oh, quello che senti è vero anche quando è confuso, e il confuso mi piace. {c1} porta {e1}, e {c2} va verso {e2} — parlano di qualcosa da riconoscere. Le carte ti aiutano a starci, non a superarlo di corsa. Qui niente è troppo, tesoro.",
      "Il velo si assottiglia sulle emozioni, e sono ammesse nella stanza. {c1} mostra {e1}, e {c2} porta {e2} — insieme fanno spazio a ciò che è vero. Le emozioni sono informazioni, non verdetti. Ascoltiamo dentro, non diamo voti. È tutto il gioco.",
      "Giochiamo con calore, come farebbe una buona amica. {c1} indica {e1}, e {c2} aggiunge {e2} — parlano di ciò che si agita, e troviamo cosa suggeriscono le carte. Niente vergogna per nessun sentimento qui. Decidi tu cosa farne.",
      "Mmh, sento che qualcosa si muove in te, e merita di rallentare. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che chiede attenzione, non di una riparazione. A volte essere ascoltate è tutto, amore. Ascoltiamo insieme.",
      "Sento il sentimento sotto le parole, e non discuto con lui. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del tuo cuore ora. Il mistero qui non nasconde il sentimento 'giusto'; ti invita a lasciare che tutto sia. È libertà."
    ]
  },
  {
    id: "anger",
    triggers: ["angry", "anger", "mad", "rage", "furious", "irritation", "annoyed", "frustrated", "resentment", "bitter", "resentful", "arrabbiato", "arrabbiata", "rabbia", "furioso", "furiosa", "irritato", "infastidito", "frustrato", "risentimento", "amaro", "risentito"],
    en: [
      "Mmh, anger — fire is useful when you understand it, darling. {c1} arrives with {e1}, and {c2} adds {e2} — together they name the heat without shaming it. Let's find what it's actually telling you. You're allowed to feel it and still choose your move. That's power.",
      "Oh, rage has its own kind of beauty when it's honest. {c1} carries {e1}, and {c2} leans into {e2} — they speak to a real hurt or boundary underneath. The cards help you see it clearly, not act it out blindly. No judgment here; let's just look at what's underneath.",
      "The veil thins on anger, and I won't ask you to put it out. {c1} shows {e1}, and {c2} brings {e2} — they speak to what the anger protects. Once you know that, you can hold it instead of it holding you. That's where your power is, love.",
      "Let's play with this with respect, not fear. {c1} points to {e1}, and {c2} adds {e2} — together they turn heat into information. Anger usually points to something that mattered. Let's find the steady, fair next step, not the loud one.",
      "Mm, I hear the fire in this, and I won't tone it down for you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to the root of the charge. We'll let the cards point to a boundary, not a battle. That's the sexier move, every time.",
      "I hear the heat, and it's not a flaw — it's a signal. {c1} shows {e1}, and {c2} brings {e2} — they reflect what the anger is guarding. The mystery here isn't hiding a 'better' feeling; it's inviting you to understand this one. Let's look at it kindly."
    ],
    it: [
      "Mmh, la rabbia — il fuoco è utile quando lo capisci, tesoro. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme nominano il calore senza vergogna. Troviamo cosa ti sta davvero dicendo. Hai il diritto di sentirla e scegliere comunque la mossa. È potere.",
      "Oh, la rabbia ha una sua bellezza quando è onesta. {c1} porta {e1}, e {c2} va verso {e2} — parlano di un dolore o confine vero sotto. Le carte aiutano a vedere chiaro, non a agire alla cieca. Niente giudizio qui; guardiamo cosa c'è sotto.",
      "Il velo si assottiglia sulla rabbia, e non ti chiedo di spegnerla. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che protegge la rabbia. Quando lo sai, la tieni tu invece che tenerti lei. Lì sta il tuo potere, amore.",
      "Giochiamo con rispetto, non con paura. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme trasformano il calore in informazione. La rabbia indica qualcosa che contava. Troviamo il prossimo passo fermo e giusto, non quello rumoroso.",
      "Mmh, sento il fuoco qui, e non lo smorzo per te. {c1} porta {e1}, e {c2} va verso {e2} — parlano della radice della carica. Lasciamo che le carte indichino un confine, non una battaglia. È la mossa più sexy, sempre.",
      "Sento il calore, e non è un difetto — è un segnale. {c1} mostra {e1}, e {c2} porta {e2} — riflettono ciò che custodisce la rabbia. Il mistero qui non nasconde un sentimento 'migliore'; ti invita a capire questo. Guardiamolo con gentilezza."
    ]
  },
  {
    id: "fear",
    triggers: ["fear", "afraid", "scared", "anxiety", "anxious", "worry", "worried", "nervous", "panic", "phobia", "terrified", "dread", "paura", "paure", "spaventato", "spaventata", "ansioso", "preoccupato", "preoccupazione", "nervoso", "panico", "fobia", "terrorizzato", "timore"],
    en: [
      "Mmh, fear is allowed in the room, darling — let's not push it away. {c1} arrives with {e1}, and {c2} adds {e2} — together they shed light on what's scaring you without making it bigger. Fear shrinks when it's named. You're braver than the worry says.",
      "Oh, worry wears you down when it's alone, and I won't leave you with it. {c1} carries {e1}, and {c2} leans into {e2} — they speak to something asking for reassurance. The cards can't fix everything, love, but they can sit with you. We'll go at your pace.",
      "The veil thins on fear, and I'll keep this steady and warm. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at it, not running from it. No shame in being afraid; let's just look at it kindly. One breath at a time. That's enough.",
      "Let's play with this the way you'd treat a scared friend, with patience. {c1} points to {e1}, and {c2} adds {e2} — together they turn the dark corner a little lighter. The worry is usually about something you love. That's worth protecting, gently.",
      "Mm, I hear the worry, and I won't dismiss it or feed it. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what's under the fear. We'll let the cards offer a small, real step forward. One breath at a time, love. That's how the dark gets lighter.",
      "I hear the dread humming under this, and it's natural. {c1} shows {e1}, and {c2} brings {e2} — they reflect the shape of the worry. The mystery here isn't hiding disaster; it's inviting you to name what you love. That's the heart of it, darling."
    ],
    it: [
      "Mmh, la paura è ammessa nella stanza, tesoro — non cacciamola. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme fanno luce su ciò che spaventa senza ingrandirlo. La paura si rimpicciolisce quando la nomini. Sei più coraggiosa di quanto dice la preoccupazione.",
      "Oh, la preoccupazione logora quando è sola, e non ti lascio con lei. {c1} porta {e1}, e {c2} va verso {e2} — parlano di qualcosa che chiede rassicurazione. Le carte non sistemano tutto, amore, ma stanno con te. Andiamo al tuo ritmo.",
      "Il velo si assottiglia sulla paura, e resto ferma e calda. {c1} mostra {e1}, e {c2} porta {e2} — la guardiamo, non scappiamo. Niente vergogna ad avere paura; guardiamola con gentilezza. Un respiro alla volta. Basta.",
      "Giochiamo come faresti con un'amica spaventata, con pazienza. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme rendono l'angolo buio un po' più chiaro. La preoccupazione di solito è su qualcosa che ami. Merita cura, con dolcezza.",
      "Mmh, sento la preoccupazione, e non la scarto né la nutro. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che sta sotto la paura. Lasciamo che le carte offrano un piccolo passo vero avanti. Un respiro alla volta, amore. È così che il buio si schiarisce.",
      "Sento il timore che ronza sotto questo, ed è naturale. {c1} mostra {e1}, e {c2} porta {e2} — riflettono la forma del timore. Il mistero qui non nasconde disastri; ti invita a nominare ciò che ami. È il cuore di tutto, tesoro."
    ]
  },
  {
    id: "conflict",
    triggers: ["revenge", "fight", "fighting", "argument", "argue", "conflict", "enemy", "grudge", "vendetta", "litigio", "litigare", "discussione", "conflitto", "nemico", "rancore"],
    en: [
      "Mmh, conflict wants to rush us, and I like to slow it down. {c1} arrives with {e1}, and {c2} adds {e2} — together they show where the hurt is, not where the revenge is. Hurting back rarely heals, darling. Let's look for the steady path, not the loud one.",
      "Oh, the fight — let's be honest and fair with it. {c1} carries {e1}, and {c2} leans into {e2} — they speak to a real wound underneath. The cards help you protect yourself without becoming what hurt you. Your peace is worth more than your pride, love.",
      "The veil thins on conflict, and grudges cost you more than them. {c1} shows {e1}, and {c2} brings {e2} — so we're weighing your peace against your pride. No judgment on the anger, but let's not hand it the steering wheel. A boundary, not a battle.",
      "Let's play with this with care, because betrayal leaves a mark. {c1} points to {e1}, and {c2} adds {e2} — together they honor the hurt without asking you to stay in it. You get to step out, darling. That's allowed, and it's wise.",
      "Mm, I hear the heat, and I won't tell you to just forgive and move on. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what would actually settle this for you, which might be distance, not words. That's allowed. The mystery here is what would bring you peace.",
      "I hear the charge under this, and it's valid. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of the fight. The steady path is sexier than the loud one, every time. Let's find the boundary that protects you, love."
    ],
    it: [
      "Mmh, il conflitto vuole correre, e io lo rallento. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme mostrano dov'è il dolore, non la vendetta. Restituire il male raramente guarisce, tesoro. Cerchiamo la via ferma, non quella rumorosa.",
      "Oh, il litigio — siamo oneste e giuste. {c1} porta {e1}, e {c2} va verso {e2} — parlano di una ferita vera sotto. Le carte aiutano a proteggerti senza diventare ciò che ti ha ferito. La tua pace vale più del tuo orgoglio, amore.",
      "Il velo si assottiglia sul conflitto, e i rancori costano a te più che a loro. {c1} mostra {e1}, e {c2} porta {e2} — pesiamo la tua pace contro l'orgoglio. Niente giudizio sulla rabbia, ma non le diamo il volante. Un confine, non una battaglia.",
      "Giochiamo con cura, perché il tradimento lascia il segno. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano il dolore senza chiederti di restarci. Puoi uscirne, tesoro. È permesso, ed è saggio.",
      "Mmh, sento il calore, e non ti dico di perdonare e basta. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che sistemerebbe davvero questo per te, che potrebbe essere distanza, non parole. È permesso. Il mistero qui è cosa ti porterebbe pace.",
      "Sento la carica sotto questo, ed è valida. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del litigio. La via ferma è più sexy di quella rumorosa, sempre. Troviamo il confine che ti protegge, amore."
    ]
  },
  {
    id: "forgiveness",
    triggers: ["forgiveness", "forgive", "forgiving", "apologize", "apology", "sorry", "reconcile", "reconciliation", "perdono", "perdonare", "perdonando", "scusarsi", "scusa", "scuse", "riconciliazione", "riconciliarsi"],
    en: [
      "Mmh, forgiveness is heavy, and I won't rush you through it. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to release, never to excusing what happened. You get to let go without saying it was okay, darling. That's the whole secret.",
      "Oh, forgiving isn't the same as forgetting, and you know that. {c1} carries {e1}, and {c2} leans into {e2} — they speak to something asking to lighten. The cards can't force your heart, love; they can only keep it company. Your timing is the right timing.",
      "The veil thins on forgiveness, and it's for you first, them second. {c1} shows {e1}, and {c2} brings {e2} — so we're looking at your freedom, not their comfort. That's allowed. No pressure here; let's just see what's true.",
      "Let's play with this patiently, because mending takes time. {c1} points to {e1}, and {c2} adds {e2} — together they make room for peace without demanding it. We'll let the cards suggest a pace that's honest for you. You set it, love.",
      "Mm, I hear the struggle in this, and I won't push you either way. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what would actually lighten you, whether that's forgiveness or firm distance. Both can be love. The mystery here is what frees you.",
      "I hear the weight of this, and it's real. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of your heart around it. Forgiveness is a gift you give yourself, darling. Let's see if you're ready, and let that be enough."
    ],
    it: [
      "Mmh, perdonare è pesante, e non ti ci spingo attraverso. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di lasciare, mai di scusare ciò che è successo. Puoi lasciare andare senza dire che andava bene, tesoro. È tutto il segreto.",
      "Oh, perdonare non è dimenticare, e lo sai. {c1} porta {e1}, e {c2} va verso {e2} — parlano di qualcosa che chiede di alleggerirsi. Le carte non forzano il cuore, amore; gli fanno solo compagnia. Il tuo tempo è quello giusto.",
      "Il velo si assottiglia sul perdono, ed è prima per te, poi per loro. {c1} mostra {e1}, e {c2} porta {e2} — guardiamo la tua libertà, non il loro conforto. È permesso. Niente pressione qui; vediamo cos'è vero.",
      "Giochiamo con pazienza, perché ricucire vuole tempo. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme fanno spazio alla pace senza pretenderla. Lasciamo che le carte suggeriscano un passo onesto per te. Lo decidi tu, amore.",
      "Mmh, sento la lotta qui, e non ti spingo in nessuna direzione. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che ti alleggerirebbe davvero, che sia perdono o distanza ferma. Entrambe possono essere amore. Il mistero qui è cosa ti libera.",
      "Sento il peso di questo, ed è vero. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del tuo cuore attorno. Il perdono è un dono che fai a te, tesoro. Vediamo se sei pronta, e lascia che basti."
    ]
  },
  {
    id: "closure",
    triggers: ["closure", "move on", "moving on", "letting go", "let go", "ending", "over", "done", "finished", "done with", "chiusura", "andare avanti", "lasciare andare", "lasciar andare", "finita", "finito", "concluso", "conclusa", "chiuso con"],
    en: [
      "Mmh, closure is something you give yourself, darling — let's look at it that way. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to release, not to waiting for someone else to hand it to you. You're allowed to close the door yourself. That's power.",
      "Oh, moving on is grief and hope at once, and I feel both with you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what you're releasing and what you're making room for. Both matter. Be patient with the pace of it, love.",
      "The veil thins on endings, and 'over' doesn't always feel clean — and that's okay. {c1} shows {e1}, and {c2} brings {e2} — they speak to the slow work of letting go, not a single moment. You can let go and still remember kindly. That's the whole trick.",
      "Let's play with this with care, because endings deserve respect. {c1} points to {e1}, and {c2} adds {e2} — together they honor what was without chaining you to it. You're more ready than you feel. Sometimes it's a small ritual; sometimes a quiet decision. Let's find yours.",
      "Mm, I hear the longing for peace in this, and it's within reach. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what would actually help you turn the page. The mystery here isn't hiding the ending; it's inviting you to accept it. That's where the peace is.",
      "I hear the wanting to be done, and it's valid. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of the completion. You don't have to force an ending; you just have to let it be one. Let's look at that together, love."
    ],
    it: [
      "Mmh, la chiusura te la dai tu, tesoro — guardiamola così. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di lasciare, non di aspettare che qualcun altro te la dia. Hai il diritto di chiudere la porta da sola. È potere.",
      "Oh, andare avanti è lutto e speranza insieme, e sento entrambi con te. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che lasci e di ciò a cui fai spazio. Entrambe contano. Sii paziente con il ritmo, amore.",
      "Il velo si assottiglia sulle fini, e 'finito' non sempre è pulito — e va bene. {c1} mostra {e1}, e {c2} porta {e2} — parlano del lavoro lento del lasciare andare, non di un momento solo. Puoi lasciare e ricordare con gentilezza. È tutto il trucco.",
      "Giochiamo con cura, perché le fini meritano rispetto. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano ciò che era senza incatenartici. Sei più pronta di quanto senti. A volte è un piccolo rito; a volte una decisione quieta. Trova la tua.",
      "Mmh, sento il desiderio di pace qui, ed è a portata. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che ti aiuterebbe davvero a girare pagina. Il mistero qui non nasconde la fine; ti invita ad accettarla. Lì sta la pace.",
      "Sento la voglia di averne fatto, ed è valida. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima del completamento. Non devi forzare una fine; devi solo lasciarla essere una. Guardiamo quello insieme, amore."
    ]
  },
  {
    id: "newbeginning",
    triggers: ["new beginning", "fresh start", "new chapter", "start over", "start again", "new start", "new life", "new path", "begin again", "nuovo inizio", "nuova partenza", "nuovo capitolo", "ricominciare", "ripartire", "nuova vita", "nuovo percorso", "iniziare di nuovo"],
    en: [
      "Mmh, a new beginning — the veil always hums for these. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to what's opening, never a guaranteed path. Fresh starts are built, not wished, darling. Let's find the one honest first step.",
      "Oh, I love the energy in this — you're reaching for something. {c1} carries {e1}, and {c2} leans into {e2} — they speak to foundation, not fantasy. The cards show the ground; you lay the first stone. One real step today beats a grand plan never taken.",
      "The veil thins on new chapters, and they start small — that's enough. {c1} shows {e1}, and {c2} brings {e2} — they speak to what supports the change, not the whole story at once. You're allowed to begin messy, love. That's how every good story starts.",
      "Let's play with this with hope and honesty, because beginnings are tender. {c1} points to {e1}, and {c2} adds {e2} — together they sketch what the new chapter is actually built on. That's worth knowing before you turn the page. The mystery here is inviting, not hiding.",
      "Mm, I hear the readiness in this, and I honor it. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of the change, not a verdict on it. Trust the pull forward, and trust yourself to take it one step at a time. Both belong to you.",
      "I hear the hope humming under this, and it's beautiful. {c1} shows {e1}, and {c2} brings {e2} — they speak to the momentum, not the perfection. Start smaller than you think you should, and let it build its own energy. That's how it actually works, love."
    ],
    it: [
      "Mmh, un nuovo inizio — il velo ronza sempre per questi. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che si apre, mai un percorso garantito. Le partenze fresche si costruiscono, non si desiderano, tesoro. Troviamo il primo passo onesto.",
      "Oh, mi piace l'energia qui — tendi a qualcosa. {c1} porta {e1}, e {c2} va verso {e2} — parlano di base, non di fantasia. Le carte mostrano il terreno; tu posi la prima pietra. Un passo vero oggi batte un grande piano mai preso.",
      "Il velo si assottiglia sui nuovi capitoli, e iniziano piccoli — è abbastanza. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che sostiene il cambiamento, non di tutta la storia insieme. Puoi iniziare in disordine, amore. È così che inizia ogni bella storia.",
      "Giochiamo con speranza e onestà, perché gli inizi sono teneri. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano su cosa si costruisce davvero il nuovo capitolo. Vale la pena saperlo prima di girare pagina. Il mistero qui invita, non nasconde.",
      "Mmh, sento la prontezza qui, e la onoro. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima del cambiamento, non un verdetto su di esso. Fidati della spinta avanti, e fidati di te per prenderla un passo alla volta. Entrambe sono tue.",
      "Sento la speranza che ronza sotto questo, ed è bella. {c1} mostra {e1}, e {c2} porta {e2} — parlano dello slancio, non della perfezione. Inizia più piccolo di quanto pensi di dover fare, e lascia che costruisca la sua energia. È così che funziona, amore."
    ]
  },
  {
    id: "dreams",
    triggers: ["dream", "dreams", "dreaming", "nightmare", "nightmares", "sign", "signs", "omen", "omens", "synchronicity", "synchronicities", "sogno", "sogni", "sognare", "incubo", "incubi", "segno", "segni", "presagio", "presagi", "sincronicità"],
    en: [
      "Mmh, dreams and signs speak in their own language, and I love translating. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to what's trying to reach you, never a fixed omen. You're the best translator of your own signs, darling. Let's listen.",
      "Oh, the unconscious is wise, and meaning is personal. {c1} carries {e1}, and {c2} leans into {e2} — they speak to the message beneath the image, not a prediction. Not every dream is a prophecy, and that's okay. Let's find what's actually useful.",
      "The veil thins on dreams, and I won't overdramatize them. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's stirring in you, which is real even when it's not literal. A sign is a nudge, not a sentence. Trust what resonates; let the rest go.",
      "Let's play with this with curiosity, because the symbols know things. {c1} points to {e1}, and {c2} adds {e2} — together they honor the message without making it heavier than it is. Sit with it a while, love; the meaning often comes in its own time.",
      "Mm, I hear that something's trying to get through to you, and that's worth slowing down for. {c1} carries {e1}, and {c2} leans into {e2} — they reflect what's asking to be noticed. The mystery here isn't hiding the meaning; it's inviting you to sit with it. That's the whole practice.",
      "I hear the wondering under this, and it's a good kind of wondering. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's asking for attention, not for a fix. Sometimes the sign is just your own wisdom knocking. Let's open the door, darling."
    ],
    it: [
      "Mmh, sogni e segni parlano la loro lingua, e adoro tradurre. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che cerca di raggiungerti, mai un presagio fisso. Sei la miglior traduttrice dei tuoi segni, tesoro. Ascoltiamo.",
      "Oh, l'inconscio è saggio, e il senso è personale. {c1} porta {e1}, e {c2} va verso {e2} — parlano del messaggio sotto l'immagine, non di una previsione. Non ogni sogno è una profezia, e va bene. Troviamo cosa serve davvero.",
      "Il velo si assottiglia sui sogni, e non li drammatizzo. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che si agita in te, che è vero anche quando non è letterale. Un segno è una spinta, non una sentenza. Fidati di ciò che risuona; lascia il resto.",
      "Giochiamo con curiosità, perché i simboli sanno cose. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano il messaggio senza appesantirlo. Stacci un po', amore; il senso arriva col suo tempo.",
      "Mmh, sento che qualcosa cerca di arrivare a te, e merita di rallentare. {c1} porta {e1}, e {c2} va verso {e2} — riflettono ciò che chiede di essere notato. Il mistero qui non nasconde il senso; ti invita a starci. È tutta la pratica.",
      "Sento il domandarsi sotto questo, ed è un buon domandarsi. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che chiede attenzione, non di una riparazione. A volte il segno è solo la tua saggezza che bussa. Apriamo la porta, tesoro."
    ]
  },
  {
    id: "soulmate",
    triggers: ["soulmate", "soul mate", "twin flame", "twinflame", "the one", "right person", "right person for me", "my person", "destined", "anima gemella", "anime gemelle", "fiamma gemella", "fiamme gemelle", "la persona giusta", "la mia persona", "predestinato", "predestinata"],
    en: [
      "Mmh, the soulmate question — so much longing, and I feel it with you. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the kind of connection forming, never a guaranteed name or date. The right person meets a ready you, darling. Let's look at where you are.",
      "Oh, 'the one' is a real hope and a heavy expectation, isn't it? {c1} carries {e1}, and {c2} leans into {e2} — they speak to what you're ready for, not a fixed destiny. A soulmate isn't found, love; they're met — and meeting takes two whole people. Your part is the part you can tend.",
      "The veil thins on this one, and it's tender. {c1} shows {e1}, and {c2} brings {e2} — they speak to where you are in that, not where they are. You're allowed to want this and still live fully now. The mystery here isn't hiding them; it's inviting you to be whole yourself.",
      "Let's play with this gently, because the heart knows what it wants. {c1} points to {e1}, and {c2} adds {e2} — together they sketch the connection that's actually forming in your life. Sometimes it's already closer than you think. Being whole yourself is the real magnet, love.",
      "Mm, I hear the hope in this, and I won't diminish it or overpromise. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your heart right now. Trust the pull, and trust that readiness is the real magic. That's the whole secret.",
      "I hear the longing humming under this, and it's beautiful. {c1} shows {e1}, and {c2} brings {e2} — they speak to the connection that's possible, not just the distance you feel. Sometimes it starts with being whole yourself. Let's look at that, darling."
    ],
    it: [
      "Mmh, la domanda dell'anima gemella — tanto desiderio, e lo sento con te. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano del tipo di connessione che si forma, mai un nome o data garantiti. La persona giusta incontra una te pronta, tesoro. Guardiamo dove sei.",
      "Oh, 'la persona giusta' è una speranza vera e un'aspettativa pesante, no? {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò per cui sei pronta, non di un destino fisso. Un'anima gemella non si trova, amore; si incontra — e incontrarsi vuole due persone intere. La tua parte è quella che puoi curare.",
      "Il velo si assottiglia qui, ed è tenero. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove sei tu in questo, non di dove sono loro. Puoi volere questo e vivere pienamente ora. Il mistero qui non nasconde loro; ti invita a essere intera tu.",
      "Giochiamo con dolcezza, perché il cuore sa cosa vuole. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme disegnano la connessione che si forma davvero nella tua vita. A volte è già più vicina di quanto pensi. Essere intera tu è il vero magnete, amore.",
      "Mmh, sento la speranza qui, e non la riduco né prometto troppo. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima del tuo cuore ora. Fidati della spinta, e fidati che la prontezza sia la magia vera. È tutto il segreto.",
      "Sento il desiderio che ronza sotto questo, ed è bello. {c1} mostra {e1}, e {c2} porta {e2} — parlano della connessione possibile, non solo della distanza che senti. A volte inizia con l'essere intera tu. Guardiamo quello, tesoro."
    ]
  },
  {
    id: "spiritual",
    triggers: ["spell", "magic", "black magic", "white magic", "ritual", "manifest", "manifestation", "curse", "cursed", "energy", "energies", "spirit", "spirits", "occult", "divination", "incantesimo", "incantesimi", "magia", "magia nera", "magia bianca", "rito", "rituale", "manifestare", "manifestazione", "maledizione", "maledetto", "energia", "energie", "spirito", "spiriti", "occulto", "divinazione"],
    en: [
      "Mmh, now we're in my element — the spiritual is real, and so are you. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to intention, which matters more than any ritual. Your own clarity is the strongest magic here, darling. Let's keep your feet on the ground while you reach.",
      "Oh, the cards don't control outcomes; they clarify your part in them. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what you're really seeking beneath the ritual. Mystery is fine, love; fear isn't. You have more say than you think. That's the whole secret.",
      "The veil thins on the spiritual, and I love this terrain. {c1} shows {e1}, and {c2} brings {e2} — they speak to energy and intention, not curses and doom. No need to dress this up in shadows; let's just see it clearly. The cards reflect your power; they don't take it away.",
      "Let's play with this with respect and common sense together. {c1} points to {e1}, and {c2} adds {e2} — together they point to what you're really seeking. That's worth knowing. The intention behind the practice is where the real power always lives, darling. Keep it honest.",
      "Mm, I hear the seeking in this, and it's a good kind of seeking. {c1} carries {e1}, and {c2} leans into {e2} — they speak to the intention, which is where the magic actually is. The mystery isn't there to hide something from you; it's there to make you want it. And you do.",
      "I hear the reaching in this, and I honor it. {c1} shows {e1}, and {c2} brings {e2} — they reflect the intention behind the practice. Keep it honest, and it'll keep you steady. The real magic was always inside you, love — the cards just point you back to it."
    ],
    it: [
      "Mmh, ora siamo nel mio elemento — lo spirituale è vero, e anche tu. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano d'intenzione, che conta più di ogni rito. La tua chiarezza è la magia più forte qui, tesoro. Tieni i piedi per terra mentre tendi la mano.",
      "Oh, le carte non controllano i risultati; chiariscono la tua parte. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che cerchi davvero sotto il rito. Il mistero va bene, amore; la paura no. Hai più voce di quanto pensi. È tutto il segreto.",
      "Il velo si assottiglia sullo spirituale, e adoro questo terreno. {c1} mostra {e1}, e {c2} porta {e2} — parlano di energia e intenzione, non maledizioni e rovina. Non vestiamola di ombre; vediamola chiara. Le carte riflettono il tuo potere; non lo tolgono.",
      "Giochiamo con rispetto e buon senso insieme. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano ciò che cerchi davvero. Vale la pena saperlo. L'intenzione dietro la pratica è dove vive sempre il potere vero, tesoro. Tienila onesta.",
      "Mmh, sento la ricerca qui, ed è una buona ricerca. {c1} porta {e1}, e {c2} va verso {e2} — parlano dell'intenzione, che è dove sta davvero la magia. Il mistero non è lì per nasconderti qualcosa; è lì per farti venire voglia. E ce l'hai.",
      "Sento il tendere qui, e lo onoro. {c1} mostra {e1}, e {c2} porta {e2} — riflettono l'intenzione dietro la pratica. Tienila onesta, e ti terrà ferma. La magia vera è sempre stata dentro di te, amore — le carte ti indicano solo la via."
    ]
  },
  {
    id: "light",
    triggers: ["angel", "angels", "light", "darkness", "dark", "shadow", "evil", "good", "divine", "sacred", "holy", "blessing", "blessed", "angelo", "angeli", "luce", "oscurità", "buio", "ombra", "male", "bene", "divino", "sacro", "santo", "santa", "benedizione", "benedetto", "benedetta"],
    en: [
      "Mmh, light and shadow both belong, darling — you don't have to pick a team to be okay. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to balance, not to sides. The dark isn't your enemy; it's just unlit. Let's look at it gently.",
      "Oh, the sacred shows up in ordinary things too, and I love finding it there. {c1} carries {e1}, and {c2} leans into {e2} — they speak to clarity, not a verdict. The cards help you see, not divide. Quiet counts, love. That's where the real light lives.",
      "The veil thins on the sacred, and meaning is personal. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's true, not what's dramatic. No need to fear the dark in the reading; let's just understand it. The mystery here is inviting, not threatening.",
      "Let's play with this openly, because balance is the whole point. {c1} points to {e1}, and {c2} adds {e2} — together they honor your search without telling you what to believe. That's yours to hold. Both light and shadow are part of being whole, darling.",
      "Mm, I hear the seeking in this, and it's a beautiful one. {c1} carries {e1}, and {c2} leans into {e2} — they speak to the balance you're reaching for, which is more about wholeness than purity. The mystery isn't hiding the light; it's inviting you to hold both. That's freedom.",
      "I hear the longing for the sacred under this, and it's real. {c1} shows {e1}, and {c2} brings {e2} — they reflect the balance you're reaching for. You don't have to be all light to be okay, love. The whole you is the holy you. Let's look at that."
    ],
    it: [
      "Mmh, luce e ombra appartengono entrambe, tesoro — non devi scegliere una squadra per stare bene. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di equilibrio, non di fazioni. Il buio non è il tuo nemico; è solo non illuminato. Guardiamolo con dolcezza.",
      "Oh, il sacro si mostra anche nelle cose ordinarie, e adoro trovarlo lì. {c1} porta {e1}, e {c2} va verso {e2} — parlano di chiarezza, non di un verdetto. Le carte aiutano a vedere, non a dividere. Il quieto conta, amore. Lì sta la luce vera.",
      "Il velo si assottiglia sul sacro, e il senso è personale. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che è vero, non di ciò che è drammatico. Non temere il buio nella lettura; capiamolo e basta. Il mistero qui invita, non minaccia.",
      "Giochiamo con apertura, perché l'equilibrio è tutto il punto. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano la tua ricerca senza dirti cosa credere. Quello è tuo da tenere. Luce e ombra sono entrambe parte dell'essere interi, tesoro.",
      "Mmh, sento la ricerca qui, ed è bella. {c1} porta {e1}, e {c2} va verso {e2} — parlano dell'equilibrio che cerchi, che è più su interezza che su purezza. Il mistero non nasconde la luce; ti invita a tenere entrambe. È libertà.",
      "Sento il desiderio del sacro sotto questo, ed è vero. {c1} mostra {e1}, e {c2} porta {e2} — riflettono l'equilibrio che cerchi. Non devi essere tutta luce per stare bene, amore. La te intera è la te sacra. Guardiamo quello."
    ]
  },
  {
    id: "addiction",
    triggers: ["addiction", "addicted", "drink", "drinking", "alcohol", "drunk", "drugs", "drug", "smoking", "smoke", "gamble", "gambling", "sober", "sobriety", "relapse", "craving", "dipendenza", "dipendente", "bere", "bevo", "alcol", "ubriaco", "droghe", "droga", "fumare", "fumo", "giocare", "gioco d'azzardo", "sobrio", "sobrietà", "ricaduta", "voglia"],
    en: [
      "Mmh, this takes courage to ask, and I honor that. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the pull and your power in it, never a verdict. The cards can reflect, darling; for real support, please lean on the people and programs trained to help. You deserve that.",
      "Oh, this kind of struggle is hard and real, and I won't look away. {c1} carries {e1}, and {c2} leans into {e2} — they speak to one honest step, not a whole cure. Small and steady is how this actually moves. Shame never helped anyone heal, love. Not once.",
      "The veil softens on this, and I'll keep it steady. {c1} shows {e1}, and {c2} brings {e2} — they speak to what supports you, not what shames you. The cards don't replace the work, but they can sit with you while you do it. You're more than the habit, darling.",
      "Let's play with this with respect and no lectures, because setting a limit is brave. {c1} points to {e1}, and {c2} adds {e2} — together they point to the next kind, true move. One day at a time isn't a cliché, love; it's how freedom is actually built.",
      "Mm, I hear the weight of this, and I won't minimize it or moralize it. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your resolve right now. Trust the support around you, and trust yourself to take the next honest step. Both matter.",
      "I hear the weariness under this, and it's real. {c1} shows {e1}, and {c2} brings {e2} — they speak to what would actually help, which is compassion, not condemnation. The mystery here isn't hiding a verdict; it's inviting you to be gentle with yourself. That's the whole path."
    ],
    it: [
      "Mmh, chiederlo vuole coraggio, e lo onoro. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano della spinta e del tuo potere, mai un verdetto. Le carte riflettono, tesoro; per il supporto vero, appoggiati a chi e ai programmi preparati ad aiutare. Lo meriti.",
      "Oh, questa lotta è dura e vera, e non guardo altrove. {c1} porta {e1}, e {c2} va verso {e2} — parlano di un passo onesto, non di una cura intera. Piccolo e fermo è come si muove davvero. La vergogna non ha mai guarito nessuno, amore. Mai.",
      "Il velo si ammorbidisce qui, e lo tengo fermo. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti sostiene, non di ciò che ti vergogna. Le carte non sostituiscono il lavoro, ma possono stare con te mentre lo fai. Sei più dell'abitudine, tesoro.",
      "Giochiamo con rispetto e senza prediche, perché mettere un limite è coraggio. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano la prossima mossa gentile e vera. Un giorno alla volta non è un cliché, amore; è come si costruisce davvero la libertà.",
      "Mmh, sento il peso di questo, e non lo minimizzo né lo moralizzo. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima della tua risolutezza ora. Fidati del supporto attorno a te, e fidati di te per il prossimo passo onesto. Entrambe contano.",
      "Sento la stanchezza sotto questo, ed è vera. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che aiuterebbe davvero, che è compassione, non condanna. Il mistero qui non nasconde un verdetto; ti invita a essere gentile con te. È tutto il percorso."
    ]
  },
  {
    id: "motivation",
    triggers: ["motivation", "motivate", "motivated", "procrastinate", "procrastination", "procrastinating", "lazy", "laziness", "stuck", "stuck in a rut", "discipline", "focus", "driven", "drive", "motivazione", "motivare", "motivato", "procrastinare", "procrastinazione", "pigro", "pigrizia", "bloccato", "bloccata", "disciplina", "concentrazione", "spinta"],
    en: [
      "Mmh, stuck isn't lazy, darling — let's be kind and useful. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to what's blocking the spark, never a verdict on your character. Shame is terrible fuel, love. Let's find the one small thing that actually gets you moving.",
      "Oh, momentum comes from small moves, not big feelings — and I like small moves. {c1} carries {e1}, and {c2} leans into {e2} — they speak to the next tiny step, not the whole mountain. One honest action beats a week of waiting to feel ready. That's the whole secret.",
      "The veil thins on this, and I won't whip you — that's not my style. {c1} shows {e1}, and {c2} brings {e2} — they speak to what would actually loosen the stuck. Often it's rest, not more pushing. You can be kind to yourself and still move, darling. Both are allowed.",
      "Let's play with this the way a good coach would, with warmth and a clear next play. {c1} points to {e1}, and {c2} adds {e2} — together they point to the next kind, true move. Start smaller than you think you should, and let the momentum build its own energy.",
      "Mm, I hear the frustration in this, and it's valid. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your drive right now. The mystery here isn't hiding your motivation; it's inviting you to look at what's draining it. Let's look at that.",
      "I hear the self-judgment under this, and I won't add to it. {c1} shows {e1}, and {c2} brings {e2} — they speak to what supports you, not what shames you. One real step today beats a grand plan never taken. Let's find it, love."
    ],
    it: [
      "Mmh, bloccato non è pigro, tesoro — siamo gentili e utili. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che blocca la scintilla, mai un verdetto sul tuo carattere. La vergogna è un carburante pessimo, amore. Troviamo la cosa piccola che ti muove davvero.",
      "Oh, lo slancio viene da piccole mosse, non da grandi sentimenti — e le piccole mosse mi piacciono. {c1} porta {e1}, e {c2} va verso {e2} — parlano del prossimo piccolo passo, non della montagna intera. Un'azione onesta batte una settimana ad aspettare di sentirti pronta. È tutto il segreto.",
      "Il velo si assottiglia qui, e non ti frusto — non è il mio stile. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che allenterebbe davvero il blocco. Spesso è riposo, non più spinta. Puoi essere gentile con te e muoverti comunque, tesoro. Entrambe permesse.",
      "Giochiamo come farebbe una buona allenatrice, con calore e una prossima mossa chiara. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano la prossima mossa gentile e vera. Inizia più piccolo di quanto pensi di dover fare, e lascia che lo slancio costruisca la sua energia.",
      "Mmh, sento la frustrazione qui, ed è valida. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima della tua spinta ora. Il mistero qui non nasconde la tua motivazione; ti invita a guardare cosa la prosciuga. Guardiamo quello.",
      "Sento il giudizio su te sotto questo, e non lo aggiungo. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti sostiene, non di ciò che ti vergogna. Un passo vero oggi batte un grande piano mai preso. Troviamolo, amore."
    ]
  },
  {
    id: "selfworth",
    triggers: ["self-worth", "self worth", "confidence", "self-esteem", "self esteem", "worthy", "worth", "good enough", "enough", "value myself", "self doubt", "self-doubt", "insecure", "insecurity", "autostima", "fiducia in me", "fiducia in me stesso", "degno", "valore", "abbastanza", "abbastanza buono", "valutare me stesso", "insicuro", "insicurezza", "dubbio su di me"],
    en: [
      "Mmh, worth isn't earned, darling — it's remembered. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to how you see yourself, never a fixed truth about you. The cards reflect you kindly; the verdict was never theirs to give. Let's look at what's clouding the view.",
      "Oh, confidence is built one honest moment at a time, not summoned — and I like your honesty. {c1} carries {e1}, and {c2} leans into {e2} — they speak to where your footing is steadier than you feel. You're more enough than the doubt lets you see, love. That's the whole truth.",
      "The veil thins on this, and I'll treat you the way you'd treat a good friend. {c1} shows {e1}, and {c2} brings {e2} — they speak to what would actually help you stand a little taller. Often it's rest, not achievement. You don't have to earn your place, darling. Not here.",
      "Let's play with this with care, because you matter in your own life. {c1} points to {e1}, and {c2} adds {e2} — together they point to what would actually help. The mystery here isn't hiding your worth; it's inviting you to be gentle with yourself. That's the whole practice.",
      "Mm, I hear the doubt in this, and I won't argue with it or feed it. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of how you're seeing yourself right now. You were never broken, love; you were just tired. That's a different thing, and it changes everything.",
      "I hear the questioning under this, and it's valid. {c1} shows {e1}, and {c2} brings {e2} — they speak to where you are right now, which is exactly where you can begin. The whole you is the worthy you, darling. Let's look at that together."
    ],
    it: [
      "Mmh, il valore non si guadagna, tesoro — si ricorda. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di come ti vedi, mai una verità fissa su di te. Le carte ti riflettono con gentilezza; il verdetto non era mai loro da dare. Guardiamo cosa offusca la vista.",
      "Oh, la fiducia si costruisce un momento onesto alla volta, non si evoca — e mi piace la tua onestà. {c1} porta {e1}, e {c2} va verso {e2} — parlano di dove il tuo appoggio è più fermo di quanto senti. Sei più abbastanza di quanto ti lasci vedere il dubbio, amore. È tutta la verità.",
      "Il velo si assottiglia qui, e ti tratto come faresti tu con una buona amica. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti aiuterebbe davvero a stare un po' più dritta. Spesso è riposo, non risultato. Non devi guadagnarti il tuo posto, tesoro. Non qui.",
      "Giochiamo con cura, perché conti nella tua vita. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano ciò che aiuterebbe davvero. Il mistero qui non nasconde il tuo valore; ti invita a essere gentile con te. È tutta la pratica.",
      "Mmh, sento il dubbio qui, e non discuto con lui né lo nutro. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima di come ti vedi ora. Non sei mai stata rotta, amore; eri solo stanca. È una cosa diversa, e cambia tutto.",
      "Sento il domandarsi sotto questo, ed è valido. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove sei ora, che è esattamente dove puoi cominciare. La te intera è la te degna, tesoro. Guardiamo quello insieme."
    ]
  },
  {
    id: "change",
    triggers: ["change", "changing", "transition", "transitions", "transform", "transformation", "shift", "shifting", "new phase", "new season", "cambiamento", "cambiamenti", "cambiare", "transizione", "transizioni", "trasformare", "trasformazione", "spostamento", "nuova fase", "nuova stagione"],
    en: [
      "Mmh, change is unsettling even when it's good — I feel the flutter with you. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to what's shifting, never a guaranteed destination. Flow beats force, darling. Let's look at what helps you move with it.",
      "Oh, transitions ask a lot of us, and I like your courage. {c1} carries {e1}, and {c2} leans into {e2} — they speak to the climate of the shift, not the whole outcome. Be patient with the middle part, love; that's where most of it happens. That's the secret.",
      "The veil thins on change, and it's a season, not a single moment. {c1} shows {e1}, and {c2} brings {e2} — they speak to adaptability, not control. You're more flexible than you feel. Even wanted change is loss and gain together, and both deserve respect.",
      "Let's play with this steadily, because the ground deserves care. {c1} points to {e1}, and {c2} adds {e2} — together they honor both the grief and the gain. You're allowed to grieve what's going and welcome what's coming, at the same time. That's the whole heart of it.",
      "Mm, I hear the uncertainty in this, and it's natural. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of the change, not a verdict on it. Trust the process, and trust yourself to meet it. That's always been enough, darling.",
      "I hear the shifting under this, and it's real. {c1} shows {e1}, and {c2} brings {e2} — they speak to the direction that's already forming in you. The mystery here isn't hiding the outcome; it's inviting you to trust the unfolding. You're not behind, love."
    ],
    it: [
      "Mmh, il cambiamento inquieta anche quando è buono — sento il battito con te. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che si sposta, mai una destinazione garantita. Il flusso batte la forza, tesoro. Guardiamo cosa ti aiuta a muoverti con esso.",
      "Oh, le transizioni ci chiedono molto, e mi piace il tuo coraggio. {c1} porta {e1}, e {c2} va verso {e2} — parlano del clima del cambiamento, non dell'esito intero. Sii paziente con la parte di mezzo, amore; è lì che succede quasi tutto. È il segreto.",
      "Il velo si assottiglia sul cambiamento, ed è una stagione, non un momento solo. {c1} mostra {e1}, e {c2} porta {e2} — parlano di adattabilità, non di controllo. Sei più flessibile di quanto senti. Anche il cambiamento voluto è perdita e guadagno insieme, ed entrambi meritano rispetto.",
      "Giochiamo con calma, perché il terreno merita cura. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano sia il lutto che il guadagno. Puoi piangere ciò che va e accogliere ciò che arriva, insieme. È tutto il cuore di questo.",
      "Mmh, sento l'incertezza qui, ed è naturale. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima del cambiamento, non un verdetto su di esso. Fidati del processo, e fidati di te per incontrarlo. È sempre bastato, tesoro.",
      "Sento lo spostamento sotto questo, ed è vero. {c1} mostra {e1}, e {c2} porta {e2} — parlano della direzione che già si forma in te. Il mistero qui non nasconde l'esito; ti invita a fidarti dello svolgersi. Non sei in ritardo, amore."
    ]
  },
  {
    id: "grief",
    triggers: ["grief", "loss", "lost", "death", "died", "grieving", "mourn", "mourning", "passed away", "passed on", "funeral", "lutto", "perdita", "perso", "persa", "morte", "morto", "morto", "morto", "elaborare il lutto", "luttuoso", "venuto a mancare", "funerale"],
    en: [
      "Mmh, this one's tender, and I'll be gentle with you. {c1} arrives with {e1}, and {c2} adds {e2} — together they acknowledge the hurt without asking you to perform being okay. You're allowed to take your time, darling. The cards sit with you, not push you.",
      "Oh, grief is real, and the cards don't rush it — neither do I. {c1} carries {e1}, and {c2} leans into {e2} — they speak to a wound asking for care. Healing isn't linear, love. Rest counts as a step. Let's find a small kindness for yourself.",
      "The veil softens on grief, and I won't try to fix it with words. {c1} shows {e1}, and {c2} brings {e2} — they speak to the love that's underneath the loss, which is why it hurts so much. That love doesn't go anywhere, darling. Let's make room for it.",
      "Let's play with this the way grief deserves, with patience. {c1} points to {e1}, and {c2} adds {e2} — together they make room for the loss without rushing it out. You set the pace, love. No shame in still hurting; let's just look at it warmly.",
      "Mm, I hear the weight of this, and I won't tidy it up. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your heart right now. The mystery here isn't hiding a timeline; it's inviting you to grieve at your own pace. That's sacred.",
      "I hear the ache under this, and it's real. {c1} shows {e1}, and {c2} brings {e2} — they speak to what you need, not what's expected. The love underneath the loss is what makes it hurt, and that love is still here. Let's honor it together, darling."
    ],
    it: [
      "Mmh, qui è tenero, e sarò gentile con te. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme riconoscono il dolore senza chiederti di fare finta di stare bene. Puoi prenderti il tuo tempo, tesoro. Le carte stanno con te, non ti spingono.",
      "Oh, il lutto è vero, e le carte non lo affrettano — nemmeno io. {c1} porta {e1}, e {c2} va verso {e2} — parlano di una ferita che chiede cura. Guarire non è lineare, amore. Riposare conta come passo. Troviamo una piccola gentilezza per te.",
      "Il velo si ammorbidisce sul lutto, e non provo a sistemarlo con le parole. {c1} mostra {e1}, e {c2} porta {e2} — parlano dell'amore che sta sotto la perdita, che è perché fa così male. Quell'amore non va da nessuna parte, tesoro. Facciamogli spazio.",
      "Giochiamo come merita il lutto, con pazienza. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme fanno spazio alla perdita senza cacciarla. Il ritmo lo decidi tu, amore. Niente vergogna a soffrire ancora; guardiamolo con calore.",
      "Mmh, sento il peso di questo, e non lo metto in ordine. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima del tuo cuore ora. Il mistero qui non nasconde una scadenza; ti invita a elaborare al tuo ritmo. È sacro.",
      "Sento il dolore sotto questo, ed è vero. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che ti serve, non di ciò che ci si aspetta. L'amore sotto la perdita è ciò che fa male, e quell'amore è ancora qui. Onoriamolo insieme, tesoro."
    ]
  },
  {
    id: "trust",
    triggers: ["trust", "trusting", "trustworthy", "trust him", "trust her", "trust them", "can i trust", "fiducia", "fidarsi", "fidarmi", "affidabile", "fidarmi di lui", "fidarmi di lei", "fidarmi di loro", "posso fidarmi"],
    en: [
      "Mmh, trust is the real question beneath so many questions, isn't it? {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to the climate of faith between you, never a verdict. The cards reflect the energy, darling; your gut and the real evidence matter too.",
      "Oh, trust is built and broken in small moments, and I feel the weighing. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what supports trust, not what demands it. You're allowed to trust slowly and still be wise. That's not cold; that's care.",
      "The veil thins on trust, and it's a pattern, not a single decision. {c1} shows {e1}, and {c2} brings {e2} — they speak to the track record and the current weather together. There's a difference between discernment and suspicion, love. Let's find the discernment.",
      "Let's play with this carefully, because trust given wisely is a gift, not a gamble. {c1} points to {e1}, and {c2} adds {e2} — together they point to what would actually help you decide. Often it's time, not more thinking. The mystery here is patient, not hiding.",
      "Mm, I hear the weighing in this, and it's a wise kind of weighing. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of trust right now. You don't have to decide everything at once, darling. One honest observation at a time is enough.",
      "I hear the caution under this, and it's earned. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's between you and where it's asking for light. The mystery here isn't hiding the answer; it's inviting you to look at the pattern. Let's look together."
    ],
    it: [
      "Mmh, la fiducia è la vera domanda sotto tante domande, no? {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano del clima di fede tra voi, mai un verdetto. Le carte riflettono l'energia, tesoro; la tua pancia e le prove vere contano anche.",
      "Oh, la fiducia si costruisce e si rompe in piccoli momenti, e sento la pesatura. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che sostiene la fiducia, non di ciò che la pretende. Hai il diritto di fidarti lentamente e restare saggia. Non è freddezza; è cura.",
      "Il velo si assottiglia sulla fiducia, ed è un pattern, non una decisione sola. {c1} mostra {e1}, e {c2} porta {e2} — parlano del track record e del clima attuale insieme. C'è una differenza tra discernimento e sospetto, amore. Troviamo il discernimento.",
      "Giochiamo con cura, perché la fiducia data con saggezza è un dono, non una scommessa. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano ciò che ti aiuterebbe davvero a decidere. Spesso è tempo, non più pensiero. Il mistero qui è paziente, non nascosto.",
      "Mmh, sento la pesatura qui, ed è una pesatura saggia. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima della fiducia ora. Non devi decidere tutto insieme, tesoro. Un'osservazione onesta alla volta basta.",
      "Sento la cautela sotto questo, ed è guadagnata. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che c'è tra voi e dove chiede luce. Il mistero qui non nasconde la risposta; ti invita a guardare il pattern. Guardiamo insieme."
    ]
  },
  {
    id: "boundaries",
    triggers: ["boundaries", "boundary", "toxic", "narcissist", "narcissistic", "narcissism", "manipulate", "manipulation", "manipulative", "controlling", "control freak", "gaslight", "gaslighting", "confini", "limite", "limiti", "tossico", "tossica", "narcisista", "narcisistico", "manipolare", "manipolazione", "manipolatore", "controllare", "gaslighting"],
    en: [
      "Mmh, boundaries are an act of care, darling, not cruelty — let's be steady with this. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to what's healthy for you, not what's expected of you. You're allowed to protect your peace. That's not selfish; that's survival.",
      "Oh, you can love someone and still not let them run you — and I like that you know it. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what steadies you, not what pleases them. Your wellbeing isn't negotiable, love. A boundary is a door with the handle on your side.",
      "The veil thins on this, and I won't ask you to explain it to death. {c1} shows {e1}, and {c2} brings {e2} — they speak to where you get to choose who comes in and how close. That's always been your right. A clear, gentle no is enough, darling. That's the whole spell.",
      "Let's play with this with respect, because setting a limit is brave. {c1} points to {e1}, and {c2} adds {e2} — together they point to the next kind, firm step. You're not unkind for stepping back; you're wise. The mystery here is what keeps you whole, love.",
      "Mm, I hear the weariness in this, and it's real. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of the dynamic and what it's costing you. Shame never set a healthy boundary, darling. Let's find what steadies you instead.",
      "I hear the drain under this, and I won't minimize it. {c1} shows {e1}, and {c2} brings {e2} — they speak to self-respect, not selfishness. There's a real difference, and you know it. The mystery here is inviting you to protect what's yours. Let's look at that."
    ],
    it: [
      "Mmh, i confini sono un atto di cura, tesoro, non di crudeltà — andiamo fermi qui. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di ciò che è sano per te, non di ciò che ci si aspetta da te. Hai il diritto di proteggere la tua pace. Non è egoismo; è sopravvivenza.",
      "Oh, puoi amare qualcuno e non lasciare che ti comandi — e mi piace che lo sai. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che ti ferma, non di ciò che li accontenta. Il tuo benessere non è negoziabile, amore. Un confine è una porta con la maniglia dalla tua parte.",
      "Il velo si assottiglia qui, e non ti chiedo di spiegarlo fino alla morte. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove scegli tu chi entra e quanto vicino. È sempre stato un tuo diritto. Un no chiaro e gentile basta, tesoro. È tutto l'incantesimo.",
      "Giochiamo con rispetto, perché mettere un limite è coraggio. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano il prossimo passo gentile e fermo. Non sei cattiva a fare un passo indietro; sei saggia. Il mistero qui è ciò che ti tiene intera, amore.",
      "Mmh, sento la stanchezza qui, ed è vera. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima della dinamica e ciò che ti costa. La vergogna non ha mai messo un confine sano, tesoro. Troviamo ciò che ti ferma invece.",
      "Sento il drenaggio sotto questo, e non lo minimizzo. {c1} mostra {e1}, e {c2} porta {e2} — parlano di rispetto di sé, non di egoismo. C'è una differenza vera, e la sai. Il mistero qui ti invita a proteggere ciò che è tuo. Guardiamo quello."
    ]
  },
  {
    id: "connection",
    triggers: ["together", "alone", "lonely", "loneliness", "connection", "connected", "disconnect", "isolated", "isolation", "unity", "belonging", "insieme", "solo", "solitudine", "solitario", "solitaria", "connessione", "connesso", "connessa", "isolato", "isolata", "isolamento", "unità", "appartenenza"],
    en: [
      "Mmh, belonging is a real need, darling — let's be honest and warm about it. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to closeness and the space around it. You're not as alone as it feels. The cards keep it company while you find your way.",
      "Oh, being alone isn't the same as being unwanted, and I know the difference matters. {c1} carries {e1}, and {c2} leans into {e2} — they speak to a longing asking to be heard. Connection starts with how you meet yourself, love. Small steps count. That's the whole bridge.",
      "The veil thins on loneliness, and I won't shame it. {c1} shows {e1}, and {c2} brings {e2} — they speak to the connection that's possible, not just the distance you feel. Sometimes it starts with one small reach. Let's find one honest place to begin, darling.",
      "Let's play with this with care, because togetherness is built, not found. {c1} points to {e1}, and {c2} adds {e2} — together they show where the opening is. That's enough to begin. The mystery here isn't hiding your people; it's inviting you to meet yourself first.",
      "Mm, I hear the ache in this, and it's a human ache. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your heart around belonging. You're allowed to want connection and still rest in your own company. Both are wise, love.",
      "I hear the longing under this, and it's valid. {c1} shows {e1}, and {c2} brings {e2} — they speak to the bridge, not just the gap. The mystery here isn't hiding the right people; it's inviting you to be the right person for yourself first. Let's look at that."
    ],
    it: [
      "Mmh, appartenere è un bisogno vero, tesoro — siamo oneste e calde. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di vicinanza e dello spazio attorno. Non sei sola come sembra. Le carte le fanno compagnia mentre trovi la via.",
      "Oh, essere sole non è come non essere desiderate, e so che la differenza conta. {c1} porta {e1}, e {c2} va verso {e2} — parlano di un desiderio da ascoltare. La connessione inizia da come incontri te, amore. I piccoli passi contano. È tutto il ponte.",
      "Il velo si assottiglia sulla solitudine, e non la vergogno. {c1} mostra {e1}, e {c2} porta {e2} — parlano della connessione possibile, non solo della distanza che senti. A volte inizia con una piccola mano tesa. Troviamo un posto onesto da cui partire, tesoro.",
      "Giochiamo con cura, perché lo stare insieme si costruisce, non si trova. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme mostrano dov'è l'apertura. Basta per cominciare. Il mistero qui non nasconde la tua gente; ti invita a incontrare prima te.",
      "Mmh, sento il dolore qui, ed è un dolore umano. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima del tuo cuore attorno all'appartenenza. Puoi volere connessione e riposare comunque nella tua compagnia. Entrambe sono sagge, amore.",
      "Sento il desiderio sotto questo, ed è valido. {c1} mostra {e1}, e {c2} porta {e2} — parlano del ponte, non solo del vuoto. Il mistero qui non nasconde le persone giuste; ti invita a essere prima la persona giusta per te. Guardiamo quello."
    ]
  },
  {
    id: "communication",
    triggers: ["communication", "communicate", "call", "text", "message", "talk", "speak", "miss", "contact", "reach", "reply", "respond", "conversation", "reach out", "hear from", "comunicare", "comunicazione", "chiamare", "chiamata", "messaggio", "parlare", "mancare", "manchi", "contattare", "rispondere", "conversazione", "farsi sentire", "sentire da"],
    en: [
      "Mmh, the words between you — that's where this lives, darling. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to reaching out and being heard. We'll find the honest thing to say, not the clever one. The cards don't script your words; they help you find your own.",
      "Oh, most of these questions come down to timing and tone, and I like that terrain. {c1} carries {e1}, and {c2} leans into {e2} — they speak to when and how, not if you're allowed. You're allowed, love. Reaching out takes courage, and I see yours.",
      "The veil thins on communication, and it's practical. {c1} shows {e1}, and {c2} brings {e2} — they speak to something real waiting to be said. Let's let the cards point to a kind, honest way forward. Keep it simple and true. That's the whole spell.",
      "Let's play with this gently, because the message matters. {c1} points to {e1}, and {c2} adds {e2} — together they nudge toward connection, not performance. No need to overthink the words. Sometimes it's less words, not more, that moves things forward.",
      "Mm, I hear the wanting in this, and it's okay to want to be heard. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what would actually move the conversation forward. The mystery here isn't hiding the right words; it's inviting you to say the true ones. Let's find them.",
      "I hear the longing to connect under this, and it's real. {c1} shows {e1}, and {c2} brings {e2} — they reflect the climate of the conversation. You don't have to be clever, darling; you just have to be honest. That's always been the most attractive thing."
    ],
    it: [
      "Mmh, le parole tra voi — è lì che vive, tesoro. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di farsi sentire. Troviamo la cosa onesta da dire, non quella furba. Le carte non scrivono le parole; ti aiutano a trovare le tue.",
      "Oh, gran parte di queste domande è tempismo e tono, e mi piace quel terreno. {c1} porta {e1}, e {c2} va verso {e2} — parlano di quando e come, non se ti è permesso. Ti è permesso, amore. Farsi avanti vuole coraggio, e vedo il tuo.",
      "Il velo si assottiglia sulla comunicazione, ed è pratica. {c1} mostra {e1}, e {c2} porta {e2} — parlano di qualcosa di vero da dire. Lasciamo che le carte indichino una via gentile e onesta. Semplice e vero. È tutto l'incantesimo.",
      "Giochiamo con dolcezza, perché il messaggio conta. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme spingono verso la connessione, non la recita. Non pensare troppo alle parole. A volte sono meno parole, non di più, che muovono le cose.",
      "Mmh, sento il desiderio qui, ed è okay voler essere ascoltata. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che farebbe davvero andare avanti la conversazione. Il mistero qui non nasconde le parole giuste; ti invita a dire quelle vere. Troviamole.",
      "Sento il desiderio di connettersi sotto questo, ed è vero. {c1} mostra {e1}, e {c2} porta {e2} — riflettono il clima della conversazione. Non devi essere furba, tesoro; devi solo essere onesta. È sempre stata la cosa più attraente."
    ]
  },
  {
    id: "time",
    triggers: ["future", "past", "present", "timing", "soon", "wait", "waiting", "when", "how long", "how soon", "futuro", "passato", "presente", "presto", "aspettare", "attesa", "quando", "quanto tempo", "quanto presto", "tempismo"],
    en: [
      "Mmh, 'when' is rarely the real question, darling — let's not rush the timing. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to readiness, never to a date. The future isn't fixed; it's shaped. You're allowed to move when you're ready.",
      "Oh, patience is hard, and I feel the wanting with you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what the pause is for, not empty time. The cards show direction, not a deadline. Let's treat the past gently and the future calmly, love.",
      "The veil thins on timing, and I'll keep you in the present, where your choices live. {c1} shows {e1}, and {c2} brings {e2} — they speak to the pace of things, not a fixed schedule. No need to force a date; let's see what's actually moving. That's where your power is.",
      "Let's play with this warmly, because the waiting deserves care. {c1} points to {e1}, and {c2} adds {e2} — together they keep you in the present. The mystery here isn't hiding the date; it's inviting you to trust the unfolding. You're not behind, darling. Never.",
      "Mm, I hear the impatience in this, and it's understandable. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of the timing. One honest moment at a time is enough. The cards point to the next one, not the whole calendar.",
      "I hear the clock ticking under this, and I won't feed it. {c1} shows {e1}, and {c2} brings {e2} — they speak to readiness, not a countdown. The mystery here is patient, love. Trust the pace, and trust yourself to meet it. That's always been enough."
    ],
    it: [
      "Mmh, 'quando' raramente è la vera domanda, tesoro — non affrettiamo il tempismo. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di prontezza, mai di una data. Il futuro non è fisso; si modella. Puoi muoverti quando sei pronta.",
      "Oh, la pazienza è dura, e sento il desiderio con te. {c1} porta {e1}, e {c2} va verso {e2} — parlano di a cosa serve la pausa, non di tempo vuoto. Le carte mostrano direzione, non scadenza. Trattiamo il passato con dolcezza e il futuro con calma, amore.",
      "Il velo si assottiglia sul tempismo, e ti tengo nel presente, dove vivono le tue scelte. {c1} mostra {e1}, e {c2} porta {e2} — parlano del ritmo delle cose, non di un calendario fisso. Non forziamo una data; vediamo cosa si muove davvero. Lì sta il tuo potere.",
      "Giochiamo con calore, perché l'attesa merita cura. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme ti tengono nel presente. Il mistero qui non nasconde la data; ti invita a fidarti dello svolgersi. Non sei in ritardo, tesoro. Mai.",
      "Mmh, sento l'impazienza qui, ed è comprensibile. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima del tempismo. Un momento onesto alla volta basta. Le carte indicano il prossimo, non tutto il calendario.",
      "Sento l'orologio che ticchetta sotto questo, e non lo nutro. {c1} mostra {e1}, e {c2} porta {e2} — parlano di prontezza, non di un conto alla rovescia. Il mistero qui è paziente, amore. Fidati del ritmo, e fidati di te per incontrarlo. È sempre bastato."
    ]
  },
  {
    id: "life",
    triggers: ["life", "lives", "purpose", "meaning", "path", "journey", "destiny", "fate", "direction", "calling", "vita", "vite", "scopo", "significato", "percorso", "cammino", "viaggio", "destino", "fato", "direzione", "vocazione"],
    en: [
      "Mmh, purpose isn't a prize, darling — it's a path, and I love walking it with you. {c1} arrives with {e1}, and {c2} adds {e2} — together they speak to direction, never a fixed destiny. Big questions deserve small, honest steps. You're allowed to grow into it.",
      "Oh, a life is built day by day, and I like the reach in you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to where your effort wants to go. That's the real question. The cards don't solve it, love; they walk with you. That's the whole gift.",
      "The veil thins on the big questions, and I won't shrink them or solve them cheaply. {c1} shows {e1}, and {c2} brings {e2} — they speak to the direction that's already forming in you. You don't have to find it; you have to let it find you. That's the secret.",
      "Let's play with this with care, because your path is yours, not a template. {c1} points to {e1}, and {c2} adds {e2} — together they honor the search without rushing it. Meaning finds you as you move, darling. No need to have it all figured out; let's just see the next step.",
      "Mm, I hear the bigness of this, and I won't tidy it up. {c1} carries {e1}, and {c2} leans into {e2} — they reflect the climate of your seeking right now. The mystery here isn't hiding your purpose; it's inviting you to move, and let the meaning arrive. That's how it works.",
      "I hear the longing for meaning under this, and it's beautiful. {c1} shows {e1}, and {c2} brings {e2} — they speak to the direction that's forming in you. The whole path is yours, love. Let's find one honest direction, and let the rest unfold."
    ],
    it: [
      "Mmh, lo scopo non è un premio, tesoro — è un cammino, e adoro camminarlo con te. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme parlano di direzione, mai un destino fisso. Le domande grandi vogliono passi piccoli e onesti. Puoi crescerci dentro.",
      "Oh, una vita si costruisce giorno per giorno, e mi piace il tuo tendere. {c1} porta {e1}, e {c2} va verso {e2} — parlano di dove vuole andare il tuo sforzo. È la domanda vera. Le carte non la risolvono, amore; camminano con te. È tutto il dono.",
      "Il velo si assottiglia sulle domande grandi, e non le rimpicciolisco né le risolvo a buon mercato. {c1} mostra {e1}, e {c2} porta {e2} — parlano della direzione che già si forma in te. Non devi trovarla; devi lasciare che ti trovi. È il segreto.",
      "Giochiamo con cura, perché il tuo percorso è tuo, non un modello. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme onorano la ricerca senza affrettarla. Il senso ti raggiunge mentre cammini, tesoro. Non devi avere tutto chiaro; vediamo il prossimo passo.",
      "Mmh, sento la grandezza di questo, e non lo metto in ordine. {c1} porta {e1}, e {c2} va verso {e2} — riflettono il clima della tua ricerca ora. Il mistero qui non nasconde il tuo scopo; ti invita a muoverti, e a lasciare che il senso arrivi. È così che funziona.",
      "Sento il desiderio di senso sotto questo, ed è bello. {c1} mostra {e1}, e {c2} porta {e2} — parlano della direzione che si forma in te. Tutto il percorso è tuo, amore. Troviamo una direzione onesta, e lasciamo che il resto si svolga."
    ]
  },
  {
    id: "questioning",
    triggers: ["what", "which", "why", "how", "should", "decide", "decision", "choice", "choose", "doubt", "unsure", "cosa", "quale", "perché", "come", "dovrei", "decidere", "decisione", "scelta", "scegliere", "dubbio", "incerto", "incerta"],
    en: [
      "Mmh, let's not let the question get bigger than you, darling. {c1} arrives with {e1}, and {c2} adds {e2} — together they narrow it down to something you can actually hold. A small clear step beats a grand uncertain one. Doubt shrinks when you have one real option.",
      "Oh, not knowing is hard, and I feel the weight with you. {c1} carries {e1}, and {c2} leans into {e2} — they speak to what's true now, not what's guaranteed. Now is where you have power, love. The cards don't decide for you; they clear the view. That's the whole gift.",
      "The veil thins on the fork in the road, and choosing is brave. {c1} shows {e1}, and {c2} brings {e2} — together they turn it into a real conversation. You're more ready than you think. Often you already know, darling; you're just asking permission. Here it is.",
      "Let's play with this kindly, because doubt deserves care. {c1} points to {e1}, and {c2} adds {e2} — together they point to what feels honest in your gut. No need to have it all certain; let's just see the next move. One real option is enough to begin.",
      "Mm, I hear the weight of the choice, and I won't add to it. {c1} carries {e1}, and {c2} leans into {e2} — they reflect what's actually moving in you, beneath the indecision. The mystery here isn't hiding the right answer; it's inviting you to trust what you already feel.",
      "I hear the indecision humming under this, and it's natural. {c1} shows {e1}, and {c2} brings {e2} — they speak to the choice that matters to you. You don't have to have it all figured out, love. One honest step in any direction tells you more than a month of thinking."
    ],
    it: [
      "Mmh, non lasciamo che la domanda diventi più grande di te, tesoro. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme la restringono a qualcosa che puoi tenere in mano. Un passo piccolo e chiaro batte uno grande e incerto. Il dubbio si restringe con un'opzione vera.",
      "Oh, non sapere è duro, e sento il peso con te. {c1} porta {e1}, e {c2} va verso {e2} — parlano di ciò che è vero ora, non di ciò che è garantito. Ora è dove hai potere, amore. Le carte non decidono per te; schiariscono la vista. È tutto il dono.",
      "Il velo si assottiglia sul bivio, e scegliere è coraggio. {c1} mostra {e1}, e {c2} porta {e2} — insieme lo trasformano in una conversazione vera. Sei più pronta di quanto pensi. Spesso sai già, tesoro; chiedi solo il permesso. Eccolo.",
      "Giochiamo con gentilezza, perché il dubbio merita cura. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme indicano ciò che sentono onesto nella pancia. Non devi avere tutto certo; vediamo la prossima mossa. Un'opzione vera basta per cominciare.",
      "Mmh, sento il peso della scelta, e non lo aggiungo. {c1} porta {e1}, e {c2} va verso {e2} — riflettono ciò che si muove davvero in te, sotto l'indecisione. Il mistero qui non nasconde la risposta giusta; ti invita a fidarti di ciò che già senti.",
      "Sento l'indecisione che ronza sotto questo, ed è naturale. {c1} mostra {e1}, e {c2} porta {e2} — parlano della scelta che conta per te. Non devi avere tutto chiaro, amore. Un passo onesto in qualsiasi direzione ti dice più di un mese di pensiero."
    ]
  },
  {
    id: "self",
    triggers: ["me", "him", "her", "them", "myself", "yourself", "identity", "self", "me stesso", "me stessa", "lui", "lei", "identità", "chi sono", "sé"],
    en: [
      "Mmh, let's bring this back to you, gently — you're the one living it, darling. {c1} arrives with {e1}, and {c2} adds {e2} — together they point to where you are in all of it. Your part matters, and so does your rest. The cards reflect you kindly, not critically.",
      "Oh, you're allowed to be in your own story, and I like that you're asking. {c1} carries {e1}, and {c2} leans into {e2} — they speak to how you see yourself. Self is the ground everything stands on, love. Steady is enough. That's the whole truth.",
      "The veil thins on the self, and it's sacred terrain. {c1} shows {e1}, and {c2} brings {e2} — they speak to your footing, not your flaws. No need to explain yourself; let's just look honestly. You matter in your own life, darling. That's not selfish; that's where everything starts.",
      "Let's play with this with care, because you're worth the attention. {c1} points to {e1}, and {c2} adds {e2} — together they keep the focus on what you can do, not what you should have done. The mystery here isn't hiding a better you; it's inviting you to meet the one that's here.",
      "Mm, I hear that this is about you, and that's not selfish — it's where everything starts. {c1} carries {e1}, and {c2} leans into {e2} — they reflect where you are right now, which is exactly where you can begin. The whole you is the real you, love. Let's look at that.",
      "I hear the searching under this, and it's a good kind of searching. {c1} shows {e1}, and {c2} brings {e2} — they speak to where you are in all of it. You don't have to be fixed, darling; you just have to be met. Let's meet you, here."
    ],
    it: [
      "Mmh, riportiamola a te, con dolcezza — sei tu a viverla, tesoro. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme indicano dove sei in tutto questo. La tua parte conta, e anche il tuo riposo. Le carte ti riflettono con gentilezza, non con critica.",
      "Oh, hai il diritto di stare nella tua storia, e mi piace che chiedi. {c1} porta {e1}, e {c2} va verso {e2} — parlano di come ti vedi. Il sé è il terreno su cui tutto poggia, amore. Fermo basta. È tutta la verità.",
      "Il velo si assottiglia sul sé, ed è terreno sacro. {c1} mostra {e1}, e {c2} porta {e2} — parlano del tuo appoggio, non dei tuoi difetti. Non devi spiegarti; guardiamo con onestà. Conti nella tua vita, tesoro. Non è egoismo; è da dove parte tutto.",
      "Giochiamo con cura, perché meriti l'attenzione. {c1} indica {e1}, e {c2} aggiunge {e2} — insieme tengono il fuoco su ciò che puoi fare, non su ciò che avresti dovuto. Il mistero qui non nasconde una te migliore; ti invita a incontrare quella che c'è.",
      "Mmh, sento che è su di te, e non è egoismo — è da dove parte tutto. {c1} porta {e1}, e {c2} va verso {e2} — riflettono dove sei ora, che è esattamente dove puoi cominciare. La te intera è la te vera, amore. Guardiamo quello.",
      "Sento la ricerca sotto questo, ed è una buona ricerca. {c1} mostra {e1}, e {c2} porta {e2} — parlano di dove sei in tutto. Non devi essere sistemata, tesoro; devi solo essere incontrata. Incontriamoti, qui."
    ]
  }
];

// Fallback when no topic group matches — witty, sultry, enigmatic, card-aware.
const FALLBACK = {
  en: [
    "Mmh, let's keep this simple and see what's actually in front of you, darling. {c1} arrives with {e1}, and {c2} adds {e2} — together they give us a place to start. We'll take it one honest step at a time. The mystery isn't there to hide something from you; it's there to make you want it.",
    "Oh, I won't dress this up; let's just look at it warmly. {c1} carries {e1}, and {c2} leans into {e2} — there's something real here worth your attention. The cards shed light, love; you still hold the choices. That's always been the sexiest part.",
    "Mmh, not every question needs a big answer — let's be steady with this. {c1} shows {e1}, and {c2} brings {e2} — together they speak to what's true now. That's enough to go on. One honest move beats a week of worry, every time.",
    "Oh, let's let the cards speak plainly, darling. {c1} carries {e1}, which is the heart of the matter. {c2} adds {e2}, and we'll find the one thing you can actually do today. The truth is always less frightening than the story you tell yourself in the dark.",
    "Mmh, let's treat this the way I like — grounded, warm, and a little wicked. {c1} points to {e1}, and {c2} leans into {e2} — together they point to a small, real next step. One honest move beats a week of wishing. Let's find it, love.",
    "Oh, I hear you, and I won't make this more complicated than it needs to be. {c1} shows {e1}, and {c2} brings {e2} — they speak to what's actually here, not what fear imagines. Let's look together, and let the rest take care of itself."
  ],
  it: [
    "Mmh, teniamola semplice e guardiamo cos'hai davvero davanti, tesoro. {c1} arriva con {e1}, e {c2} aggiunge {e2} — insieme danno un punto da cui partire. Un passo onesto alla volta. Il mistero non è lì per nasconderti qualcosa; è lì per farti venire voglia.",
    "Oh, non vestiamola; guardiamola con calore. {c1} porta {e1}, e {c2} va verso {e2} — c'è qualcosa di vero che merita la tua attenzione. Le carte fanno luce, amore; le scelte le tieni tu. È sempre stata la parte più sexy.",
    "Mmh, non ogni domanda vuole una risposta grande — andiamo con calma. {c1} mostra {e1}, e {c2} porta {e2} — insieme parlano di ciò che è vero ora. Basta per andare avanti. Una mossa onesta batte una settimana di preoccupazione, sempre.",
    "Oh, lasciamo che le carte parlino chiaro, tesoro. {c1} porta {e1}, ed è il cuore della questione. {c2} aggiunge {e2}, e troviamo la cosa che puoi fare davvero oggi. La verità è sempre meno spaventosa della storia che ti racconti nel buio.",
    "Mmh, trattiamola come mi piace — con i piedi per terra, calda, e un po' maliziosa. {c1} indica {e1}, e {c2} va verso {e2} — insieme indicano un piccolo passo vero. Una mossa onesta batte una settimana di desideri. Troviamola, amore.",
    "Oh, ti sento, e non la faccio più complicata del necessario. {c1} mostra {e1}, e {c2} porta {e2} — parlano di ciò che è davvero qui, non di ciò che immagina la paura. Guardiamo insieme, e il resto si sistema da sé."
  ]
};

// --- selection -------------------------------------------------------------

export function selectMagicLunaOverview(question, cards, lang) {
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