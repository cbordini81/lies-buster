// Angel oracle card interpretation library — 44 cards, all upright (the angel
// deck has no reversals). Each entry carries an essence and a rich upright
// paragraph in English and Italian. The composer looks cards up by name.

export const ANGEL_BY_NAME = {
  "Archangel Michael": {
    essence: { en: "Protection, courage, and the sword that cuts away fear.", it: "Protezione, coraggio e la spada che taglia via la paura." },
    upright: { en: "Michael stands beside you with a shield and a sword, cutting through the fear that has been masquerading as caution. You are protected — more than you know, and braver than you feel. Call on this courage and step forward; the danger is smaller than the story you have been telling about it.", it: "Michele sta al tuo fianco con scudo e spada, recidendo la paura che si mascherava da prudenza. Sei protetto — più di quanto sai, e più coraggioso di quanto senti. Chiama questo coraggio e fai un passo avanti; il pericolo è più piccolo della storia che te ne raccontavi." }
  },
  "Archangel Raphael": {
    essence: { en: "Healing of body and heart, and the guidance that restores wholeness.", it: "Guarigione del corpo e del cuore, e la guida che restituisce l'integrità." },
    upright: { en: "Raphael's green light is moving through the wound you have been carrying, asking you to let it be healed and not just endured. The healing is available — in the body, in the heart, in the space between you and what hurt you. Open to it; you do not have to mend this alone.", it: "La luce verde di Raffaele si muove attraverso la ferita che portavi, chiedendoti di lasciarla guarire e non solo sopportare. La guarigione è disponibile — nel corpo, nel cuore, nello spazio tra te e ciò che ti ha ferito. Apriti ad essa; non devi rimendere questo da solo." }
  },
  "Archangel Gabriel": {
    essence: { en: "Clear communication, sacred messages, and the conception of new beginnings.", it: "Comunicazione chiara, messaggi sacri e il concepimento di nuovi inizi." },
    upright: { en: "Gabriel is the trumpet of clear expression — a message is trying to come through you, and the time to speak or conceive it has arrived. Say what is true, even if your voice shakes. A new beginning is being announced; receive the word and let it take form.", it: "Gabriele è la tromba dell'espressione chiara — un messaggio cerca di attraversarti, ed è arrivato il tempo di dirlo o concepirlo. Dici ciò che è vero, anche se la voce ti trema. Un nuovo inizio viene annunciato; ricevi la parola e lascia che prenda forma." }
  },
  "Archangel Uriel": {
    essence: { en: "Wisdom, illumination, and the light that brings peace to the mind.", it: "Saggezza, illuminazione e la luce che porta pace alla mente." },
    upright: { en: "Uriel lights the corner of the mind that has been dim, bringing an idea or an insight that dissolves the confusion. The answer you have been circling is simpler than the circling. Let the light in; the clarity you seek is already forming behind the fog.", it: "Uriele illumina l'angolo della mente che era buio, portando un'idea o un'intuizione che scioglie la confusione. La risposta che stavi girando intorno è più semplice del girare. Lascia entrare la luce; la chiarezza che cerchi si sta già formando dietro la nebbia." }
  },
  "Archangel Chamuel": {
    essence: { en: "Love, the mending of relationships, and the finding of what was lost.", it: "Amore, la riparazione delle relazioni e il ritrovare ciò che era perduto." },
    upright: { en: "Chamuel walks through the space between hearts, mending what has frayed and finding what has been misplaced — a relationship, a peace, a part of yourself. Love is the bridge here, and it is stronger than the distance. Open the door you closed in fear; what you are looking for is closer than you think.", it: "Camiel cammina nello spazio tra i cuori, riparando ciò che si è sfilacciato e ritrovando ciò che era smarrito — una relazione, una pace, una parte di te. L'amore è il ponte qui, ed è più forte della distanza. Apri la porta che chiudesti per paura; ciò che cerchi è più vicino di quanto pensi." }
  },
  "Archangel Jophiel": {
    essence: { en: "Beauty, creativity, and the clearing of the mind's clutter.", it: "Bellezza, creatività e la pulizia del disordine della mente." },
    upright: { en: "Jophiel asks you to clear the clutter — the room, the thought, the habit that has buried the beauty underneath. Creativity returns the moment you make space for it. Surround yourself with what is beautiful and true, and let the ugly noise fall away.", it: "Jophiel ti chiede di ripulire il disordine — la stanza, il pensiero, l'abitudine che ha sepolto la bellezza sotto. La creatività torna nel momento in cui le fai spazio. Circondati di ciò che è bello e vero e lascia cadere il rumore brutto." }
  },
  "Archangel Zadkiel": {
    essence: { en: "Mercy, forgiveness, and the transmutation of resentment.", it: "Misericordia, perdono e la trasmutazione del risentimento." },
    upright: { en: "Zadkiel brings the mercy that does not erase what happened but releases you from carrying it. The forgiveness being asked of you is not for them; it is for you. Set down the resentment you have been wearing like armor; it was never protecting you, only weighing you down.", it: "Zadkiel porta la misericordia che non cancella ciò che è accaduto ma ti libera dal portarlo. Il perdono che ti si chiede non è per loro; è per te. Depone il risentimento che indossavi come armatura; non ti proteggeva, ti appesantiva soltanto." }
  },
  "Archangel Metatron": {
    essence: { en: "Spiritual alignment, sacred geometry, and the growth of the soul.", it: "Allineamento spirituale, geometria sacra e la crescita dell'anima." },
    upright: { en: "Metatron aligns you with the sacred pattern your soul came here to walk. There is a higher order trying to organize your life; let it. The growth being asked of you is real, and the geometry of your path is more intentional than the chaos suggests.", it: "Metatron ti allinea al disegno sacro che la tua anima venuta a percorrere. C'è un ordine superiore che cerca di organizzare la tua vita; lascialo fare. La crescita che ti si chiede è reale, e la geometria del tuo sentiero è più intenzionale di quanto il caos suggerisca." }
  },
  "Archangel Sandalphon": {
    essence: { en: "Prayer, music, and the grounding of spirit into earth.", it: "Preghiera, musica e il radicamento dello spirito nella terra." },
    upright: { en: "Sandalphon receives your prayers and weaves them into the music of the earth — your words are heard, even when the answer is silent. Ground yourself; the sacred is not only above but beneath your feet. Keep praying, keep listening, and trust that the melody is being composed.", it: "Sandalphon accoglie le tue preghiere e le intesse nella musica della terra — le tue parole sono ascoltate, anche quando la risposta è muta. Radicati; il sacro non è solo sopra ma sotto i tuoi piedi. Continua a pregare, ad ascoltare e fidati che la melodia si sta componendo." }
  },
  "Archangel Raziel": {
    essence: { en: "Secret wisdom, esoteric knowledge, and the magic of manifestation.", it: "Saggezza segreta, conoscenza esoterica e la magia della manifestazione." },
    upright: { en: "Raziel whispers a secret you are ready to understand — a piece of esoteric wisdom that unlocks what you have been struggling with. There is more to this than the surface, and you are being given a key. Study the mystery; the magic you are looking for is looking for you.", it: "Raziel sussurra un segreto che sei pronto a capire — un pezzo di saggezza esoterica che sblocca ciò con cui lottavi. C'è più di quanto sembri in superficie, e ti viene data una chiave. Studia il mistero; la magia che cerchi sta cercando te." }
  },
  "Archangel Haniel": {
    essence: { en: "Grace, lunar intuition, and the joy that returns with the cycle.", it: "Grazia, intuizione lunare e la gioia che ritorna con il ciclo." },
    upright: { en: "Haniel pours grace over the emotional tides you have been weathering, aligning you with the lunar rhythm of your own feeling. Joy is returning, quietly, like the moon after rain. Honor the cycles of your heart; the waning was never the end of the light.", it: "Haniel versa grazia sulle maree emotive che stavi attraversando, allineandoti al ritmo lunare del tuo sentire. La gioia ritorna, quieta, come la luna dopo la pioggia. Onora i cicli del tuo cuore; il calare non era mai la fine della luce." }
  },
  "Archangel Ariel": {
    essence: { en: "Nature, courage, and the abundance of the living earth.", it: "Natura, coraggio e l'abbondanza della terra vivente." },
    upright: { en: "Ariel roars with the lion's courage and the forest's abundance — you are held by the living world, not stranded in it. Step outside, feel the earth, and let the natural plenty remind you that scarcity is a story, not a truth. Be brave; the wild is on your side.", it: "Ariel ruggisce con il coraggio del leone e l'abbondanza della foresta — sei sostenuto dal mondo vivente, non abbandonato in esso. Esci, senti la terra e lascia che la naturale abbondanza ti ricordi che la scarsità è una storia, non una verità. Sii coraggioso; il selvatico è dalla tua." }
  },
  "Archangel Azrael": {
    essence: { en: "Comfort in grief and the peace of sacred transitions.", it: "Conforto nel lutto e la pace delle transizioni sacre." },
    upright: { en: "Azrael sits with you in the grief or the ending you are walking through, not to take it away but to companion you through it. The transition is sacred, even when it hurts. Let yourself feel the loss; the angel of the threshold is making sure you do not cross it alone.", it: "Azrael siede con te nel lutto o nella fine che stai attraversando, non per portarli via ma per farti compagnia. La transizione è sacra, anche quando fa male. Lasciati sentire la perdita; l'angelo della soglia si assicura che non la attraversi da solo." }
  },
  "Archangel Jeremiel": {
    essence: { en: "Life review, mercy, and the positive change born of reflection.", it: "Bilancio di vita, misericordia e il cambiamento positivo nato dalla riflessione." },
    upright: { en: "Jeremiel invites you to look back with mercy, not punishment — to review the road and find the lesson, not the shame. The reflection being asked of you is the doorway to positive change. Be gentle with what you see; the past was the teacher, not the judge.", it: "Jeremiel ti invita a guardare indietro con misericordia, non punizione — a rivedere la strada e trovare la lezione, non la vergogna. La riflessione che ti si chiede è la porta del cambiamento positivo. Sii dolce con ciò che vedi; il passato era il maestro, non il giudice." }
  },
  "Archangel Nathaniel": {
    essence: { en: "Passion, purification, and the divine fire of transformation.", it: "Passione, purificazione e il fuoco divino della trasformazione." },
    upright: { en: "Nathaniel kindles the divine fire within you — the passion that has been banked is being called back to full flame. Let the fire purify what is false and ignite what is true. Do not be afraid of your own heat; it is the forge of your transformation.", it: "Nathaniel accende il fuoco divino dentro di te — la passione che era stata smorzata viene richiamata a fiamma piena. Lascia che il fuoco purifichi il falso e accenda il vero. Non temere il tuo calore; è la fucina della tua trasformazione." }
  },
  "Archangel Raguel": {
    essence: { en: "Justice and harmony in relationships, the fairness that mends.", it: "Giustizia e armonia nelle relazioni, l'equità che ripara." },
    upright: { en: "Raguel brings justice into the relationship that has been out of balance, restoring harmony through fairness rather than force. Speak the truth that rights the scale. The peace being offered here is real, but it requires honesty to hold it.", it: "Raguel porta giustizia nella relazione che era fuori equilibrio, ripristinando l'armonia attraverso l'equità più che la forza. Dici la verità che raddrizza la bilancia. La pace che ti si offre qui è reale, ma richiede onestà per reggerla." }
  },
  "Archangel Sariel": {
    essence: { en: "Guidance, divine order, and the clarity of purpose.", it: "Guida, ordine divino e la chiarezza del proposito." },
    upright: { en: "Sariel aligns you with the divine order that has been trying to clarify your purpose. You are not lost; you are being repositioned. Trust the guidance that is quietly arranging the pieces; the picture they form is more coherent than you can yet see.", it: "Sariel ti allinea all'ordine divino che cercava di chiarire il tuo proposito. Non sei perso; sei riposizionato. Fidati della guida che sta disponendo i pezzi in silenzio; il quadro che formano è più coerente di quanto tu possa ancora vedere." }
  },
  "Archangel Remiel": {
    essence: { en: "Hope, divine visions, and the awakening of the soul.", it: "Speranza, visioni divine e il risveglio dell'anima." },
    upright: { en: "Remiel lifts your eyes to the horizon where hope lives, bringing a vision that reawakens the part of you that had stopped believing. The awakening is real; the vision is a message, not a fantasy. Let the hope re-enter; it was never naive, only resting.", it: "Remiel alza i tuoi occhi all'orizzonte dove abita la speranza, portando una visione che risveglia la parte di te che aveva smesso di credere. Il risveglio è reale; la visione è un messaggio, non una fantasia. Lascia che la speranza rientri; non era mai ingenua, solo in riposo." }
  },
  "Guardian Angel": {
    essence: { en: "Your personal protector, offering comfort and safe passage.", it: "Il tuo protettore personale, che offre conforto e passaggio sicuro." },
    upright: { en: "Your Guardian Angel is closer than your breath, watching over the passage you are walking and keeping the way safe. You are not alone in this; you never were. Ask for help and it is given; the protection around you is more real than the fear inside you.", it: "Il tuo Angelo Custode è più vicino del tuo respiro, veglia sul passaggio che stai percorrendo e tiene la via al sicuro. Non sei solo in questo; non lo sei mai stato. Chiedi aiuto e ti è dato; la protezione intorno a te è più reale della paura dentro di te." }
  },
  "Angel of Love": {
    essence: { en: "The opening of the heart and the magnetism of self-love.", it: "L'apertura del cuore e il magnetismo dell'amore per sé." },
    upright: { en: "The Angel of Love opens the heart that has been guarding itself, reminding you that self-love is the magnet that draws all other love to you. Soften the armor; the love you seek is seeking you, but it cannot enter a closed door. Love yourself first, and the rest follows like dawn.", it: "L'Angelo dell'Amore apre il cuore che si stava custodendo, ricordandoti che l'amore per sé è il magnete che attira ogni altro amore. Addolcisci l'armatura; l'amore che cerchi ti cerca, ma non può entrare da una porta chiusa. Ama te stesso prima, e il resto segue come l'alba." }
  },
  "Angel of Peace": {
    essence: { en: "Inner calm, resolution, and the serenity that settles the waters.", it: "Calma interiore, risoluzione e la serenità che quieta le acque." },
    upright: { en: "The Angel of Peace breathes calm over the turmoil, offering the resolution that comes not from winning but from releasing. Let the fight go; the peace you are looking for is not at the end of the battle, it is underneath it. Be still, and the waters will clear on their own.", it: "L'Angelo della Pace respira calma sul tumulto, offrendo la risoluzione che non viene dal vincere ma dal lasciare. Lascia andare la lotta; la pace che cerchi non è alla fine della battaglia, è sotto di essa. Stai fermo, e le acque si chiariranno da sole." }
  },
  "Angel of Hope": {
    essence: { en: "Optimism, the light ahead, and the renewal of faith.", it: "Ottimismo, la luce davanti e il rinnovarsi della fede." },
    upright: { en: "The Angel of Hope points to the light you cannot quite see yet but that is already on its way to you. Faith is being renewed; let the old discouragement go. The dawn is real, even before the sky brightens; keep walking toward it.", it: "L'Angelo della Speranza indica la luce che non vedi ancora ma che sta già venendo verso di te. La fede si rinnova; lascia andare il vecchio scoraggiamento. L'alba è reale, anche prima che il cielo si schiarisca; continua a camminare verso di essa." }
  },
  "Angel of Joy": {
    essence: { en: "Delight, gratitude, and the lightness that returns to the heart.", it: "Gioia, gratitudine e la leggerezza che torna al cuore." },
    upright: { en: "The Angel of Joy lifts the heaviness you have been carrying and reminds you that delight is your birthright, not a reward you must earn. Let yourself be glad; the gratitude will follow the lightness. Joy is not frivolous here; it is the medicine.", it: "L'Angelo della Gioia solleva il peso che portavi e ti ricorda che la letizia è un tuo diritto, non un premio da meritare. Lasciati rallegrare; la gratitudine seguirà la leggerezza. La gioia non è frivola qui; è la medicina." }
  },
  "Angel of Healing": {
    essence: { en: "Restoration, wholeness, and the soothing energy that mends.", it: "Restaurazione, interezza e l'energia lenitiva che ripara." },
    upright: { en: "The Angel of Healing pours a soothing balm over the wound, restoring wholeness to what was split. The mending is underway; do not pick at it. Be gentle with yourself; the healing asks for time, tenderness, and trust in the process.", it: "L'Angelo della Guarigione versa un balsamo lenitivo sulla ferita, restituendo interezza a ciò che era spaccato. La riparazione è in corso; non grattarla. Sii dolce con te stesso; la guarigione chiede tempo, tenerezza e fiducia nel processo." }
  },
  "Angel of Abundance": {
    essence: { en: "Flow, prosperity, and the generous giving and receiving.", it: "Flusso, prosperità e il dare e ricevere generoso." },
    upright: { en: "The Angel of Abundance opens the flow that has been dammed, reminding you that prosperity is a current, not a stash. Give and receive freely; the flow is what makes the abundance, not the holding. Trust the river; it is fuller than your fear of running dry.", it: "L'Angelo dell'Abbondanza apre il flusso che era stato sbarrato, ricordandoti che la prosperità è una corrente, non una scorta. Dài e ricevi liberamente; è il flusso che fa l'abbondanza, non il trattenere. Fidati del fiume; è più pieno della tua paura di prosciugare." }
  },
  "Angel of Clarity": {
    essence: { en: "Clear seeing, truth, and the light that disperses confusion.", it: "Visione chiara, verità e la luce che disperde la confusione." },
    upright: { en: "The Angel of Clarity sweeps the fog from your mind, revealing the truth that was always there beneath the confusion. See clearly now; the deception, yours or another's, cannot survive the light. Trust what you see; the clarity is the truth, and the truth is your friend.", it: "L'Angelo della Chiarezza spazza la nebbia dalla mente, rivelando la verità che era sempre lì sotto la confusione. Vedi chiaro ora; l'inganno, tuo o altrui, non sopravvive alla luce. Fidati di ciò che vedi; la chiarezza è la verità, e la verità è tua amica." }
  },
  "Angel of Courage": {
    essence: { en: "The brave heart that steps forward without being fearless.", it: "Il cuore coraggioso che fa un passo senza essere senza paura." },
    upright: { en: "The Angel of Courage does not remove your fear; it walks with you through it. The step you are afraid to take is the one that will change everything. Be brave; courage is not the absence of fear but the willingness to move with your heart open anyway.", it: "L'Angelo del Coraggio non toglie la tua paura; cammina con te attraverso di essa. Il passo che temi di fare è quello che cambierà tutto. Sii coraggioso; il coraggio non è l'assenza di paura ma la disponibilità a muoversi con il cuore aperto comunque." }
  },
  "Angel of Patience": {
    essence: { en: "Divine timing, trust, and the grace of waiting without anxiety.", it: "Tempismo divino, fiducia e la grazia di attendere senza ansia." },
    upright: { en: "The Angel of Patience asks you to trust the timing of what is unfolding, even when it is slower than your urgency. The wait is not a denial; it is a ripening. Let go of the need to force the hour; the right moment is being prepared for you.", it: "L'Angelo della Pazienza ti chiede di fidarti del tempismo di ciò che si dispiega, anche quando è più lento della tua urgenza. L'attesa non è un rifiuto; è una maturazione. Lascia andare il bisogno di forzare l'ora; il momento giusto si sta preparando per te." }
  },
  "Angel of Forgiveness": {
    essence: { en: "Release, mercy, and the freeing of the heart from resentment.", it: "Liberazione, misericordia e il liberare il cuore dal risentimento." },
    upright: { en: "The Angel of Forgiveness offers the mercy that frees you from the weight of what was done to you. Forgiveness is not approval; it is the decision to stop drinking the poison and waiting for the other to die. Set it down; your heart is too precious to carry that.", it: "L'Angelo del Perdono offre la misericordia che ti libera dal peso di ciò che ti è stato fatto. Perdonare non è approvare; è la decisione di smettere di bere il veleno aspettando che l'altro muoia. Depolo; il tuo cuore è troppo prezioso per portarlo." }
  },
  "Angel of Protection": {
    essence: { en: "The shield that watches over you and keeps the way safe.", it: "Lo scudo che veglia su di te e tiene la via al sicuro." },
    upright: { en: "The Angel of Protection wraps a shield around you, ensuring that what you fear cannot reach the core of you. You are watched over; the exposure you feel is not the whole truth. Rest in the knowledge that you are kept; the danger is passing and the guardian is not.", it: "L'Angelo della Protezione avvolge uno scudo intorno a te, assicurando che ciò che temi non possa raggiungere il tuo centro. Sei vegliato; l'esposizione che senti non è tutta la verità. Riposa nella consapevolezza che sei custodito; il pericolo passa, il guardiano no." }
  },
  "Angel of Wisdom": {
    essence: { en: "Deep knowing, discernment, and the inner teacher who sees truly.", it: "Sapere profondo, discernimento e il maestro interiore che vede con verità." },
    upright: { en: "The Angel of Wisdom connects you to the deep knowing that lives beneath your opinions and your fears. The discernment you need is already inside you; stop looking outside for it. Trust the quiet teacher; it has been right more often than the loud voices have.", it: "L'Angelo della Saggezza ti collega al sapere profondo che vive sotto le tue opinioni e le tue paure. Il discernimento che ti serve è già dentro di te; smetti di cercarlo fuori. Fidati del maestro quieto; ha avuto ragione più spesso delle voci forti." }
  },
  "Angel of Truth": {
    essence: { en: "Honesty, authenticity, and the light that reveals the real.", it: "Onestà, autenticità e la luce che rivela il reale." },
    upright: { en: "The Angel of Truth asks you to stop hiding — from yourself, from others, from the reality of the situation. The truth will set you free, but first it may unsettle you; let it. Speak and live what is true; the authenticity is the freedom you have been seeking.", it: "L'Angelo della Verità ti chiede di smettere di nasconderti — da te, dagli altri, dalla realtà della situazione. La verità ti farà libero, ma prima potrebbe scombussolarti; lasciala fare. Dici e vivi ciò che è vero; l'autenticità è la libertà che cercavi." }
  },
  "Angel of New Beginnings": {
    essence: { en: "Fresh start, dawn, and the grace of a second chance.", it: "Nuovo inizio, aurora e la grazia di una seconda possibilità." },
    upright: { en: "The Angel of New Beginnings opens the door you thought was closed, offering a dawn that wipes the slate without erasing the lesson. The second chance is real; take it with both hands. You are not starting over from nothing; you are starting over from wisdom.", it: "L'Angelo dei Nuovi Inizi apre la porta che credevi chiusa, offrendo un'aurora che cancella la lavagna senza cancellare la lezione. La seconda possibilità è reale; raccoglila con entrambe le mani. Non ricominci da zero; ricominci dalla saggezza." }
  },
  "Angel of Release": {
    essence: { en: "Letting go, surrender, and the freedom that follows.", it: "Lasciare andare, resa e la libertà che segue." },
    upright: { en: "The Angel of Release asks you to open your hand and let what you have been gripping so tightly fall away. The freedom you seek is on the other side of the letting go. It will feel like loss for a moment, and then it will feel like flight.", it: "L'Angelo del Rilascio ti chiede di aprire la mano e lasciar cadere ciò che stringevi così forte. La libertà che cerchi è dall'altra parte del lasciare. Sembrerà perdita per un momento, e poi sembrerà volo." }
  },
  "Angel of Surrender": {
    essence: { en: "Trusting the divine and letting go of the need to control.", it: "Fidarsi del divino e lasciare il bisogno di controllare." },
    upright: { en: "The Angel of Surrender invites you to stop managing the universe and trust the larger hand that is already holding you. The control was never real; the surrender is. Let go of the reins; the path knows where it is going even when you do not.", it: "L'Angelo della Resa ti invita a smettere di gestire l'universo e fidarti della mano più grande che già ti regge. Il controllo non era mai reale; la resa sì. Lascia le redini; il sentiero sa dove va anche quando tu no." }
  },
  "Angel of Faith": {
    essence: { en: "Trust, belief, and the courage to walk forward unseen.", it: "Fiducia, credere e il coraggio di camminare senza vedere." },
    upright: { en: "The Angel of Faith asks you to believe in the bridge even when you cannot see the other side. The trust you are being asked for is not blind; it is informed by everything that has ever worked out before. Walk forward; the next stone appears only when you step.", it: "L'Angelo della Fede ti chiede di credere nel ponte anche quando non vedi l'altra sponda. La fiducia che ti si chiede non è cieca; è informata da tutto ciò che ha già funzionato prima. Cammina avanti; la pietra successiva appare solo quando fai il passo." }
  },
  "Angel of Light": {
    essence: { en: "Illumination, divine presence, and the guidance that dispels darkness.", it: "Illuminazione, presenza divina e la guida che disperde l'oscurità." },
    upright: { en: "The Angel of Light floods the dark corner with illumination, showing that the darkness was never the thing itself, only the absence of light. You are not lost; you are being lit. Follow the glow; it is leading you home to the truth that was always shining.", it: "L'Angelo della Luce inonda di illuminazione l'angolo buio, mostrando che l'oscurità non era mai la cosa stessa, solo l'assenza di luce. Non sei perso; sei illuminato. Segui il bagliore; ti conduce a casa, alla verità che splendeva sempre." }
  },
  "Angel of Mercy": {
    essence: { en: "Compassion, grace, and the gentle relief that softens the hard.", it: "Compassione, grazia e il sollievo gentile che ammorbidisce il duro." },
    upright: { en: "The Angel of Mercy pours compassion over the harsh judgement you have been holding — against yourself or another — and offers the relief of a softer view. Be merciful; the hardness was protecting you, but it was also imprisoning you. Let the grace in; you are allowed to be gentle.", it: "L'Angelo della Misericordia versa compassione sul giudizio duro che tenevi — verso te o un altro — e offre il sollievo di uno sguardo più dolce. Sii misericordioso; la durezza ti proteggeva, ma ti imprigionava anche. Lascia entrare la grazia; ti è permesso essere gentile." }
  },
  "Angel of Strength": {
    essence: { en: "Inner power, endurance, and the support that holds you up.", it: "Potere interiore, resistenza e il sostegno che ti regge." },
    upright: { en: "The Angel of Strength lends you the endurance to carry what is heavy and the power to set down what is not yours to carry. You are stronger than the weight you feel; and you are supported in the carrying. Stand; the strength is flowing in even as you feel it flowing out.", it: "L'Angelo della Forza ti presta la resistenza per portare ciò che è pesante e il potere di deporre ciò che non è tuo da portare. Sei più forte del peso che senti; e sei sostenuto nel portare. Alzati; la forza entra anche mentre la senti uscire." }
  },
  "Angel of Transformation": {
    essence: { en: "Change, becoming, and the alchemy that turns old into new.", it: "Cambiamento, divenire e l'alchimia che muta il vecchio in nuovo." },
    upright: { en: "The Angel of Transformation stands at the alchemical fire, turning the old you into the new one through the change you are walking through. Do not resist the becoming; the form you are leaving was a chrysalis, not a home. Let the change do its work; the wings are forming.", it: "L'Angelo della Trasformazione sta al fuoco alchemico, mutando il vecchio te nel nuovo attraverso il cambiamento che stai attraversando. Non resistere al divenire; la forma che lasci era un crisalide, non una casa. Lascia che il cambiamento faccia il suo lavoro; le ali si stanno formando." }
  },
  "Angel of Dreams": {
    essence: { en: "Messages from the soul, vision, and the intuition that speaks in sleep.", it: "Messaggi dell'anima, visione e l'intuizione che parla nel sonno." },
    upright: { en: "The Angel of Dreams brings a message from the deep — a dream, an intuition, a knowing that arrived in the night and is asking for your attention. Listen to the symbol; the soul is speaking in the only language that can reach past your defenses. Write it down; the message is for you.", it: "L'Angelo dei Sogni porta un messaggio dal profondo — un sogno, un'intuizione, un sapere arrivato nella notte e che chiede la tua attenzione. Ascolta il simbolo; l'anima parla nell'unica lingua che può superare le tue difese. Scrivilo; il messaggio è per te." }
  },
  "Angel of Miracles": {
    essence: { en: "Unexpected grace and the impossible made possible.", it: "Grazia inattesa e l'impossibile reso possibile." },
    upright: { en: "The Angel of Miracles reminds you that the impossible is not a fact; it is only a prediction made by the part of you that has forgotten how the universe works. Expect the unexpected; the grace is already in motion. Do not let cynicism talk you out of the wonder that is on its way.", it: "L'Angelo dei Miracoli ti ricorda che l'impossibile non è un fatto; è solo una previsione della parte di te che ha dimenticato come funziona l'universo. Aspettati l'inaspettato; la grazia è già in moto. Non lasciare che il cinismo ti parli via dalla meraviglia che sta arrivando." }
  },
  "Angel of Gratitude": {
    essence: { en: "Thankfulness, the abundance mindset, and the blessing of what is.", it: "Riconoscenza, mentalità dell'abbondanza e la benedizione di ciò che è." },
    upright: { en: "The Angel of Gratitude turns your eyes to what is already here, already good, already enough. The thankfulness is not a denial of what is hard; it is the recognition that the hard is not the whole. Count the blessings; the counting itself multiplies them.", it: "L'Angelo della Gratitudine volge i tuoi occhi a ciò che è già qui, già buono, già abbastanza. La riconoscenza non è una negazione di ciò che è duro; è il riconoscere che il duro non è il tutto. Conta le benedizioni; il contare stesso le moltiplica." }
  },
  "Angel of Compassion": {
    essence: { en: "Tenderness, empathy, and the kindness that softens the hard edges.", it: "Tenerezza, empatia e la gentilezza che ammorbidisce i bordi duri." },
    upright: { en: "The Angel of Compassion asks you to be tender — with yourself first, and then with the others who are also struggling. The kindness is not weakness; it is the strongest thing in the room. Soften the judgement; everyone you meet is fighting a battle you cannot see.", it: "L'Angelo della Compassione ti chiede di essere tenero — con te stesso prima, e poi con gli altri che lottano a loro volta. La gentilezza non è debolezza; è la cosa più forte nella stanza. Ammorbidisci il giudizio; ognuno che incontri combatte una battaglia che non puoi vedere." }
  }
};