// Minor Arcana interpretation library. The minor cards are composed from
// suit themes × rank themes rather than written individually, following the
// traditional numerological approach (especially true to the Marseille deck,
// which reads pips through number + suit). Each suit and rank carries an
// essence and upright/reversed meaning in English and Italian.

import { ES_SUIT_THEMES, ES_RANK_THEMES } from "@/lib/i18n/tarot/esMinor";

export const SUIT_THEMES = {
  Wands: {
    en: "passion, will, action, and the fire that moves things forward",
    it: "passione, volontà, azione e il fuoco che muove le cose in avanti"
  },
  Cups: {
    en: "emotion, love, relationship, and the water that flows between hearts",
    it: "emozione, amore, relazione e l'acqua che scorre tra i cuori"
  },
  Swords: {
    en: "intellect, truth, conflict, and the air that cuts through to clarity",
    it: "intelletto, verità, conflitto e l'aria che taglia verso la chiarezza"
  },
  Pentacles: {
    en: "the material world, work, body, and the earth that holds and grows",
    it: "il mondo materiale, il lavoro, il corpo e la terra che regge e fa crescere"
  },
  Disks: {
    en: "the material world, work, body, and the earth that holds and grows",
    it: "il mondo materiale, il lavoro, il corpo e la terra che regge e fa crescere"
  },
  Bâtons: {
    en: "enterprise, vitality, growth, and the fire of the will",
    it: "iniziativa, vitalità, crescita e il fuoco della volontà"
  },
  Coupes: {
    en: "emotion, love, relationship, and the water of the heart",
    it: "emozione, amore, relazione e l'acqua del cuore"
  },
  Épées: {
    en: "intellect, conflict, justice, and the air of the mind",
    it: "intelletto, conflitto, giustizia e l'aria della mente"
  },
  Deniers: {
    en: "money, work, the material world, and the stability of the earth",
    it: "denaro, lavoro, il mondo materiale e la stabilità della terra"
  }
};

export const RANK_THEMES = {
  Ace: {
    essence: { en: "the pure spark of the suit's energy", it: "la scintilla pura dell'energia del seme" },
    upright: { en: "A new opportunity arrives carrying the full potential of {suit}. The Ace is a gift and a beginning — say yes and plant it well.", it: "Arriva una nuova opportunità che porta tutta la potenzialità di {suit}. L'Asso è un dono e un inizio — di' di sì e piantalo bene." },
    reversed: { en: "The spark is there but unfocused, or the opportunity is being missed through hesitation. The Ace reversed asks you to pick up the gift before it passes.", it: "La scintilla c'è ma sfocata, o l'opportunità si perde per esitazione. L'Asso rovesciato ti chiede di raccogliere il dono prima che passi." }
  },
  Two: {
    essence: { en: "duality, partnership, and the moment of choice", it: "dualità, alleanza e il momento della scelta" },
    upright: { en: "Two forces of {suit} meet and a choice is asked of you — to pair, to balance, or to decide. The Two is the threshold where one becomes two.", it: "Due forze di {suit} si incontrano e ti si chiede una scelta — unire, equilibrare o decidere. Il Due è la soglia dove uno diventa due." },
    reversed: { en: "The balance is off, or the choice is being avoided and the two are drifting. The Two reversed asks you to name what is out of sync.", it: "L'equilibrio è alterato, o la scelta viene evitata e i due si allontanano. Il Due rovesciato ti chiede di nominare ciò che è fuori sintonia." }
  },
  Three: {
    essence: { en: "expansion, collaboration, and the first creation", it: "espansione, collaborazione e la prima creazione" },
    upright: { en: "The energy of {suit} expands through a third — a collaborator, a creation, a new element that enriches. The Three is growth that comes from joining.", it: "L'energia di {suit} si espande attraverso un terzo — un collaboratore, una creazione, un elemento nuovo che arricchisce. Il Tre è la crescita che nasce dall'unione." },
    reversed: { en: "The expansion is stalling, or the third element is bringing friction instead of growth. The Three reversed asks you to look at what is blocking the bloom.", it: "L'espansione si arena, o il terzo elemento porta attrito invece di crescita. Il Tre rovesciato ti chiede di guardare cosa blocca la fioritura." }
  },
  Four: {
    essence: { en: "stability, foundation, and the pause that consolidates", it: "stabilità, fondazione e la pausa che consolida" },
    upright: { en: "A foundation of {suit} is forming — four walls, a base, a place to rest and take stock. The Four is the stable ground you build the next chapter on.", it: "Si forma una fondazione di {suit} — quattro muri, una base, un luogo per riposare e fare il punto. Il Quattro è il terreno stabile su cui costruisci il prossimo capitolo." },
    reversed: { en: "The stability has become stagnation, or the foundation is shaking. The Four reversed asks whether you are resting or stuck, secure or confined.", it: "La stabilità è diventata stagnazione, o la fondazione trema. Il Quattro rovesciato chiede se stai riposando o sei bloccato, al sicuro o rinchiuso." }
  },
  Five: {
    essence: { en: "challenge, change, and the friction that teaches", it: "sfida, cambiamento e l'attrito che insegna" },
    upright: { en: "A challenge in {suit} asks you to grow through what is uncomfortable. The Five is the teacher that comes through loss, conflict, or change — not punishment but initiation.", it: "Una sfida in {suit} ti chiede di crescere attraverso ciò che è scomodo. Il Cinque è il maestro che arriva attraverso perdita, conflitto o cambiamento — non punizione ma iniziazione." },
    reversed: { en: "The challenge is easing, or you are beginning to find the lesson inside the loss. The Five reversed says the hardest part is passing; gather the wisdom it leaves.", it: "La sfida si attenua, o inizi a trovare la lezione dentro la perdita. Il Cinque rovesciato dice che la parte più dura sta passando; raccogli la saggezza che lascia." }
  },
  Six: {
    essence: { en: "harmony, reciprocity, and the flow of giving and receiving", it: "armonia, reciprocità e il fluire del dare e ricevere" },
    upright: { en: "Balance returns to {suit}, and a flow of support or recognition moves through. The Six is the sweetness after the struggle — receive it, and pass it on.", it: "L'equilibrio torna in {suit}, e un flusso di sostegno o riconoscimento si muove. Il Sei è la dolcezza dopo la lotta — ricevila e passala oltre." },
    reversed: { en: "The flow is blocked, or the giving and receiving are out of proportion. The Six reversed asks where generosity has become one-sided or gratitude has gone missing.", it: "Il flusso è bloccato, o il dare e ricevere sono fuori proporzione. Il Sei rovesciato chiede dove la generosità è diventata unilaterale o la gratitudine è sparita." }
  },
  Seven: {
    essence: { en: "reflection, assessment, and the inner work of strategy", it: "riflessione, valutazione e il lavoro interiore della strategia" },
    upright: { en: "You are being asked to step back and assess the landscape of {suit} before acting. The Seven is the strategist's pause — look hard, choose wisely, and trust your read.", it: "Ti si chiede di fare un passo indietro e valutare il paesaggio di {suit} prima di agire. Il Sette è la pausa dello stratega — guarda bene, scegli con saggezza e fidati della tua lettura." },
    reversed: { en: "The assessment is becoming avoidance, or the strategy is masking a reluctance to commit. The Seven reversed asks you to stop overthinking and start moving.", it: "La valutazione diventa evitamento, o la strategia maschera una riluttanza a impegnarti. Il Sette rovesciato ti chiede di smettere di pensare troppo e iniziare a muoverti." }
  },
  Eight: {
    essence: { en: "movement, momentum, and the power that comes from sustained focus", it: "movimento, slancio e il potere che nasce dalla focalizzazione sostenuta" },
    upright: { en: "A momentum in {suit} is building, and the power is in your hands to direct it. The Eight is the card of movement after stillness — keep the rhythm and let it carry you.", it: "Uno slancio in {suit} si sta costruendo, e il potere è nelle tue mani per dirigerlo. L'Otto è la carta del movimento dopo la quiete — mantieni il ritmo e lascia che ti porti." },
    reversed: { en: "The momentum is jammed, or the movement is happening but in the wrong direction. The Eight reversed asks you to find what is braking the wheel and free it.", it: "Lo slancio è bloccato, o il movimento avviene ma nella direzione sbagliata. L'Otto rovesciato ti chiede di trovare ciò che frena la ruota e liberarla." }
  },
  Nine: {
    essence: { en: "culmination, near completion, and the independence of the almost-there", it: "culmine, quasi compimento e l'indipendenza del quasi arrivato" },
    upright: { en: "You are near the peak of {suit} — the work is almost done, the reward is almost in hand. The Nine is the solitary height where you can see how far you have come. Stand in it; do not rush the last steps.", it: "Sei vicino al culmine di {suit} — il lavoro è quasi finito, il premio quasi a portata. Il Nove è l'altezza solitaria da cui vedi quanto hai percorso. Stacci; non affrettare gli ultimi passi." },
    reversed: { en: "The peak is proving harder to reach, or the independence is curdling into isolation. The Nine reversed asks you to check whether stubbornness is standing between you and the finish.", it: "La cima si rivela più difficile da raggiungere, o l'indipendenza diventa isolamento. Il Nove rovesciato ti chiede di verificare se l'ostinazione si frappone tra te e il traguardo." }
  },
  Ten: {
    essence: { en: "completion, burden, and the transition at the end of a cycle", it: "compimento, peso e la transizione alla fine di un ciclo" },
    upright: { en: "A cycle of {suit} is completing, and the completion carries both fulfilment and weight. The Ten is the full harvest — carry what is yours, and let the rest transform.", it: "Un ciclo di {suit} si compie, e il compimento porta sia appagamento che peso. Il Dieci è il raccolto pieno — porta ciò che è tuo e lascia che il resto si trasformi." },
    reversed: { en: "The burden is too heavy, or the completion is being resisted because of what it will cost to let go. The Ten reversed asks you to set down what is no longer yours to carry.", it: "Il peso è troppo grave, o il compimento viene resistito per ciò che costerà lasciar andare. Il Dieci rovesciato ti chiede di deporre ciò che non è più tuo da portare." }
  },
  Page: {
    essence: { en: "a message, a new beginning, and the curiosity of the learner", it: "un messaggio, un nuovo inizio e la curiosità di chi impara" },
    upright: { en: "A message or fresh impulse of {suit} arrives, carrying the curiosity of a beginner. The Page asks you to receive it with open eyes and a willingness to learn.", it: "Arriva un messaggio o un nuovo impulso di {suit}, con la curiosità di chi è alle prime armi. Il Fante ti chiede di riceverlo con gli occhi aperti e la voglia di imparare." },
    reversed: { en: "The message is delayed or the learning is being resisted. The Page reversed asks you to stop pretending you already know and let the beginner in you ask.", it: "Il messaggio è in ritardo o l'apprendimento viene resistito. Il Fante rovesciato ti chiede di smettere di fingere di sapere già e lasciare che il principiante in te chieda." }
  },
  Knight: {
    essence: { en: "action, pursuit, and the questing energy of the suit in motion", it: "azione, ricerca e l'energia in movimento del seme" },
    upright: { en: "The active force of {suit} is moving — a quest, a pursuit, a charge toward what you seek. The Knight asks you to commit to the ride and keep your eyes on the grail.", it: "La forza attiva di {suit} si muove — una ricerca, un inseguimento, una carica verso ciò che cerchi. Il Cavaliere ti chiede di impegnarti nella corsa e tenere gli occhi sul graal." },
    reversed: { en: "The charge has become recklessness, or the quest has stalled into talk. The Knight reversed asks whether you are riding toward the goal or just performing the ride.", it: "La carica è diventata temerarietà, o la ricerca si è fermata in parole. Il Cavaliere rovesciato chiede se stai cavalcando verso la meta o recitando solo la corsa." }
  },
  Queen: {
    essence: { en: "mastery, nurturing presence, and the embodiment of the suit's power", it: "padronanza, presenza che nutre e incarnazione del potere del seme" },
    upright: { en: "You are asked to embody {suit} with grace — to hold its power not by grasping but by presencing. The Queen is the one who knows the suit so well she has become it.", it: "Ti si chiede di incarnare {suit} con grazia — tenere il suo potere non afferrando ma essendo presente. La Regina è colei che conosce il seme così bene da esserlo diventata." },
    reversed: { en: "The mastery has become control, or the nurturing has turned to smothering. The Queen reversed asks you to soften the grip and let your power serve rather than rule.", it: "La padronanza è diventata controllo, o la cura si è fatta soffocamento. La Regina rovesciata ti chiede di allentare la presa e lasciare che il tuo potere serva invece di dominare." }
  },
  King: {
    essence: { en: "authority, command, and the full mastery of the suit's domain", it: "autorità, comando e la piena padronanza del dominio del seme" },
    upright: { en: "You are called to step into the authority of {suit} — to command its domain with clarity and responsibility. The King is the one who has earned the right to lead this energy. Lead it well.", it: "Sei chiamato a entrare nell'autorità di {suit} — a comandarne il dominio con chiarezza e responsabilità. Il Re è chi si è guadagnato il diritto di guidare questa energia. Guidala bene." },
    reversed: { en: "The authority has become tyranny, or the command is masking a insecurity underneath. The King reversed asks you to check whether you are leading from strength or from fear.", it: "L'autorità è diventata tirannia, o il comando maschera un'insicurezza sotto. Il Re rovesciato ti chiede di verificare se guidi dalla forza o dalla paura." }
  },
  // Thoth court
  Prince: {
    essence: { en: "the intellectual, airy expression of the suit's element", it: "l'espressione intellettuale e aerea dell'elemento del seme" },
    upright: { en: "The mind of {suit} is moving — quick, airy, and full of ideas seeking form. The Prince asks you to think clearly and communicate what you see.", it: "La mente di {suit} si muove — rapida, aerea, piena di idee che cercano forma. Il Principe ti chiede di pensare con chiarezza e comunicare ciò che vedi." },
    reversed: { en: "The thinking is scattered, or the ideas are staying in the air instead of landing. The Prince reversed asks you to ground the thought before it flies away.", it: "Il pensiero si disperde, o le idee restano in aria invece di atterrare. Il Principe rovesciato ti chiede di ancorare il pensiero prima che voli via." }
  },
  Princess: {
    essence: { en: "the earthy, manifesting throne where the suit becomes real", it: "il trono terrestre e manifestante dove il seme diventa reale" },
    upright: { en: "The energy of {suit} is ready to manifest in the real world — the Princess makes it flesh. She asks you to bring the vision down to earth and tend its first shoots.", it: "L'energia di {suit} è pronta a manifestarsi nel mondo reale — la Principessa la fa carne. Ti chiede di portare la visione sulla terra e curare i primi germogli." },
    reversed: { en: "The manifestation is blocked, or the earthly work is being avoided in favor of the dream. The Princess reversed asks you to get your hands into the soil.", it: "La manifestazione è bloccata, o si evita il lavoro terreno in favore del sogno. La Principessa rovesciata ti chiede di mettere le mani nella terra." }
  },
  // Marseille court
  Valet: {
    essence: { en: "the messenger, the youth, the new impulse of the suit", it: "il messaggero, il giovane, il nuovo impulso del seme" },
    upright: { en: "A message or new beginning in {suit} arrives through the Valet — fresh, young, and full of first energy. Receive it and let it move you.", it: "Un messaggio o un nuovo inizio in {suit} arriva attraverso il Valet — fresco, giovane, pieno di energia prima. Ricevilo e lascia che ti muova." },
    reversed: { en: "The message is stalled or the youth is naive. The Valet reversed asks you to grow up the impulse without losing its spark.", it: "Il messaggio si arena o la giovinezza è ingenua. Il Valet rovesciato ti chiede di far maturare l'impulso senza perderne la scintilla." }
  },
  Cavalier: {
    essence: { en: "movement, quest, and the active pursuit of the suit", it: "movimento, ricerca e l'inseguimento attivo del seme" },
    upright: { en: "The Cavalier carries {suit} into motion — a journey, a pursuit, a mission underway. He asks you to mount and ride toward what you seek.", it: "Il Cavalier porta {suit} in movimento — un viaggio, un inseguimento, una missione in corso. Ti chiede di montare e cavalcare verso ciò che cerchi." },
    reversed: { en: "The ride has lost direction, or the movement is restless without purpose. The Cavalier reversed asks you to remember the quest before you spur the horse.", it: "La corsa ha perso direzione, o il movimento è inquieto senza scopo. Il Cavalier rovesciato ti chiede di ricordare la cerca prima di spronare il cavallo." }
  },
  Reine: {
    essence: { en: "queenly presence and the nurturing mastery of the suit", it: "presenza regale e la padronanza che nutre del seme" },
    upright: { en: "The Reine embodies {suit} with grace and quiet power, holding its essence through presence rather than force. She asks you to receive and to nurture.", it: "La Reine incarna {suit} con grazia e potere quieto, tenendone l'essenza attraverso la presenza più che la forza. Ti chiede di ricevere e di nutrire." },
    reversed: { en: "The nurturing has turned possessive, or the grace has become withdrawal. The Reine reversed asks you to reopen the heart you have been guarding.", it: "La cura è diventata possesso, o la grazia si è fatta ritiro. La Reine rovesciata ti chiede di riaprire il cuore che stavi custodendo." }
  },
  Roi: {
    essence: { en: "authority, command, and the full power of the suit's domain", it: "autorità, comando e il pieno potere del dominio del seme" },
    upright: { en: "The Roi commands {suit} with the full weight of mastery — he has earned the throne and the responsibility that sits on it. Step into your authority and lead.", it: "Il Roi comanda {suit} con tutto il peso della padronanza — si è guadagnato il trono e la responsabilità che vi siede. Entra nella tua autorità e guida." },
    reversed: { en: "The throne has become a fortress, or the command hides a fragility. The Roi reversed asks you to lead from earned confidence, not from fear of losing ground.", it: "Il trono è diventato fortezza, o il comando nasconde una fragilità. Il Roi rovesciato ti chiede di guidare dalla fiducia guadagnata, non dalla paura di perdere terreno." }
  }
};

// Compose a minor arcana meaning from a "Rank of Suit" string.
// Returns { essence, upright, reversed } in the requested language, or null.
export function composeMinorMeaning(name, lang) {
  const m = name.match(/^(.+?)\s+of\s+(.+)$/);
  if (!m) return null;
  const rankKey = m[1].trim();
  const suitKey = m[2].trim();

  // Spanish themes live in their own file; English and Italian are inline here.
  if (lang === "es") {
    const esRank = ES_RANK_THEMES[rankKey];
    const esSuit = ES_SUIT_THEMES[suitKey];
    if (!esRank || !esSuit) return null;
    const fill = (s) => s.replace(/\{suit\}/g, esSuit);
    return {
      essence: esRank.essence,
      upright: fill(esRank.upright),
      reversed: fill(esRank.reversed)
    };
  }

  const rank = RANK_THEMES[rankKey];
  const suit = SUIT_THEMES[suitKey];
  if (!rank || !suit) return null;
  const l = lang === "it" ? "it" : "en";
  const suitTheme = suit[l];
  const fill = (s) => s.replace(/\{suit\}/g, suitTheme);
  return {
    essence: rank.essence[l],
    upright: fill(rank.upright[l]),
    reversed: fill(rank.reversed[l])
  };
}