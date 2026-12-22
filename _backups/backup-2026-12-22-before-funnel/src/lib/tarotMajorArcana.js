// Major Arcana interpretation library — 22 archetypes shared across the
// Rider-Waite, Thoth, and Marseille decks. Each entry carries the deck-specific
// name(s), an archetype essence, and rich upright + reversed paragraphs in
// English and Italian. The composer looks cards up by any of their names.

export const MAJOR_ARCANA = [
  {
    key: "fool",
    names: ["The Fool"],
    essence: { en: "The soul at the threshold, ready to leap into the unknown.", it: "L'anima sulla soglia, pronta a spiccare il volo nell'ignoto." },
    upright: {
      en: "A new chapter opens before you, asking only that you trust the leap. The Fool is the pure spark of beginning — innocent, spontaneous, and free of the weight of old plans. Say yes to the road ahead, even before you can see where it bends.",
      it: "Si apre davanti a te un nuovo capitolo, che chiede solo di fidarti del salto. Il Folle è la scintilla pura dell'inizio — innocente, spontanea, libera dal peso dei vecchi piani. Di' di sì alla strada che hai davanti, anche prima di vedere dove curva."
    },
    reversed: {
      en: "A recklessness is dressed up as freedom, and the leap may cost more than it gives. Pause long enough to ask what you are running toward — or away from. The Fool reversed warns that not every open door leads somewhere worth being.",
      it: "Una temerarietà si veste da libertà, e il salto potrebbe costare più di quanto doni. Fermati abbastanza per chiederti verso cosa stai correndo — o da cosa fuggi. Il Folle rovesciato avverte che non ogni porta aperta conduce dove vale la pena arrivare."
    }
  },
  {
    key: "magician",
    names: ["The Magician", "The Magus"],
    essence: { en: "The power to shape the world from the tools already in your hands.", it: "Il potere di plasmare il mondo con gli strumenti che hai già tra le mani." },
    upright: {
      en: "You have everything you need to manifest what you are asking about — will, skill, and the right moment converging at last. The Magician asks you to name your desire clearly and then act, because the elements are listening. This is a card of focused creation, not wishful waiting.",
      it: "Hai tutto ciò che serve per manifestare ciò di cui chiedi — volontà, abilità e il momento giusto che finalmente convergono. Il Mago ti chiede di nominare il tuo desiderio con chiarezza e poi agire, perché gli elementi stanno ascoltando. È una carta di creazione focalizzata, non di attesa illusoria."
    },
    reversed: {
      en: "The same power is being turned to manipulation or wasted on half-formed plans. You may be telling yourself a story about capability that the follow-through doesn't match. The Magician reversed asks where your will is truly pointed — and whether it serves you or only your fear.",
      it: "Lo stesso potere si sta trasformando in manipolazione o si spreca in piani lasciati a metà. Forse ti racconti una storia sulle tue capacità che i fatti non confermano. Il Mago rovesciato chiede dove è davvero rivolta la tua volontà — e se serve te o soltanto la tua paura."
    }
  },
  {
    key: "priestess",
    names: ["The High Priestess", "The Priestess"],
    essence: { en: "The still, knowing voice beneath the noise of the world.", it: "La voce quieta e sapiente sotto il rumore del mondo." },
    upright: {
      en: "The answer you seek is not in more information but in deeper listening. The High Priestess draws the veil aside and shows that something within you already knows. Trust the intuition that has been quietly forming beneath the question.",
      it: "La risposta che cerchi non sta in altre informazioni ma in un ascolto più profondo. La Sacerdotessa scosta il velo e mostra che qualcosa dentro di te sa già. Fidati dell'intuizione che si è formata in silenzio sotto la domanda."
    },
    reversed: {
      en: "You have been overriding the quiet knowing with noise, secrets, or someone else's certainty. There is a disconnect between what you feel and what you are telling yourself. The Priestess reversed asks you to stop performing and start listening to the room beneath the room.",
      it: "Stai sovrastando la consapevolezza quieta con rumore, segreti o la certezza di qualcun altro. C'è una frattura tra ciò che senti e ciò che ti racconti. La Sacerdotessa rovesciata ti chiede di smettere di recitare e iniziare ad ascoltare la stanza sotto la stanza."
    }
  },
  {
    key: "empress",
    names: ["The Empress"],
    essence: { en: "Abundance that flows from nurturing, creation, and the living world.", it: "Abbondanza che scorre dalla cura, dalla creazione e dal mondo vivente." },
    upright: {
      en: "Something is ready to grow and be nourished — a relationship, a project, a version of yourself. The Empress is the green world saying yes to you, offering abundance through tenderness rather than force. Receive what is trying to bloom, and give it room.",
      it: "Qualcosa è pronto a crescere e a essere nutrito — una relazione, un progetto, una versione di te stesso. L'Imperatrice è il mondo verde che ti dice sì, offrendo abbondanza attraverso la tenerezza più che la forza. Ricevi ciò che cerca di sbocciare e dagli spazio."
    },
    reversed: {
      en: "A nurturing has turned into smothering, or an abundance into a quiet emptiness. You may be pouring out faster than you are being filled. The Empress reversed asks where you have stopped tending your own garden while tending everyone else's.",
      it: "Una cura si è trasformata in soffocamento, o un'abbondanza in un vuoto silenzioso. Forse stai versando più velocemente di quanto ti riempi. L'Imperatrice rovesciata chiede dove hai smesso di coltivare il tuo giardino mentre curavi quello degli altri."
    }
  },
  {
    key: "emperor",
    names: ["The Emperor"],
    essence: { en: "Structure, authority, and the discipline that turns vision into form.", it: "Struttura, autorità e la disciplina che trasforma la visione in forma." },
    upright: {
      en: "This situation calls for structure, boundaries, and a steady hand at the wheel. The Emperor is the builder who turns chaos into something that lasts. Step into your authority without apology — the framework you set now will hold what you are building.",
      it: "Questa situazione chiede struttura, confini e una mano ferma al timone. L'Imperatore è il costruttore che trasforma il caos in qualcosa che dura. Entra nella tua autorità senza scuse — la cornice che metti ora reggerà ciò che stai costruendo."
    },
    reversed: {
      en: "A rigidity has set in, or a control that has become its own kind of prison. You may be holding so tightly that nothing can move. The Emperor reversed asks where your need for order is strangling the life it was meant to protect.",
      it: "Si è insediata una rigidità, o un controllo diventato prigione a sua volta. Forse tieni così stretto che nulla può muoversi. L'Imperatore rovesciato chiede dove il tuo bisogno di ordine sta strangolando la vita che doveva proteggere."
    }
  },
  {
    key: "hierophant",
    names: ["The Hierophant"],
    essence: { en: "Tradition, teaching, and the wisdom held by the lineage behind you.", it: "Tradizione, insegnamento e la saggezza custodita dalla stirpe che ti precede." },
    upright: {
      en: "There is guidance available — a teacher, a tradition, or a path already walked by many before you. The Hierophant says you do not have to invent this alone. Honor the structure that can carry you, and let the old wisdom do some of the lifting.",
      it: "C'è una guida disponibile — un maestro, una tradizione o un sentiero già percorso da molti prima di te. Il Papa dice che non devi inventare tutto da solo. Onora la struttura che può portarti e lascia che la saggezza antica faccia parte del lavoro."
    },
    reversed: {
      en: "A tradition or expectation is pressing you into a shape that does not fit. You are being asked to conform to something your soul has outgrown. The Hierophant reversed is permission to walk away from the inherited mold and find your own way of knowing.",
      it: "Una tradizione o un'aspettativa ti sta premendo in una forma che non ti appartiene. Ti si chiede di conformarti a qualcosa che la tua anima ha già superato. Il Papa rovesciato è il permesso di allontanarti dallo stampo ereditato e trovare il tuo modo di conoscere."
    }
  },
  {
    key: "lovers",
    names: ["The Lovers"],
    essence: { en: "Union, choice, and the meeting of values as much as hearts.", it: "Unione, scelta e l'incontro dei valori non meno che dei cuori." },
    upright: {
      en: "A choice is before you that is really about values, not just desire — who and what you align yourself with. The Lovers say that the right union, whether of hearts or paths, comes from shared truth. Choose what your whole self can say yes to, not only part.",
      it: "Davanti a te c'è una scelta che riguarda i valori, non solo il desiderio — con chi e con cosa ti allinei. Gli Amanti dicono che l'unione giusta, di cuori o di sentieri, nasce dalla verità condivisa. Scegli ciò a cui tutto te stesso può dire sì, non solo una parte."
    },
    reversed: {
      en: "A disharmony has entered, or a choice made from appetite rather than alignment. Something in the union is out of tune and asking to be named. The Lovers reversed is not the end of love but an invitation to realign what has drifted.",
      it: "È entrata una disarmonia, o una scelta nata dall'appetito più che dall'allineamento. Qualcosa nell'unione è fuori tono e chiede di essere nominato. Gli Amanti rovesciati non sono la fine dell'amore ma un invito a riallineare ciò che si è allontanato."
    }
  },
  {
    key: "chariot",
    names: ["The Chariot"],
    essence: { en: "Victory through focused will and the mastery of opposing forces.", it: "Vittoria attraverso la volontà focalizzata e il dominio delle forze opposte." },
    upright: {
      en: "You have the momentum and the will to carry this through to victory, if you hold the reins. The Chariot is not luck but disciplined force — two natures harnessed to one direction. Keep your eyes on the goal and let nothing scatter your drive.",
      it: "Hai lo slancio e la volontà di portare questo fino alla vittoria, se tieni le redini. Il Carro non è fortuna ma forza disciplinata — due nature aggiogate a una sola direzione. Tieni gli occhi sulla meta e non lasciare nulla disperdere la tua spinta."
    },
    reversed: {
      en: "The energy is scattering, or the will has lost its direction. You may be pushing hard but not together, and the wheels are spinning. The Chariot reversed asks you to stop, gather the opposing forces inside you, and remember where you were going.",
      it: "L'energia si sta disperdendo, o la volontà ha perso la direzione. Forse spingi forte ma non in armonia, e le ruote girano a vuoto. Il Carro rovesciato ti chiede di fermarti, riunire le forze opposte dentro di te e ricordare dove stavi andando."
    }
  },
  {
    key: "strength",
    names: ["Strength", "Lust"],
    essence: { en: "The quiet power that tames through compassion, not force.", it: "Il potere quieto che doma attraverso la compassione, non la forza." },
    upright: {
      en: "Your real strength here is not in armoring up but in gentling the wild thing within and without. Strength is courage worn softly, patience that outlasts the storm. Meet what frightens you with an open hand and it will lower its head.",
      it: "La tua vera forza qui non sta nell'armarti ma nell'addomesticare ciò che è selvaggio dentro e fuori. La Forza è coraggio portato con dolcezza, pazienza che sopravvive alla tempesta. Incontra ciò che ti spaventa con la mano aperta e abbasserà la testa."
    },
    reversed: {
      en: "A self-doubt has been eating at your foundation, or a raw emotion is running the show. You have been confusing vulnerability with weakness. Strength reversed asks you to stop fighting yourself and start tending the courage that is already there.",
      it: "Un dubbio su te stesso ti sta consumando le fondamenta, o un'emozione gresta sta guidando tutto. Hai confuso la vulnerabilità con la debolezza. La Forza rovesciata ti chiede di smettere di combatterti e iniziare a curare il coraggio che c'è già."
    }
  },
  {
    key: "hermit",
    names: ["The Hermit"],
    essence: { en: "The lantern of inner guidance, carried into the solitude where truth lives.", it: "La lanterna della guida interiore, portata nella solitudine dove abita la verità." },
    upright: {
      en: "This is a time to withdraw and listen to the voice that only speaks in quiet. The Hermit lights the way inward, where the answer you seek has been waiting. Do not be afraid of the solitude — it is not empty, it is full of signal.",
      it: "È il momento di ritirarti e ascoltare la voce che parla solo nel silenzio. L'Eremita illumina il sentiero verso l'interno, dove la risposta che cerchi ti sta aspettando. Non temere la solitudine — non è vuota, è piena di segnali."
    },
    reversed: {
      en: "The solitude has curdled into isolation, or the withdrawal into avoidance. You have gone so deep inside that the world has become the enemy. The Hermit reversed asks you to carry the lantern back out — the light was meant to be shared, not hoarded.",
      it: "La solitudine è diventata isolamento, o il ritiro evitamento. Sei sceso così in profondità dentro di te che il mondo è diventato il nemico. L'Eremita rovesciato ti chiede di portare la lanterna fuori — la luce era fatta per essere condivisa, non accumulata."
    }
  },
  {
    key: "wheel",
    names: ["Wheel of Fortune", "Fortune"],
    essence: { en: "The turning of the cycle — fate, change, and the moment the wheel moves.", it: "Il girare del ciclo — destino, cambiamento e il momento in cui la ruota si muove." },
    upright: {
      en: "A turning point has arrived, and the wheel is moving in your favor. What goes down is coming up, and what seemed fixed is shifting beneath you. The Wheel of Fortune says: do not grip the old position, ride the new one.",
      it: "È arrivato un punto di svolta, e la ruota gira a tuo favore. Ciò che scendeva risale, e ciò che sembrava fisso si sta spostando sotto di te. La Ruota della Fortuna dice: non aggrapparti alla vecchia posizione, cavalca quella nuova."
    },
    reversed: {
      en: "You are resisting a change that is already underway, and the resistance is the suffering. The wheel turns whether you hold on or not. The Wheel reversed asks you to stop fighting the cycle and start reading where it is trying to carry you.",
      it: "Stai resistendo a un cambiamento già in corso, e la resistenza è la sofferenza. La ruota gira che tu ti aggrappi o no. La Ruota rovesciata ti chiede di smettere di combattere il ciclo e iniziare a leggere dove sta cercando di portarti."
    }
  },
  {
    key: "justice",
    names: ["Justice", "Adjustment"],
    essence: { en: "Truth, fairness, and the law of cause meeting effect.", it: "Verità, equità e la legge della causa che incontra l'effetto." },
    upright: {
      en: "The truth is coming into balance, and the scales are reading the situation clearly. Justice says that what you have set in motion is now returning to you, in both its weight and its gift. Stand in honesty and let the fair reckoning do its work.",
      it: "La verità sta tornando in equilibrio, e la bilancia legge la situazione con chiarezza. La Giustizia dice che ciò che hai messo in moto ora ti ritorna, nel suo peso e nel suo dono. Stai nell'onestà e lascia che il giusto resoconto faccia il suo lavoro."
    },
    reversed: {
      en: "Something is out of balance — an unfairness, a dishonesty, or an accountability you are avoiding. The scales are tilted, and you know which way. Justice reversed asks you to right the weight before the situation rights it for you.",
      it: "Qualcosa è fuori equilibrio — un'ingiustizia, una disonestà o una responsabilità che stai evitando. La bilancia pende, e sai da che parte. La Giustizia rovesciata ti chiede di riequilibrare il peso prima che la situazione lo faccia al posto tuo."
    }
  },
  {
    key: "hanged",
    names: ["The Hanged Man"],
    essence: { en: "Surrender that becomes seeing — the pause that reveals the hidden angle.", it: "La resa che diventa visione — la pausa che svela l'angolo nascosto." },
    upright: {
      en: "You are being asked to let go of the struggle and see this from underneath. The Hanged Man is the sacred pause, the willingness to be suspended until the new perspective arrives. Stop pushing; the revelation is in the waiting.",
      it: "Ti si chiede di lasciare la lotta e guardare questa da sotto. L'Appeso è la pausa sacra, la disponibilità a restare sospeso finché non arriva la nuova prospettiva. Smetti di spingere; la rivelazione è nell'attesa."
    },
    reversed: {
      en: "The pause has become a stall, and the surrender a disguise for avoidance. You are hanging but no longer learning from the hanging. The Hanged Man reversed asks you to come down, make the decision you have been deferring, and move.",
      it: "La pausa è diventata stallo, e la resa un travestimento dell'evitamento. Sei appeso ma non impari più dall'essere appeso. L'Appeso rovesciato ti chiede di scendere, prendere la decisione che rimandi e muoverti."
    }
  },
  {
    key: "death",
    names: ["Death"],
    essence: { en: "Transformation — the necessary ending that clears the ground for new life.", it: "Trasformazione — la fine necessaria che libera il terreno per la nuova vita." },
    upright: {
      en: "Something is completing, and the completion is the mercy, not the loss. Death is the scythe that cuts what is already dead so the living can grow. Do not mourn the form that is passing; bless it and let it go.",
      it: "Qualcosa si sta compiendo, e il compiersi è la misericordia, non la perdita. La Morte è la falce che taglia ciò che è già morto perché il vivo possa crescere. Non piangere la forma che passa; benediscila e lasciala andare."
    },
    reversed: {
      en: "You are holding on to something that has already ended, and the holding is the decay. The transformation is being resisted, and the resistance is prolonging the pain. Death reversed asks you to stop propping up the dead thing and let the new life arrive.",
      it: "Ti aggrappi a qualcosa che è già finito, e l'aggrapparti è il marcire. La trasformazione viene resistita, e la resistenza prolunga il dolore. La Morte rovesciata ti chiede di smettere di sorreggere la cosa morta e lasciar arrivare la nuova vita."
    }
  },
  {
    key: "temperance",
    names: ["Temperance", "Art"],
    essence: { en: "The alchemy of balance — opposites blended into a new wholeness.", it: "L'alchimia dell'equilibrio — gli opposti fusi in una nuova interezza." },
    upright: {
      en: "You are being asked to blend, not choose — to find the middle way that holds both sides. Temperance is the patient alchemy that turns two into a third, better thing. Move slowly, mix with care, and let the harmony ripen.",
      it: "Ti si chiede di fondere, non di scegliere — di trovare la via di mezzo che tiene entrambi i lati. La Temperanza è l'alchimia paziente che trasforma due in una terza cosa migliore. Muoviti lentamente, mescola con cura e lascia maturare l'armonia."
    },
    reversed: {
      en: "An excess or imbalance has set in — too much of one thing, not enough of another. The alchemy has stalled and the mixture is separating. Temperance reversed asks you to re-find the measure, the patience, and the middle ground you lost.",
      it: "Si è insediato un eccesso o uno squilibrio — troppo di una cosa, troppo poco di un'altra. L'alchimia si è fermata e la miscela si sta separando. La Temperanza rovesciata ti chiede di ritrovare la misura, la pazienza e il terreno di mezzo che hai perduto."
    }
  },
  {
    key: "devil",
    names: ["The Devil"],
    essence: { en: "The chains we forge from attachment, fear, and the story that we are trapped.", it: "Le catene che forgiavamo con l'attaccamento, la paura e la storia di essere intrappolati." },
    upright: {
      en: "You are more bound to this than you want to admit — to a habit, a fear, a story about what you need. The Devil shows the chains, but look closely: the locks are open. The bondage is real, but so is your hand on the key.",
      it: "Sei più legato a questo di quanto tu voglia ammettere — a un'abitudine, una paura, una storia su ciò di cui hai bisogno. Il Diavolo mostra le catene, ma guarda bene: le serrature sono aperte. La prigionia è reale, ma lo è anche la tua mano sulla chiave."
    },
    reversed: {
      en: "The chains are loosening, and you are beginning to see they were never as locked as you thought. The Devil reversed is the first breath of freedom — the moment you reclaim the power you gave away. Walk out of the cage; the door was open the whole time.",
      it: "Le catene si stanno allentando, e inizi a vedere che non erano mai chiuse come credevi. Il Diavolo rovesciato è il primo respiro di libertà — il momento in cui riprendi il potere che avevi dato via. Esci dalla gabbia; la porta era aperta da sempre."
    }
  },
  {
    key: "tower",
    names: ["The Tower"],
    essence: { en: "The sudden truth that breaks what was built on a lie.", it: "La verità improvvisa che spezza ciò che era costruito su una menzogna." },
    upright: {
      en: "Something built on shaky ground is being struck down, and the fall is the clarity. The Tower is terrifying only to the structure that was hiding the truth. Let the false fall; what remains will be real, and real is what you can stand on.",
      it: "Qualcosa costruito su terreno instabile viene abbattuto, e la caduta è la chiarezza. La Torre terrorizza solo la struttura che nascondeva la verità. Lascia cadere il falso; ciò che resta sarà vero, e il vero è su cui puoi stare."
    },
    reversed: {
      en: "You are bracing against a change that is trying to save you, averting a fall that needs to happen. The fear of the upheaval is worse than the upheaval itself. The Tower reversed asks you to stop propping up the cracking wall and let it come down.",
      it: "Ti stai irrigidendo contro un cambiamento che cerca di salvarti, evitando una caduta che deve accadere. La paura del sommovimento è peggiore del sommovimento stesso. La Torre rovesciata ti chiede di smettere di sorreggere il muro che si crepa e lasciarlo cadere."
    }
  },
  {
    key: "star",
    names: ["The Star"],
    essence: { en: "Hope that returns after the storm — the light of renewal and faith.", it: "La speranza che ritorna dopo la tempesta — la luce del rinnovamento e della fede." },
    upright: {
      en: "After the breaking comes the healing, and the Star is the light that returns to the darkened sky. There is real hope here, not the brittle kind but the kind that has been through the night and survived. Open to the renewal that is trying to reach you.",
      it: "Dopo lo spezzarsi viene la guarigione, e la Stella è la luce che ritorna al cielo oscurato. C'è una speranza vera qui, non quella fragile ma quella che ha attraversato la notte ed è sopravvissuta. Apriti al rinnovamento che cerca di raggiungerti."
    },
    reversed: {
      en: "The faith has dimmed, and the hope that was there has been clouded by discouragement. You have lost the thread of light that was guiding you. The Star reversed asks you to look up again — the star has not gone out, you have stopped looking for it.",
      it: "La fede si è offuscata, e la speranza che c'era è stata coperta dallo scoraggiamento. Hai perso il filo di luce che ti guidava. La Stella rovesciata ti chiede di alzare di nuovo lo sguardo — la stella non si è spenta, hai smesso di cercarla."
    }
  },
  {
    key: "moon",
    names: ["The Moon"],
    essence: { en: "The realm of illusion, dream, and the truth that comes in sideways.", it: "Il regno dell'illusione, del sogno e della verità che arriva di traverso." },
    upright: {
      en: "Not everything here is as it appears, and the truth is arriving through feeling and dream rather than fact. The Moon lights a path that is real but shifting. Walk carefully, trust the intuition, and do not mistake the shadow for the thing itself.",
      it: "Non tutto qui è come appare, e la verità arriva attraverso la sensazione e il sogno più che attraverso il fatto. La Luna illumina un sentiero reale ma mutevole. Cammina con attenzione, fidati dell'intuizione e non scambiare l'ombra per la cosa stessa."
    },
    reversed: {
      en: "The fog is beginning to lift, and what was hidden is starting to show its face. The confusion that clouded you is clearing. The Moon reversed says: the fear was worse than the thing feared, and the truth, now visible, is gentler than the imagining.",
      it: "La nebbia inizia a sollevarsi, e ciò che era nascosto comincia a mostrare il volto. La confusione che ti offuscava si sta diradando. La Luna rovesciata dice: la paura era peggiore della cosa temuta, e la verità, ora visibile, è più dolce dell'immaginazione."
    }
  },
  {
    key: "sun",
    names: ["The Sun"],
    essence: { en: "Joy, clarity, and the warm truth that needs no explanation.", it: "Gioia, chiarezza e la verità calda che non ha bisogno di spiegazioni." },
    upright: {
      en: "This is the card of simple, radiant yes — joy, success, and the light that touches everything. The Sun asks nothing of you but to receive the warmth that is already here. Let yourself be glad; you have earned a clearing in the weather.",
      it: "Questa è la carta del sì semplice e radiante — gioia, successo e la luce che tocca tutto. Il Sole non ti chiede nulla se non di ricevere il calore che è già qui. Lasciati rallegrare; ti sei guadagnato uno squarcio nel cielo."
    },
    reversed: {
      en: "The joy is temporarily clouded, or the success is slower to arrive than you hoped. The light is there but something is standing between you and it. The Sun reversed asks you to find what is casting the shadow — it is smaller than the sun behind it.",
      it: "La gioia è temporaneamente offuscata, o il successo è più lento ad arrivare di quanto speravi. La luce c'è ma qualcosa si frappone tra te e lei. Il Sole rovesciato ti chiede di trovare ciò che proietta l'ombra — è più piccolo del sole che ha dietro."
    }
  },
  {
    key: "judgement",
    names: ["Judgement", "The Aeon"],
    essence: { en: "The call to rise, reckon, and be reborn into a truer self.", it: "Il richiamo a levarsi, fare i conti e rinascere in un sé più vero." },
    upright: {
      en: "A reckoning is sounding, and you are being called to rise into the next version of yourself. Judgement is the trumpet that says: the past is past, and the life you have been preparing for is now. Answer the call without looking back.",
      it: "Suona un resoconto, e sei chiamato a levarti nella prossima versione di te stesso. Il Giudizio è la tromba che dice: il passato è passato, e la vita per cui ti preparavi è ora. Rispondi al richiamo senza voltarti indietro."
    },
    reversed: {
      en: "You are refusing the call, or drowning the reckoning in self-judgement and regret. The awakening is being postponed by the fear of what it will ask. Judgement reversed asks you to stop punishing yourself for what was and step into what is trying to be born.",
      it: "Stai rifiutando il richiamo, o affoghi il resoconto nel giudizio su te stesso e nel rimpianto. Il risveglio viene rimandato dalla paura di ciò che chiederà. Il Giudizio rovesciato ti chiede di smettere di punirti per ciò che era e entrare in ciò che cerca di nascere."
    }
  },
  {
    key: "world",
    names: ["The World", "The Universe"],
    essence: { en: "Completion, wholeness, and the arrival at the end of a long road.", it: "Compimento, interezza e l'arrivo alla fine di una lunga strada." },
    upright: {
      en: "You are arriving, or about to arrive, at the completion of something you have carried a long way. The World is the dance at the end of the journey — wholeness, fulfilment, the circle closing. Receive the arrival; you have walked far enough to be here.",
      it: "Stai arrivando, o stai per arrivare, al compimento di qualcosa che hai portato a lungo. Il Mondo è la danza alla fine del viaggio — interezza, compimento, il cerchio che si chiude. Ricevi l'arrivo; hai camminato abbastanza per essere qui."
    },
    reversed: {
      en: "You are circling the last bend but not quite crossing — loose ends, delays, a reluctance to let it be done. The completion is near but not yet claimed. The World reversed asks you to tie the final thread and allow yourself to finish.",
      it: "Stai girando l'ultima curva ma senza ancora attraversare — fili pendenti, ritardi, una riluttanza a lasciar finire. Il compimento è vicino ma non ancora rivendicato. Il Mondo rovesciato ti chiede di legare l'ultimo filo e permetterti di finire."
    }
  }
];

// Build a name → entry lookup so the composer can find any card by any deck's name.
export const MAJOR_BY_NAME = {};
for (const entry of MAJOR_ARCANA) {
  for (const name of entry.names) {
    MAJOR_BY_NAME[name.toLowerCase()] = entry;
  }
}