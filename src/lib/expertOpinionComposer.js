// Client-side deterministic Expert Opinion composer — McConaughey voice.
// Port of base44/functions/expert-opinion/composer.ts.
// Texas storyteller, surfer-philosopher, earnest without irony. Slow,
// deliberate tempo, concrete images, long sentences that build and snap
// shut on a short declarative. Warm without being soft, grounded without
// being clinical. EN/IT/ES. No LLM, no network call — instant.

import { THEMES, topThemes } from "./deceptionThemes";

// Nine openings scaled from lighthearted (truthful) to concerned (deceitful).
const OPENINGS = {
  en: [
    "Pull up a chair, {name}. Sun's doing that slow dip toward the horizon, and this message here — it reads easy, like an open road on a clear afternoon.",
    "Sit a spell, {name}. Got the message laid out here, and the weather on it's fair — a few clouds maybe, but the road's wide open.",
    "Settle in, {name}. Message's laid out here, and the road mostly runs clear — though I'm seeing a small shadow or two cross it I want to point out before you drive on.",
    "Take a seat, {name}. Laid this message out on the porch between us, and I'll tell you straight — there's a couple of caution lights flickering on the dash I want to walk through with you.",
    "Come on over, {name}. Got this message in front of me, and I'll be plain — the weather's turning on it, a few caution lights coming on that we need to look at steady.",
    "Pull in close, {name}. Set this message down right here where we can both see it, because the wipers are working harder than I'd like, and there's a few things on this road worth slowing down for.",
    "Have a seat right here, {name}. I've read this message twice now, and the wipers are kicking on, the dash showing more yellow than I'd like — let's walk through it together before you go any further down this road.",
    "Come sit, {name}. I've got this message here, and I'm not gonna sugarcoat it — the dash is lit up yellow and red, the wipers going hard, and I want you steady before we walk through what's on this road.",
    "Pull up, {name}, and hear me out. This message here, it's the kind you read with both hands on the wheel and your eyes wide — the road's gone dark in places, and I want to walk you through every caution light on it, slow and steady.",
  ],
  it: [
    "Accomodati, {name}. Il sole sta calando lento verso l'orizzonte, e questo messaggio — si legge facile, come una strada aperta in un pomeriggio limpido.",
    "Mettiti comodo, {name}. Ho il messaggio qui davanti, e il tempo è sereno — qualche nuvola forse, ma la strada è spalancata.",
    "Siediti un attimo, {name}. Il messaggio è qui, e la strada scorre quasi tutta chiara — anche se vedo un'ombra o due attraversarla che voglio segnalarti prima di andare avanti.",
    "Accomodati, {name}. Ho steso questo messaggio sul tavolo tra noi, e te lo dico chiaro — ci sono un paio di luci di cautela che lampeggiano sul cruscotto che voglio guardare con te.",
    "Vieni qui, {name}. Ho questo messaggio davanti, e sarò franco — il tempo sta girando, qualche luce di cautela si sta accendendo e dobbiamo guardarla con attenzione.",
    "Avvicinati, {name}. Ho posato questo messaggio qui dove possiamo vederlo entrambi, perché i tergicristalli lavorano più del dovuto, e ci sono un paio di cose su questa strada per cui vale la pena rallentare.",
    "Siediti proprio qui, {name}. Ho letto questo messaggio due volte, e i tergicristalli stanno andando, il cruscotto mostra più giallo di quanto vorrei — guardiamolo insieme prima di proseguire su questa strada.",
    "Vieni a sederti, {name}. Ho questo messaggio qui, e non te la addolcirò — il cruscotto è acceso di giallo e rosso, i tergicristalli vanno forte, e voglio che tu sia saldo prima di attraversare ciò che c'è su questa strada.",
    "Avvicinati, {name}, e ascoltami. Questo messaggio è di quelli che si leggono con le due mani sul volante e gli occhi bene aperti — la strada si è fatta buia in alcuni punti, e voglio attraversare con te ogni luce di cautela, lenta e ferma.",
  ],
  es: [
    "Acércate, {name}. El sol va cayendo despacio hacia el horizonte, y este mensaje — se lee fácil, como un camino abierto en una tarde despejada.",
    "Siéntate un rato, {name}. Tengo el mensaje aquí, y el clima es sereno — alguna nube quizá, pero el camino está abierto.",
    "Acomódate, {name}. El mensaje está aquí, y el camino casi todo va claro — aunque veo una sombra o dos cruzándolo que quiero señalarte antes de seguir.",
    "Toma asiento, {name}. Puse este mensaje en la mesa entre nosotros, y te lo digo claro — hay un par de luces de precaución parpadeando en el tablero que quiero ver contigo.",
    "Ven acá, {name}. Tengo este mensaje enfrente, y seré franco — el clima está cambiando, algunas luces de precaución se encienden y hay que mirarlas con atención.",
    "Acércate más, {name}. Puse este mensaje aquí donde los dos podemos verlo, porque los limpiaparabrisas van más fuerte de lo que me gustaría, y hay un par de cosas en este camino por las que vale la pena ir despacio.",
    "Siéntate justo aquí, {name}. He leído este mensaje dos veces, y los limpiaparabrisas van, el tablero muestra más amarillo del que me gustaría — veámoslo juntos antes de seguir por este camino.",
    "Ven, siéntate, {name}. Tengo este mensaje aquí, y no te lo voy a endulzar — el tablero está encendido en amarillo y rojo, los limpiaparabrisas van fuerte, y quiero que estés firme antes de cruzar lo que hay en este camino.",
    "Acércate, {name}, y escúchame. Este mensaje es de los que se leen con las dos manos en el volante y los ojos bien abiertos — el camino se ha oscurecido en partes, y quiero cruzar contigo cada luz de precaución, despacio y firme.",
  ],
};

const CLOSINGS = {
  en: {
    clean: [
      "The road is open, the weather's clear — take it for what it is and let it be easy.",
      "Nothing here asks you to read between the lines. Let it be light, and let it be simple.",
      "The message reads fair and plain. You can trust that, and you can let it rest.",
      "You can set this one down easy. It's just what it says it is — no hidden weight, no second meaning to carry home.",
      "This one's a greenlight. Drive on through and don't give it a second thought.",
      "Sometimes a message is just a message, and this is one of those. Let it be what it is, and let yourself be easy about it.",
      "The air's clear on this one. Take it straight, no need to hold your breath or look over your shoulder.",
    ],
    low: [
      "The road is mostly open, but keep your hands on the wheel and your eyes on it.",
      "A few small things add up to a mild caution — nothing that screams, but enough to read it twice.",
      "You can take it for what it is and still keep your eyes open. The mostly is the part to watch.",
      "It's not a greenlight and it's not a red light — it's a steady yellow, and a steady yellow asks you to ease off and take a breath.",
      "The message is mostly what it says it is. Mostly is a kind of honesty, but it's not the whole kind, and that's worth knowing.",
      "Don't hand it a free pass and don't build a case on it. Hold it at arm's length, read it twice, and let your eyes do the work.",
      "The weather's fair with a haze on it — not a storm, not a clear sky. Keep your jacket close and drive on.",
    ],
    moderate: [
      "Seeing the pattern clear is its own kind of strength, and your worth isn't tied to the weather someone else is driving through.",
      "Another person's words reveal their own state, not your value. You can hold that steady and keep your feet on the ground.",
      "What showed up here is about them, not about you. Seeing it clearly is the strength — carry that and let the rest fall where it will.",
      "You're standing on solid ground here, even if the message isn't. What you noticed is real, and noticing it is what keeps you steady.",
      "The weather in this message is someone else's, not yours to carry. You can see it for what it is and still keep your own sky clear.",
      "There's no need to take on what's being handed to you. You can see the pattern, name it, and let it sit where it belongs — with the one who sent it.",
    ],
    high: [
      "You deserve honesty, and what was sent your way says everything about the sender and nothing about you. Hold that like a truth you'd hand somebody on a hard day.",
      "Another person's words reveal their own state, not your value. What landed on you belongs to the one who sent it, and you are allowed to set it down.",
      "What came your way is their weather, not yours. You deserve honesty, and the absence of it says everything about them and nothing about you.",
      "You don't have to carry the weight of someone else's dishonesty. You can set it down right here, and walk on lighter for it.",
      "This is the kind of message that tests your footing, but your footing is sound. You get to choose what you hold and what you let fall.",
      "When the words don't match the truth, that's a story about the teller, not the listener. You're allowed to close the book on it and rest.",
    ],
  },
  it: {
    clean: [
      "La strada è aperta, il tempo è sereno — prendilo per quello che è e lascia che sia facile.",
      "Non c'è nulla qui che ti chieda di leggere tra le righe. Lascialo essere leggero, e lascialo essere semplice.",
      "Il messaggio si legge onesto e piano. Puoi fidartene, e puoi lasciarlo riposare.",
      "Puoi posarlo senza peso. È semplicemente ciò che dice — nessun peso nascosto, nessun secondo significato da portare a casa.",
      "Questo è un semaforo verde. Passa oltre e non pensarci due volte.",
      "A volte un messaggio è solo un messaggio, e questo è uno di quelli. Lascialo essere ciò che è, e lascia te stesso essere leggero.",
      "L'aria è limpida su questo. Prendilo così com'è, non c'è bisogno di trattenere il respiro o guardarsi alle spalle.",
    ],
    low: [
      "La strada è quasi tutta aperta, ma tieni le mani sul volante e gli occhi su di essa.",
      "Qualche piccola cosa si somma in un segnale di cautela — niente che gridi, ma abbastanza da leggerlo due volte.",
      "Puoi prenderlo per quello che è e comunque tenere gli occhi aperti. Il quasi è la parte da guardare.",
      "Non è un semaforo verde e non è un semaforo rosso — è un giallo fermo, e un giallo fermo ti chiede di rallentare e prendere un respiro.",
      "Il messaggio è quasi quello che dice di essere. Quasi è una forma di onestà, ma non è tutta, e questo vale la pena saperlo.",
      "Non dargli un pass gratuito e non costruirci un caso sopra. Tienilo a distanza di braccio, leggilo due volte, e lascia che gli occhi facciano il lavoro.",
      "Il tempo è sereno con una caligine — non una tempesta, non un cielo limpido. Tieni la giacca vicina e vai avanti.",
    ],
    moderate: [
      "Vedere il pattern chiaramente è una forma di forza, e il tuo valore non è legato al tempo che qualcun altro sta attraversando.",
      "Le parole di un altro rivelano il suo stato, non il tuo valore. Puoi tenerlo fermo e restare con i piedi per terra.",
      "Ciò che è emerso qui riguarda loro, non te. Vederlo chiaramente è la forza — portala con te e lascia che il resto cada dove deve.",
      "Sei su un terreno solido qui, anche se il messaggio non lo è. Ciò che hai notato è reale, e notarlo è ciò che ti tiene saldo.",
      "Il tempo in questo messaggio è di qualcun altro, non tuo da portare. Puoi vederlo per quello che è e comunque tenere il tuo cielo limpido.",
      "Non devi prendere su di te ciò che ti viene passato. Puoi vedere il pattern, nominarlo, e lasciarlo dove appartiene — con chi lo ha inviato.",
    ],
    high: [
      "Meriti onestà, e ciò che ti è stato inviato dice tutto sul mittente e nulla su di te. Tienilo come una verità che daresti a qualcuno in un giorno difficile.",
      "Le parole di un altro rivelano il suo stato, non il tuo valore. Ciò che è caduto su di te appartiene a chi lo ha inviato, e puoi metterlo giù.",
      "Ciò che ti è arrivato è il loro tempo, non il tuo. Meriti onestà, e la sua assenza dice tutto su di loro e nulla su di te.",
      "Non devi portare il peso della disonestà di qualcun altro. Puoi posarlo qui, e andartene più leggero per questo.",
      "Questo è il tipo di messaggio che mette alla prova il tuo equilibrio, ma il tuo equilibrio è solido. Puoi scegliere cosa tenere e cosa lasciar cadere.",
      "Quando le parole non corrispondono alla verità, è una storia sul narratore, non sull'ascoltatore. Puoi chiudere il libro e riposare.",
    ],
  },
  es: {
    clean: [
      "El camino está abierto, el clima está despejado — tómalo por lo que es y déjalo ser fácil.",
      "No hay nada aquí que te pida leer entre líneas. Déjalo ser ligero, y déjalo ser simple.",
      "El mensaje se lee honesto y llano. Puedes confiar en eso, y puedes dejarlo descansar.",
      "Puedes dejarlo sin peso. Es simplemente lo que dice — sin peso oculto, sin segundo significado que llevar a casa.",
      "Este es un semáforo verde. Pasa de largo y no le des una segunda pensada.",
      "A veces un mensaje es solo un mensaje, y este es uno de esos. Déjalo ser lo que es, y déjate ser ligero.",
      "El aire está despejado en este. Tómalo directo, no hay necesidad de aguantar la respiración ni mirar por encima del hombro.",
    ],
    low: [
      "El camino está casi abierto, pero mantén las manos en el volante y los ojos en él.",
      "Algunas cosas pequeñas se suman en una señal de cautela — nada que grite, pero suficiente para leerlo dos veces.",
      "Puedes tomarlo por lo que es y aun así mantener los ojos abiertos. El casi es la parte a vigilar.",
      "No es un semáforo verde y no es un semáforo rojo — es un amarillo firme, y un amarillo firme te pide que aflojes y respires.",
      "El mensaje es casi lo que dice ser. Casi es una forma de honestidad, pero no es toda, y eso vale la pena saberlo.",
      "No le des un pase gratis y no le construyas un caso encima. Sosténlo a distancia de brazo, léelo dos veces, y deja que tus ojos hagan el trabajo.",
      "El clima es sereno con una calina — no una tormenta, no un cielo despejado. Mantén la chaqueta cerca y sigue.",
    ],
    moderate: [
      "Ver el patrón con claridad es su propia forma de fuerza, y tu valor no está atado al clima que alguien más está atravesando.",
      "Las palabras de otro revelan su propio estado, no tu valor. Puedes sostener eso firme y mantener los pies en la tierra.",
      "Lo que surgió aquí es sobre ellos, no sobre ti. Verlo claro es la fuerza — llévala contigo y deja que el resto caiga donde tenga que caer.",
      "Estás en terreno firme aquí, aunque el mensaje no lo esté. Lo que notaste es real, y notarlo es lo que te mantiene firme.",
      "El clima en este mensaje es de alguien más, no tuyo que cargar. Puedes verlo por lo que es y aún así mantener tu propio cielo despejado.",
      "No tienes que tomar lo que te están pasando. Puedes ver el patrón, nombrarlo, y dejarlo donde pertenece — con quien lo envió.",
    ],
    high: [
      "Mereces honestidad, y lo que te enviaron dice todo sobre quien lo envió y nada sobre ti. Sostén eso como una verdad que le entregarías a alguien en un día difícil.",
      "Las palabras de otro revelan su propio estado, no tu valor. Lo que cayó sobre ti pertenece a quien lo envió, y puedes dejarlo abajo.",
      "Lo que te llegó es su clima, no el tuyo. Mereces honestidad, y su ausencia dice todo sobre ellos y nada sobre ti.",
      "No tienes que cargar el peso de la deshonestidad de alguien más. Puedes dejarlo aquí, y seguir más ligero por eso.",
      "Este es el tipo de mensaje que prueba tu equilibrio, pero tu equilibrio es firme. Puedes elegir qué sostener y qué dejar caer.",
      "Cuando las palabras no coinciden con la verdad, es una historia sobre quien la cuenta, no sobre quien escucha. Puedes cerrar el libro y descansar.",
    ],
  },
};

const SYNTHESIS_LEADS = {
  en: ["All together, it suggests", "The combined pattern indicates", "Taken as a whole, this is consistent with"],
  it: ["Nel complesso, suggerisce", "Il pattern combinato indica", "Preso nel suo insieme, questo è coerente con"],
  es: ["Todo junto, sugiere", "El patrón combinado indica", "Tomado en su conjunto, esto es consistente con"],
};

// Per-theme dialogue blocks — each is a multi-sentence exchange: a rhetorical
// question put to the reader, what the behavior signals, what it reveals
// underneath, an imagined response, and a breath before the next. EN/IT/ES.
const THEME_DIALOGUE = {
  emotionalManipulation: {
    en: (w) => `You feel that, ${""}? The way the wording is working to steer how you feel rather than simply state what happened. That is not an accident. When ${w} reaches for your emotions instead of the facts, what is really happening is an attempt to move you off your own footing, to get you reacting instead of thinking. You with me so far? Good. Because here is the thing — a person who is simply telling you the truth does not need to manage how you feel about it. They just say it. When the feeling is being led, the facts are usually being left behind. Sit with that a second. The kindness or the guilt or the warmth being laid on is not the message — it is the vehicle, and the destination is you doubting what you actually saw.`,
    it: (w) => `Lo senti, ${""}? Il modo in cui il wording sta lavorando per pilotare come ti senti piuttosto che dichiarare semplicemente ciò che è successo. Non è un caso. Quando ${w} cerca di toccare le tue emozioni invece dei fatti, quello che sta succedendo davvero è un tentativo di spostarti dal tuo terreno, di farti reagire invece di pensare. Mi segui fin qui? Bene. Perché la questione è questa — una persona che ti dice semplicemente la verità non ha bisogno di gestire come la senti. La dice e basta. Quando il sentimento viene guidato, i fatti di solito restano indietro. Resta un attimo con questo. La gentilezza o il senso di colpa o il calore che viene steso non sono il messaggio — sono il veicolo, e la destinazione sei tu che dubiti di ciò che hai visto davvero.`,
    es: (w) => `¿Lo sientes, ${""}? El modo en que el wording busca dirigir cómo te sientes en lugar de simplemente decir lo que pasó. No es accidente. Cuando ${w} busca tocar tus emociones en vez de los hechos, lo que realmente pasa es un intento de sacarte de tu terreno, de hacerte reaccionar en vez de pensar. ¿Me sigues hasta aquí? Bien. Porque aquí está la cosa — una persona que simplemente te dice la verdad no necesita manejar cómo te la sientes. La dice nada más. Cuando el sentimiento se guía, los hechos suelen quedarse atrás. Quédate un momento con eso. La amabilidad o la culpa o el calor que se pone encima no son el mensaje — son el vehículo, y el destino es tú dudando de lo que realmente viste.`,
  },
  defensiveness: {
    en: (w) => `Now watch this part with me. The language is deflecting, hedging, pushing back before there is even anything to push back against. You notice that? The wall going up before the question finishes landing. Here is what that tells you — ${w} is not answering, ${w} is defending. And a person who defends before they are accused is a person who already knows what the accusation would be. That is worth slowing down for. The deflection is not about you being wrong; it is about ${w} keeping the spotlight off the spot that would not hold up under it. You see how the energy goes sideways instead of forward? That sideways motion is the tell. Where the words should meet the question, they slide past it, and that gap is where the truth would have been standing if it were standing there at all.`,
    it: (w) => `Ora guarda questa parte con me. Il linguaggio sta deviando, tergiversando, reagendo prima ancora che ci sia qualcosa contro cui reagire. Lo noti? Il muro che si alza prima che la domanda finisca di atterrare. Ecco cosa ti dice — ${w} non sta rispondendo, ${w} si sta difendendo. E una persona che si difende prima di essere accusata è una persona che sa già quale sarebbe l'accusa. Vale la pena rallentare. La deviazione non riguarda te che sbagli; riguarda ${w} che tiene la luce lontana dal punto che non reggerebbe sotto quella luce. Vedi come l'energia va di lato invece che avanti? Quel movimento laterale è il segnale. Dove le parole dovrebbero incontrare la domanda, la scivolano oltre, e quel vuoto è dove la verità sarebbe stata se fosse stata lì.`,
    es: (w) => `Ahora mira esta parte conmigo. El lenguaje está desviando, evadiendo, reaccionando antes de que haya algo contra lo que reaccionar. ¿Lo notas? El muro que sube antes de que la pregunta termine de llegar. Esto es lo que te dice — ${w} no está respondiendo, ${w} se está defendiendo. Y una persona que se defiende antes de ser acusada es una persona que ya sabe cuál sería la acusación. Vale la pena ir despacio. La desviación no trata de que tú estés equivocado; trata de ${w} manteniendo la luz lejos del punto que no aguantaría bajo esa luz. ¿Ves cómo la energía va de lado en vez de hacia adelante? Ese movimiento lateral es la señal. Donde las palabras deberían encontrarse con la pregunta, se deslizan pasado, y ese vacío es donde la verdad habría estado si hubiera estado ahí.`,
  },
  overAssertion: {
    en: (w) => `And then there is this — the sincerity is being over-asserted, which often signals the opposite. You know the sound of someone who keeps telling you how honest they are? It is a sound that earns itself the more it has to be announced. A plain truth stands on its own legs; it does not need to be propped up with extra insistence. So when ${w} leans that hard into proving their own straightness, the right question is not whether to believe it — the right question is why it needs selling. You see where I am going? The oversold sincerity is not a guarantee; it is a tell. The louder the insistence, the quieter the thing underneath it tends to be, and what is quiet underneath an over-asserted truth is usually the part that would not survive being said plainly.`,
    it: (w) => `E poi c'è questo — la sincerità viene troppo rivendicata, il che spesso segnala il contrario. Conosci il suono di qualcuno che continua a dirti quanto è onesto? È un suono che si guadagna da solo più deve essere annunciato. Una verità semplice sta in piedi da sola; non ha bisogno di essere sorretta con insistenza extra. Quindi quando ${w} si appoggia così tanto per dimostrare la propria onestà, la domanda giusta non è se credergli — la domanda giusta è perché ha bisogno di essere venduta. Vedi dove sto andando? La sincerità troppo venduta non è una garanzia; è un segnale. Più forte è l'insistenza, più silenziosa tende a essere la cosa sotto, e ciò che è silenzioso sotto una verità troppo rivendicata di solito è la parte che non sopravviverebbe a essere detta semplicemente.`,
    es: (w) => `Y luego está esto — la sinceridad se reivindica en exceso, lo que a menudo señala lo contrario. ¿Conoces el sonido de alguien que sigue diciéndote lo honesto que es? Es un sonido que se gana a sí mismo cuanto más tiene que anunciarse. Una verdad simple se sostiene sola; no necesita ser apuntalada con insistencia extra. Así que cuando ${w} se apoya tan fuerte en probar su propia rectitud, la pregunta correcta no es si creerle — la pregunta correcta es por qué necesita venderse. ¿Ves a dónde voy? La sinceridad demasiado vendida no es una garantía; es una señal. Más fuerte es la insistencia, más silenciosa suele ser lo que está debajo, y lo que está silencioso bajo una verdad sobre-reivindicada suele ser la parte que no sobreviviría a que se dijera simplemente.`,
  },
  aggression: {
    en: (w) => `Here is where it turns, and I want you steady for it. The tone has turned hostile or aggressive, which can be a way to overwhelm and control. You feel that shift in the air? That is not passion, that is pressure. When ${w} turns the heat up, the heat is doing a job — it is making it harder for you to hold your line, easier for you to back down just to make the noise stop. That is what aggression buys in a conversation: not agreement, but surrender. And I know, I know — when someone comes at you like that, the instinct is to shrink or to swing back. But sit a second before you do either. The hostility is not a response to what you said; it is a wall against what you might say next. The anger is the loudest part, but it is not the truest part — the truest part is what the anger is trying to cover, and you do not have to meet the volume to see what is underneath it.`,
    it: (w) => `Ecco dove gira, e voglio che tu sia saldo. Il tono è diventato ostile o aggressivo, il che può essere un modo per sopraffare e controllare. Senti quel cambio nell'aria? Non è passione, è pressione. Quando ${w} alza il calore, il calore sta facendo un lavoro — sta rendendo più difficile per te tenere la tua linea, più facile per te arretrare solo per far smettere il rumore. È questo che l'aggressività compra in una conversazione: non accordo, ma resa. E lo so, lo so — quando qualcuno ti viene incontro così, l'istinto è di rimpicciolirti o di rispondere colpo su colpo. Ma aspetta un secondo prima di fare l'uno o l'altro. L'ostilità non è una risposta a ciò che hai detto; è un muro contro ciò che potresti dire dopo. La rabbia è la parte più forte, ma non è la parte più vera — la parte più vera è ciò che la rabbia cerca di coprire, e non devi incontrare il volume per vedere cosa c'è sotto.`,
    es: (w) => `Aquí es donde gira, y quiero que estés firme. El tono se ha vuelto hostil o agresivo, lo que puede ser una forma de abrumar y controlar. ¿Sientes ese cambio en el aire? No es pasión, es presión. Cuando ${w} sube el calor, el calor está haciendo un trabajo — está haciendo más difícil que sostengas tu línea, más fácil que retrocedas solo para que el ruido pare. Eso es lo que la agresividad compra en una conversación: no acuerdo, sino rendición. Y lo sé, lo sé — cuando alguien te viene así, el instinto es encogerse o devolver el golpe. Pero espera un momento antes de hacer cualquiera de las dos. La hostilidad no es una respuesta a lo que dijiste; es un muro contra lo que podrías decir después. La rabia es la parte más fuerte, pero no es la parte más verdadera — la parte más verdadera es lo que la rabia intenta cubrir, y no tienes que encontrar el volumen para ver lo que hay debajo.`,
  },
  inconsistency: {
    en: (w) => `Pull in close on this one, because it is easy to miss. The message contradicts itself internally, which is worth noticing. You catch that? One part of what ${w} wrote does not line up with another part, and that misalignment is not a slip of the tongue — it is the sound of a story being held together by hand. A person who lived something does not have to keep their details straight, because the details keep themselves straight; they just remember. But a person who is constructing has to remember what they already said, and the load shows. So when the threads do not weave into the same cloth, the right move is not to pick which thread to believe — the right move is to notice that the weaving itself is the tell. You with me? The inconsistency is not confusion; it is construction showing its seams, and the seams are where the truth would have been seamless.`,
    it: (w) => `Avvicinati su questo, perché è facile perderlo. Il messaggio si contraddice internamente, il che vale la pena notare. Lo colgi? Una parte di ciò che ${w} ha scritto non si allinea con un'altra parte, e quel disallineamento non è uno scivolone — è il suono di una storia tenuta insieme a mano. Una persona che ha vissuto qualcosa non deve tenere i dettagli in ordine, perché i dettagli si tengono in ordine da soli; semplicemente ricorda. Ma una persona che sta costruendo deve ricordare cosa ha già detto, e il peso si vede. Quindi quando i fili non si intrecciano nella stessa stoffa, la mossa giusta non è scegliere quale filo credere — la mossa giusta è notare che l'intreccio stesso è il segnale. Mi segui? L'incoerenza non è confusione; è costruzione che mostra le sue cuciture, e le cuciture sono dove la verità sarebbe stata senza cuciture.`,
    es: (w) => `Acércate en este, porque es fácil perderlo. El mensaje se contradice internamente, lo que vale la pena notar. ¿Lo captas? Una parte de lo que ${w} escribió no cuadra con otra parte, y esa desalineación no es un lapsus — es el sonido de una historia sostenida a mano. Una persona que vivió algo no tiene que mantener sus detalles en orden, porque los detalles se mantienen en orden solos; simplemente recuerdan. Pero una persona que está construyendo tiene que recordar lo que ya dijo, y la carga se nota. Así que cuando los hilos no tejen la misma tela, lo correcto no es elegir qué hilo creer — lo correcto es notar que el tejer mismo es la señal. ¿Me sigues? La inconsistencia no es confusión; es construcción mostrando sus costuras, y las costuras son donde la verdad habría sido sin costuras.`,
  },
  overExplanation: {
    en: (w) => `Now here is something subtle, and I want you to hear it before you move on. There is more explanation than the situation calls for, which can be a sign of constructing rather than recalling. You know the feeling — someone gives you four sentences where one would have done, and somewhere around the third sentence you start to wonder why they are still talking. That is the tell. A memory does not over-explain itself; it just is what it is. But a story that is being built in real time needs scaffolding, and the scaffolding is the extra words, the extra detail, the part that did not need to be there but is. So when ${w} gives you more than the moment asked for, the question is not whether the extra is true — the question is what the extra is doing there at all. The surplus is the sound of effort, and effort belongs to construction, not to memory.`,
    it: (w) => `Ora ecco qualcosa di sottile, e voglio che tu lo senta prima di andare avanti. C'è più spiegazione di quanta la situazione ne richieda, il che può essere segno di costruzione piuttosto che di ricordo. Conosci la sensazione — qualcuno ti dà quattro frasi dove una sarebbe bastata, e intorno alla terza frase inizi a chiederti perché sta ancora parlando. Quello è il segnale. Un ricordo non si sovra-spiega; è semplicemente ciò che è. Ma una storia che viene costruita in tempo reale ha bisogno di impalcature, e le impalcature sono le parole extra, il dettaglio extra, la parte che non doveva esserci ma c'è. Quindi quando ${w} ti dà più di quanto il momento chiedesse, la domanda non è se l'extra è vero — la domanda è cosa ci fa l'extra. Il surplus è il suono dello sforzo, e lo sforzo appartiene alla costruzione, non al ricordo.`,
    es: (w) => `Ahora aquí hay algo sutil, y quiero que lo escuches antes de seguir. Hay más explicación de la que la situación requiere, lo que puede ser señal de construcción en lugar de recuerdo. Conoces la sensación — alguien te da cuatro frases donde una habría bastado, y por la tercera frase empiezas a preguntarte por qué sigue hablando. Esa es la señal. Un recuerdo no se sobre-explica; simplemente es lo que es. Pero una historia que se construye en tiempo real necesita andamios, y los andamios son las palabras extra, el detalle extra, la parte que no necesitaba estar pero está. Así que cuando ${w} te da más de lo que el momento pedía, la pregunta no es si el extra es verdad — la pregunta es qué hace el extra ahí. El excedente es el sonido del esfuerzo, y el esfuerzo pertenece a la construcción, no al recuerdo.`,
  },
  dismissiveGaslighting: {
    en: (w) => `This is the one I want you to hold onto longest. The language is dismissing, minimizing, invalidating — the kind of wording that can make you doubt your own reading. You feel that? The way what you saw gets shrunk down until you wonder if you saw it at all. That is not carelessness; that is a move. When ${w} makes your perception the problem, the conversation stops being about what happened and starts being about whether you can trust yourself. And that shift, that quiet little shift, is one of the heaviest things one person can do to another. Because if they can move you off your own eyes and ears, they do not have to answer for what your eyes and ears saw and heard. You with me? Good. So when the minimizing comes, do not meet it by questioning yourself — meet it by noticing what it is trying to do. The shrinking is not about you being wrong; it is about making the truth smaller so it does not have to be answered.`,
    it: (w) => `Questo è quello che voglio che tu tenga più a lungo. Il linguaggio sta sminuendo, invalidando — il tipo di wording che può farti dubitare della tua stessa lettura. Lo senti? Il modo in cui ciò che hai visto viene rimpicciolito finché non ti chiedi se lo hai visto davvero. Non è distrazione; è una mossa. Quando ${w} fa della tua percezione il problema, la conversazione smette di riguardare ciò che è successo e inizia a riguardare se puoi fidarti di te stesso. E quel cambio, quel piccolo cambio silenzioso, è una delle cose più pesanti che una persona possa fare a un'altra. Perché se possono spostarti dai tuoi occhi e dalle tue orecchie, non devono rispondere di ciò che i tuoi occhi e le tue orecchie hanno visto e sentito. Mi segui? Bene. Quindi quando arriva la minimizzazione, non incontrarla mettendoti in discussione — incontrala notando cosa sta cercando di fare. Il rimpicciolimento non riguarda te che sbagli; riguarda rendere la verità più piccola così non deve essere risposta.`,
    es: (w) => `Este es el que quiero que sostengas más tiempo. El lenguaje minimiza, invalida — el tipo de wording que puede hacerte dudar de tu propia lectura. ¿Lo sientes? El modo en que lo que viste se encoge hasta que te preguntas si lo viste en absoluto. No es descuido; es un movimiento. Cuando ${w} hace de tu percepción el problema, la conversación deja de ser sobre lo que pasó y empieza a ser sobre si puedes confiar en ti mismo. Y ese cambio, ese pequeño cambio silencioso, es una de las cosas más pesadas que una persona puede hacerle a otra. Porque si pueden moverte de tus propios ojos y oídos, no tienen que responder por lo que tus ojos y oídos vieron y oyeron. ¿Me sigues? Bien. Así que cuando llega la minimización, no la encuentres cuestionándote — encuéntrala notando lo que intenta hacer. El encogimiento no trata de que tú estés equivocado; trata de hacer la verdad más pequeña para que no tenga que ser respondida.`,
  },
};

const TRANSITIONS = {
  en: ["And then there is more on this road.", "But wait, there is another turn here.", "Now lean in, because this next part matters.", "And here is where it gets clearer.", "Steady now — there is one more thing on this road."],
  it: ["E poi c'è altro su questa strada.", "Ma aspetta, c'è un'altra curva qui.", "Ora avvicinati, perché questa parte conta.", "Ed ecco dove diventa più chiaro.", "Saldo ora — c'è un'altra cosa su questa strada."],
  es: ["Y hay más en este camino.", "Pero espera, hay otro giro aquí.", "Ahora acércate, porque esta parte importa.", "Y aquí es donde se aclara.", "Firme ahora — hay una cosa más en este camino."],
};

function openingIdx(deceitScore) {
  if (deceitScore < 10) return 0;
  if (deceitScore < 15) return 1;
  if (deceitScore < 25) return 2;
  if (deceitScore < 31) return 3;
  if (deceitScore < 40) return 4;
  if (deceitScore < 50) return 5;
  if (deceitScore <= 55) return 6;
  if (deceitScore < 75) return 7;
  return 8;
}

export function composeExpertOpinion({ parameters, truthScore, deceitScore, subjectName, userName, lang }) {
  const l = lang;
  const name = userName || (l === "it" ? "amico" : l === "es" ? "amigo" : "friend");
  const writer = (subjectName || "").trim() || (l === "it" ? "chi ha scritto" : l === "es" ? "quien escribió" : "the writer");

  const triggered = (parameters || []).filter((p) => p && p.triggered);
  // A truly clean result (no markers AND zero deceit) gets the all-clear.
  // A nonzero deceit score with no individual marker triggers gets a
  // score-appropriate low-caution narrative instead.
  if (triggered.length === 0 && deceitScore > 0) {
    const lowCautionVariants = {
      en: [
        `Pull up a chair, ${name}. Sun's doing that slow dip toward the horizon, and this message here — it reads easy at first glance, like an open road on a clear afternoon. But I read it twice, and there's a faint something underneath the easy part I want to point at before you drive on. No single thing in it jumps up and waves a flag — that's the truth of it. But the overall texture, the way the words sit together, adds up to a low caution signal, and that's worth your attention even when nothing screams.\n\nHere's what I mean. The language doesn't quite trip the wire on any one behavior, but it carries a faint hedging, a tone that almost matches the content but not fully, a pacing that feels just slightly rehearsed. You know how a message can read fine and still leave you with a small itch in the back of your mind? That itch is data, ${name}. It's the combined weight of small things — a qualifier here, a detail that's just a touch more than the moment called for, a warmth that's laid on a half-degree too thick — none of them enough alone, but together they lean the same direction.\n\nAnd that's the thing worth holding onto. A greenlight reads clean all the way through; this one reads clean on the surface and just a little off underneath. That doesn't make it a lie — it makes it a message to hold at arm's length and read twice, to trust your eyes on rather than hand over your trust to. You're allowed to notice the itch without building a case on it. The road is mostly open, ${name}, but keep your eyes on it and your hands on the wheel.`,
        `Sit a spell, ${name}. Got the message laid out here, and the weather on it's fair — mostly. Let me walk you through what I'm seeing, because this one sits in a particular place. No single marker crossed its line — that's the honest read. But the overall pattern, the way the language hangs together, still produced a low deceit score, and that's a different thing from a clean bill of health.\n\nWhat that score tells you is this: the small cues add up. A hedge here, a slight inconsistency there, a tone that carries just a touch more effort than the moment asked for — none of them enough to flag on their own, but all of them leaning the same quiet direction. You know how a sky can look clear and still carry the faintest haze that tells you the weather might turn? That's what this is. Not a storm. Not a greenlight either. Something in between, and the in-between is where you stay awake.\n\nSo here's how to hold it, ${name}. Don't treat it as a lie — there's nothing here that says that. But don't hand it a free pass either. Read it twice, trust what your eyes and your gut noticed, and let the small itch do its work. You're standing on solid ground here, ${name}. The message is mostly what it says it is, and the mostly is the part to keep your eyes on.`,
      ],
      it: [
        `Accomodati, ${name}. Il sole sta calando lento verso l'orizzonte, e questo messaggio — si legge facile a prima vista, come una strada aperta in un pomeriggio limpido. Ma l'ho letto due volte, e c'è un qualcosa di faint sotto la parte facile che voglio segnalarvi prima di andare avanti. Nessuna cosa singola in esso salta su e agita una bandiera — questo è vero. Ma la texture generale, il modo in cui le parole stanno insieme, aggiunge fino a un segnale di cautela basso, e quello merita la tua attenzione anche quando niente grida.\n\nEcco cosa intendo. Il linguaggio non fa scattare il filo su nessun comportamento singolo, ma porta una esitazione faint, un tono che quasi corrisponde al contenuto ma non del tutto, un ritmo che sembra appena provato. Sai come un messaggio può leggere bene e comunque lasciarti con un piccolo prurito dietro la mente? Quel prurito è un dato, ${name}. È il peso combinato di piccole cose — un qualificatore qui, un dettaglio appena più del necessario là, un calore steso mezzo grado troppo spesso — nessuno abbastanza da solo, ma insieme pendono nella stessa direzione.\n\nE questa è la cosa da tenere. Un semaforo verde legge pulito fino in fondo; questo legge pulito in superficie e appena un po' storto sotto. Non lo fa diventare una bugia — lo fa diventare un messaggio da tenere a distanza di braccio e leggere due volte, da fidarsi dei tuoi occhi piuttosto che consegnare la tua fiducia. Puoi notare il prurito senza costruirci un caso sopra. La strada è quasi tutta aperta, ${name}, ma tieni gli occhi su di essa e le mani sul volante.`,
        `Mettiti comodo, ${name}. Ho il messaggio qui davanti, e il tempo è sereno — quasi. Lascia che ti mostri cosa vedo, perché questo sta in un posto particolare. Nessun indicatore ha superato la sua linea — questa è la lettura onesta. Ma il pattern generale, il modo in cui il linguaggio sta insieme, ha comunque prodotto un punteggio di inganno basso, e questa è una cosa diversa da un certificato di salute pulito.\n\nQuello che quel punteggio ti dice è questo: i piccoli segnali si sommano. Un'esitazione qui, una leggera incoerenza là, un tono che porta appena un tocco più di sforzo di quanto il momento chiedesse — nessuno abbastanza da segnalare da solo, ma tutti che pendono nella stessa direzione silenziosa. Sai come un cielo può sembrare sereno e comunque portare la faintest caligine che ti dice che il tempo potrebbe girare? Ecco cos'è. Non una tempesta. Non un semaforo verde. Qualcosa in mezzo, e il in mezzo è dove resti sveglio.\n\nQuindi ecco come tenerlo, ${name}. Non trattarlo come una bugia — non c'è nulla qui che lo dica. Ma non dargli nemmeno un pass gratuito. Leggilo due volte, fidati di ciò che i tuoi occhi e il tuo istinto hanno notato, e lascia che il piccolo prurito faccia il suo lavoro. Sei su un terreno solido qui, ${name}. Il messaggio è quasi quello che dice di essere, e il quasi è la parte da tenere d'occhio.`,
      ],
      es: [
        `Acércate, ${name}. El sol va cayendo despacio hacia el horizonte, y este mensaje — se lee fácil a primera vista, como un camino abierto en una tarde despejada. Pero lo leí dos veces, y hay algo tenue debajo de la parte fácil que quiero señalarte antes de seguir. Nada en él salta y agita una bandera — eso es cierto. Pero la textura general, la forma en que las palabras se sostienen juntas, suma una señal de cautela baja, y eso merece tu atención aun cuando nada grite.\n\nEsto es lo que quiero decir. El lenguaje no salta el alambre en ningún comportamiento individual, pero lleva un titubeo tenue, un tono que casi coincide con el contenido pero no del todo, un ritmo que se siente apenas ensayado. ¿Sabes cómo un mensaje puede leerse bien y aun así dejarte con una pequeña picazón en la nuca? Esa picazón es información, ${name}. Es el peso combinado de cosas pequeñas — un calificativo aquí, un detalle apenas más de lo que el momento pedía allá, un calor tendido medio grado más grueso — ninguno suficiente por sí solo, pero juntos inclinan en la misma dirección.\n\nY eso es lo que vale la pena sostener. Un semáforo verde se lee limpio de principio a fin; este se lee limpio en la superficie y apenas un poco torcido por debajo. Eso no lo convierte en mentira — lo convierte en un mensaje para sostener a distancia de brazo y leer dos veces, para confiar en tus ojos en vez de entregarles tu confianza. Puedes notar la picazón sin construirle un caso encima. El camino está casi abierto, ${name}, pero mantén los ojos en él y las manos en el volante.`,
        `Siéntate un rato, ${name}. Tengo el mensaje aquí, y el clima es sereno — casi. Déjame mostrarte lo que veo, porque este se sienta en un lugar particular. Ningún indicador cruzó su línea — esa es la lectura honesta. Pero el patrón general, la forma en que el lenguaje se sostiene, aun así produjo un puntaje de engaño bajo, y eso es algo distinto a un certificado de salud limpio.\n\nLo que ese puntaje te dice es esto: las señales pequeñas se suman. Un titubeo aquí, una ligera inconsistencia allá, un tono que lleva apenas un toque más de esfuerzo del que el momento pedía — ninguna suficiente para señalar por sí sola, pero todas inclinando en la misma dirección silenciosa. ¿Sabes cómo un cielo puede verse despejado y aun así cargar la calina más tenue que te dice que el clima podría cambiar? Eso es esto. No una tormenta. No un semáforo verde. Algo en medio, y el en medio es donde te mantienes despierto.\n\nAsí que aquí está cómo sostenerlo, ${name}. No lo trates como mentira — no hay nada aquí que diga eso. Pero tampoco le des un pase gratis. Léelo dos veces, confía en lo que tus ojos y tu instinto notaron, y deja que la pequeña picazón haga su trabajo. Estás en terreno firme aquí, ${name}. El mensaje es casi lo que dice ser, y el casi es la parte a vigilar.`,
      ],
    };
    const pool = lowCautionVariants[l];
    return pool[((subjectName || "").length + (userName || "").length) % pool.length];
  }
  if (triggered.length === 0) {
    const cleanVariants = {
      en: [
        `Pull up a chair, ${name}. Sun's doing that slow dip toward the horizon, and this message here — it reads easy, like an open road on a clear afternoon. I read it twice, and here's what stands out: the language is direct. ${writer} says what ${writer} means without padding it with qualifiers or softening the edges, and that kind of plainness is worth noticing because it's not the default. Most folks hedge without even realizing it. Here, the thread runs straight.\n\nAnd the message is consistent with itself — one part doesn't trip over another. The details sit where they should, the way they do when someone's remembering rather than constructing. You know how a story being built in real time tends to wobble under its own weight? This one doesn't wobble. It stands there, solid and plain.\n\nThere's no over-assertion either — no "I swear," no "honestly," no sincerity being sold to you. A truth that stands on its own legs doesn't need propping up, and this one doesn't ask for any. The tone isn't working to steer how you feel; it's just telling you what happened. That's a kind of respect, ${name}. So take it at face value, and let it be easy. The road is open, the weather's clear — drive on through.`,
        `Sit a spell, ${name}. Got the message laid out here, and the weather on it's fair. Let me walk you through what I'm seeing, because even a clean message deserves a real look. The first thing is the tone — it matches the content. ${writer} isn't performing sincerity, isn't reaching for your emotions, isn't working to manage how you take it. The words just say what they say, and that kind of straightness has a sound to it you learn to recognize.\n\nThere's no hedging in it either. No "maybe," no "I guess," no qualifier stacked on qualifier to leave a back door open. A person who's unsure hedges; a person who knows what they're telling you doesn't need to. And the message doesn't over-explain — there's just enough detail to say what happened, no scaffolding around a story being held together by hand. The volume of the words matches the moment, and that's a tell in the other direction: this is recall, not construction.\n\nYou can set this one down easy, ${name}. It's just what it says it is — no hidden weight, no second meaning to carry home. Sometimes a message is just a message, and this is one of those.`,
        `Settle in, ${name}. Message's laid out here, and the road runs clear. Let me point at what I'm seeing. The message doesn't contradict itself. One part lines up with the next, the way details do when someone lived it and is just telling you about it. There's no seam showing, no place where you can feel the story being held together. That kind of internal consistency is quiet — you notice it by not noticing it, by the absence of the wobble.\n\nAnd the language isn't steering your feelings. ${writer} isn't reaching for your emotions instead of the facts, isn't laying on warmth or guilt to move you off your footing. The message just states what happened and lets you have your own reaction to it. That's harder to do than it sounds — most people want you to feel a certain way about what they're telling you. Here, you're trusted with the plain truth.\n\nNo sincerity is being oversold either. The truth just sits there on its own legs. So take it for what it is, ${name}. The air's clear on this one — take it straight, no need to hold your breath or look over your shoulder.`,
        `Take a seat, ${name}. Laid this message out on the porch between us, and I'll tell you straight — there's nothing here that asks you to read between the lines. The language is plain and steady. ${writer} isn't dressing the words up, isn't adding detail the moment didn't call for, isn't building scaffolding around something that should just stand on its own. The volume of the message matches the moment, and that's the sound of someone recalling, not constructing.\n\nThere's no sincerity being oversold — no "honestly," no "I promise," no insistence on straightness that would earn itself a second look. A plain truth doesn't need a pitch, and this one isn't giving you one. And the tone is even — no hostility, no pressure, no heat being turned up to overwhelm or control. It just talks to you, person to person, the way a message looks when nobody's working an angle.\n\nThe details sit where they should, and nothing trips the wire. You can take this one for what it says, ${name}. This one's a greenlight — drive on through and don't give it a second thought.`,
        `Come on over, ${name}. Got this message in front of me, and I'll be plain — it reads fair. Let me walk you through why. The first thing is that the language isn't working to steer how you feel. ${writer} isn't reaching for your emotions, isn't laying on warmth or pressure to move you off your footing. The message just tells you what happened and lets you have your own reaction. That's a kind of respect, and it's rarer than it should be.\n\nThe words are direct, too — no hedging, no qualifier stacked on qualifier, no back door left open. A person who's telling you the truth doesn't need to soften it or leave room to retreat. And the message is consistent with itself; one part doesn't contradict another. The details sit naturally, the way they do when someone's remembering, not building. There's no over-assertion, no sincerity being sold — the truth just stands there on its own legs.\n\nSo here's the good news, ${name} — this message isn't working to hide anything. You can take it straight, and you can let it be easy. Let it be light.`,
      ],
      it: [
        `Accomodati, ${name}. Il sole sta calando lento verso l'orizzonte, e questo messaggio — si legge facile, come una strada aperta in un pomeriggio limpido. L'ho letto due volte, ed ecco cosa salta agli occhi: il linguaggio è diretto. ${writer} dice ciò che intende senza imbottirlo di qualificatori o ammorbidirne i contorni, e quella semplicità vale la pena notarla perché non è il default. La maggior parte della gente esita senza nemmeno rendersene conto. Qui, il filo va dritto.\n\nE il messaggio è coerente con se stesso — una parte non inciampa sull'altra. I dettagli stanno dove dovrebbero, come fanno quando qualcuno ricorda invece di costruire. Sai come una storia costruita in tempo reale tende a oscillare sotto il suo stesso peso? Questa non oscilla. Sta lì, solida e piana.\n\nNon c'è nemmeno over-assertion — nessun "lo giuro," nessun "sinceramente," nessuna sincerità venduta. Una verità che sta in piedi da sola non ha bisogno di sostegni, e questa non li chiede. Il tono non sta pilotando come ti senti; ti sta solo dicendo cosa è successo. È una forma di rispetto, ${name}. Quindi prendilo per quello che è, e lascialo essere facile. La strada è aperta, il tempo è sereno — passa oltre.`,
        `Mettiti comodo, ${name}. Ho il messaggio qui davanti, e il tempo è sereno. Lascia che ti mostri cosa vedo, perché anche un messaggio pulito merita uno sguardo vero. La prima cosa è il tono — corrisponde al contenuto. ${writer} non sta recitando sincerità, non sta toccando le tue emozioni, non sta gestendo come lo prendi. Le parole dicono semplicemente ciò che dicono, e quella dirittura ha un suono che impari a riconoscere.\n\nNon c'è esitazione nemmeno. Nessun "forse," nessun "immagino," nessun qualificatore impilato su qualificatore per lasciare una porta sul retro aperta. Chi è insicuro esita; chi sa cosa ti sta dicendo non ne ha bisogno. E il messaggio non si sovra-spiega — c'è solo il dettaglio sufficiente a dire cosa è successo, niente impalcatura intorno a una storia tenuta insieme a mano. Il volume delle parole corrisponde al momento, ed è un segnale nell'altra direzione: questo è ricordo, non costruzione.\n\nPuoi posarlo senza peso, ${name}. È semplicemente ciò che dice — nessun peso nascosto, nessun secondo significato da portare a casa. A volte un messaggio è solo un messaggio, e questo è uno di quelli.`,
        `Siediti un attimo, ${name}. Il messaggio è qui, e la strada scorre chiara. Lascia che ti indichi cosa vedo. Il messaggio non si contraddice. Una parte si allinea con la successiva, come fanno i dettagli quando qualcuno ha vissuto qualcosa e te la sta raccontando. Non ci sono cuciture visibili, nessun punto in cui senti la storia tenuta insieme a mano. Quella coerenza interna è silenziosa — la noti non notandola, per l'assenza dell'oscillazione.\n\nE il linguaggio non sta pilotando i tuoi sentimenti. ${writer} non cerca le tue emozioni invece dei fatti, non stende calore o senso di colpa per spostarti dal tuo terreno. Il messaggio dichiara cosa è successo e ti lascia la tua reazione. È più difficile di quanto sembri — la maggior parte della gente vuole che tu senta un certo modo su ciò che ti sta dicendo. Qui, ti è affidata la verità piana.\n\nNessuna sincerità è troppo venduta nemmeno. La verità sta semplicemente lì sulle sue gambe. Quindi prendilo per quello che è, ${name}. L'aria è limpida su questo — prendilo così com'è, non c'è bisogno di trattenere il respiro o guardarsi alle spalle.`,
        `Accomodati, ${name}. Ho steso questo messaggio sul tavolo tra noi, e te lo dico chiaro — non c'è nulla qui che ti chieda di leggere tra le righe. Il linguaggio è piano e fermo. ${writer} non sta vestendo le parole, non sta aggiungendo dettagli che il momento non richiedeva, non sta costruendo impalcature intorno a qualcosa che dovrebbe stare in piedi da solo. Il volume del messaggio corrisponde al momento, ed è il suono di chi ricorda, non di chi costruisce.\n\nNon c'è sincerità troppo venduta — nessun "sinceramente," nessun "te lo prometto," nessuna insistenza su una dirittura che meriterebbe un secondo sguardo. Una verità piana non ha bisogno di un pitch, e questa non te lo sta dando. E il tono è pari — nessuna ostilità, nessuna pressione, nessun calore alzato per sopraffare o controllare. Ti parla e basta, da persona a persona, come un messaggio quando nessuno sta lavorando un angolo.\n\nI dettagli stanno dove dovrebbero, e niente fa scattare il segnale. Puoi prendere questo per quello che dice, ${name}. Questo è un semaforo verde — passa oltre e non pensarci due volte.`,
        `Vieni qui, ${name}. Ho questo messaggio davanti, e sarò franco — si legge onesto. Lascia che ti spieghi perché. La prima cosa è che il linguaggio non sta pilotando come ti senti. ${writer} non cerca le tue emozioni, non stende calore o pressione per spostarti dal tuo terreno. Il messaggio ti dice cosa è successo e ti lascia la tua reazione. È una forma di rispetto, ed è più rara di quanto dovrebbe.\n\nLe parole sono dirette, anche — niente esitazioni, niente qualificatore su qualificatore, nessuna porta sul retro lasciata aperta. Chi ti dice la verità non ha bisogno di ammorbidirla o lasciare spazio per ritirarsi. E il messaggio è coerente con se stesso; una parte non contraddice l'altra. I dettagli stanno naturalmente, come fanno quando qualcuno ricorda, non quando costruisce. Non c'è over-assertion, nessuna sincerità venduta — la verità sta semplicemente sulle sue gambe.\n\nQuindi ecco la bella notizia, ${name} — questo messaggio non sta cercando di nascondere nulla. Puoi prenderlo così com'è, e lasciarlo essere facile. Lascialo essere leggero.`,
      ],
      es: [
        `Acércate, ${name}. El sol va cayendo despacio hacia el horizonte, y este mensaje — se lee fácil, como un camino abierto en una tarde despejada. Lo leí dos veces, y esto es lo que destaca: el lenguaje es directo. ${writer} dice lo que quiere decir sin rellenarlo con calificativos ni suavizar los bordes, y esa llanura vale la pena notarla porque no es lo habitual. La mayoría de la gente titubea sin darse cuenta. Aquí, el hilo va derecho.\n\nY el mensaje es coherente consigo mismo — una parte no tropieza con la otra. Los detalles están donde deben, como cuando alguien recuerda en vez de construye. ¿Sabes cómo una historia que se arma en tiempo real tiende a tambalearse bajo su propio peso? Esta no tambalea. Se queda ahí, sólida y llana.\n\nTampoco hay sobre-afirmación — ningún "lo juro," ningún "honestamente," ninguna sinceridad a la venta. Una verdad que se sostiene sola no necesita apuntalarse, y esta no lo pide. El tono no está dirigiendo cómo te sientes; solo te está diciendo qué pasó. Es una forma de respeto, ${name}. Así que tómalo por lo que es, y déjalo ser fácil. El camino está abierto, el clima está despejado — pasa de largo.`,
        `Siéntate un rato, ${name}. Tengo el mensaje aquí, y el clima es sereno. Déjame mostrarte lo que veo, porque incluso un mensaje limpio merece una mirada real. Lo primero es el tono — coincide con el contenido. ${writer} no está actuando sinceridad, no está tocando tus emociones, no está manejando cómo lo tomas. Las palabras solo dicen lo que dicen, y esa rectitud tiene un sonido que aprendes a reconocer.\n\nTampoco hay titubeo. Ningún "quizá," ningún "supongo," ningún calificativo apilado sobre calificativo para dejar una puerta trasera abierta. Quien es inseguro titubea; quien sabe lo que te está diciendo no lo necesita. Y el mensaje no se sobre-explica — hay solo el detalle suficiente para decir qué pasó, ningún andamio alrededor de una historia sostenida a mano. El volumen de las palabras coincide con el momento, y es una señal en la otra dirección: esto es recuerdo, no construcción.\n\nPuedes dejarlo sin peso, ${name}. Es simplemente lo que dice — sin peso oculto, sin segundo significado que llevar a casa. A veces un mensaje es solo un mensaje, y este es uno de esos.`,
        `Acomódate, ${name}. El mensaje está aquí, y el camino va claro. Déjame señalarte lo que veo. El mensaje no se contradice. Una parte cuadra con la siguiente, como los detalles cuando alguien vivió algo y solo te lo está contando. No hay costuras visibles, ningún punto donde sientes la historia sostenida a mano. Esa coherencia interna es silenciosa — la notas no notándola, por la ausencia del tambaleo.\n\nY el lenguaje no está dirigiendo tus sentimientos. ${writer} no busca tus emociones en vez de los hechos, no pone calor ni culpa para sacarte de tu terreno. El mensaje solo dice qué pasó y te deja tener tu propia reacción. Es más difícil de lo que parece — la mayoría quiere que sientas de cierto modo sobre lo que te dicen. Aquí, se te confía la verdad llana.\n\nTampoco se sobre-vende la sinceridad. La verdad simplemente se queda ahí sobre sus propias piernas. Así que tómalo por lo que es, ${name}. El aire está despejado en este — tómalo directo, no hay necesidad de aguantar la respiración ni mirar por encima del hombro.`,
        `Toma asiento, ${name}. Puse este mensaje en la mesa entre nosotros, y te lo digo claro — no hay nada aquí que te pida leer entre líneas. El lenguaje es llano y firme. ${writer} no está vistiendo las palabras, no está añadiendo detalles que el momento no pedía, no está construyendo andamios alrededor de algo que debería sostenerse solo. El volumen del mensaje coincide con el momento, y es el sonido de quien recuerda, no de quien construye.\n\nNo hay sinceridad sobre-vendida — ningún "honestamente," ningún "te lo prometo," ninguna insistencia en rectitud que mereciera una segunda mirada. Una verdad llana no necesita un discurso, y este no te lo está dando. Y el tono es parejo — sin hostilidad, sin presión, sin calor subido para abrumar o controlar. Solo te habla, de persona a persona, como un mensaje cuando nadie está trabajando un ángulo.\n\nLos detalles están donde deben, y nada hace saltar la señal. Puedes tomar este por lo que dice, ${name}. Este es un semáforo verde — pasa de largo y no le des una segunda pensada.`,
        `Ven acá, ${name}. Tengo este mensaje enfrente, y seré franco — se lee honesto. Déjame explicarte por qué. Lo primero es que el lenguaje no está dirigiendo cómo te sientes. ${writer} no busca tus emociones, no pone calor ni presión para sacarte de tu terreno. El mensaje te dice qué pasó y te deja tener tu reacción. Es una forma de respeto, y es más rara de lo que debería.\n\nLas palabras son directas, también — sin titubeos, sin calificativo sobre calificativo, sin puerta trasera abierta. Quien te dice la verdad no necesita suavizarla ni dejar espacio para retroceder. Y el mensaje es coherente consigo mismo; una parte no contradice a la otra. Los detalles están naturalmente, como cuando alguien recuerda, no cuando construye. No hay sobre-afirmación, ninguna sinceridad a la venta — la verdad simplemente se sostiene sobre sus piernas.\n\nAsí que aquí están las buenas noticias, ${name} — este mensaje no está intentando ocultar nada. Puedes tomarlo directo, y dejarlo ser fácil. Déjalo ser ligero.`,
      ],
    };
    const pool = cleanVariants[l];
    return pool[((subjectName || "").length + (userName || "").length) % pool.length];
  }

  const idx = openingIdx(deceitScore);
  const opening = OPENINGS[l][idx].replace(/{name}/g, name);

  // Behavior discussion — one dialogue block per triggered theme, woven
  // with transitions into a long, living discourse. Never names markers,
  // never quotes the message.
  const triggeredNums = triggered.map((m) => m.number);
  const themes = topThemes(triggeredNums);
  // Keep the fallback roughly half-length: cover the top 2 themes only.
  const topThemeKeys = themes.map((t) => t.key).slice(0, 2);
  const transitions = TRANSITIONS[l];

  const blocks = topThemeKeys.map((key, i) => {
    const block = THEME_DIALOGUE[key][l](writer);
    if (i === 0) return block;
    return `${transitions[(i - 1) % transitions.length]} ${block}`;
  });
  const behaviorText = blocks.join(" ");

  // Synthesis — what the combined pattern suggests
  const synLead = SYNTHESIS_LEADS[l][idx % SYNTHESIS_LEADS[l].length];
  let synthesis;
  if (themes.length > 0) {
    const topTheme = THEMES[themes[0].key];
    const signalText = topTheme.signal[l];
    if (l === "it") synthesis = `Tiriamo i fili. ${synLead} ${signalText}. E questo, ${name}, non è un dettaglio — è il disegno che emerge quando guardi i pezzi insieme invece che uno alla volta. La strada che ${writer} sta percorrendo non è una strada qualunque; è una strada con una direzione, e la direzione te la danno i pezzi quando smetti di guardarli isolati.`;
    else if (l === "es") synthesis = `Jalemos los hilos. ${synLead} ${signalText}. Y eso, ${name}, no es un detalle — es el dibujo que emerge cuando miras las piezas juntas en vez de una a una. El camino que ${writer} está recorriendo no es un camino cualquiera; es un camino con una dirección, y la dirección te la dan las piezas cuando dejas de mirarlas aisladas.`;
    else synthesis = `Let's pull the threads. ${synLead} ${signalText}. And that, ${name}, is not a detail — it is the shape that shows up when you look at the pieces together instead of one at a time. The road ${writer} is traveling is not just any road; it is a road with a direction, and the direction is what the pieces give you when you stop looking at them in isolation.`;
  } else {
    if (l === "it") synthesis = `${synLead} qualcosa nel wording che chiede attenzione.`;
    else if (l === "es") synthesis = `${synLead} algo en el wording que pide atención.`;
    else synthesis = `${synLead} something in the wording that asks for attention.`;
  }

  // Score connection — how the patterns add up to the number on the dash,
  // and the caveat that patterns are signals, not proof of intent.
  let scoreConnection;
  if (l === "it") scoreConnection = ` E quel ${deceitScore}% sul cruscotto, ${name}? Non è un numero a caso. È il peso di questi pezzi sommati insieme — ogni comportamento che abbiamo appena guardato aggiunge la sua parte al totale. Ma trattalo per quello che è: una lettura del linguaggio, non un verdetto sull'anima di ${writer}. I pattern possono segnalare uno stato d'animo — nervosismo, difensiva, il desiderio di pilotare — senza provare che ${writer} stia mentendo deliberatamente. La gente esita quando è in ansia, non solo quando inganna. Il punteggio riflette quanti pattern sono emersi e quanto forte; non legge la mente.`;
  else if (l === "es") scoreConnection = ` ¿Y ese ${deceitScore}% en el tablero, ${name}? No es un número al azar. Es el peso de estas piezas sumadas — cada comportamiento que acabamos de mirar aporta su parte al total. Pero trátalo por lo que es: una lectura del lenguaje, no un veredicto sobre el alma de ${writer}. Los patrones pueden señalar un estado de ánimo — nerviosismo, defensiva, el deseo de dirigir — sin probar que ${writer} esté mintiendo deliberadamente. La gente titubea cuando está ansiosa, no solo cuando engaña. El puntaje refleja cuántos patrones surgieron y qué tan fuerte; no lee mentes.`;
  else scoreConnection = ` And that ${deceitScore}% on the dash, ${name}? It is not a random number. It is the weight of these pieces added together — every behavior we just looked at contributes its part to the total. But hold it for what it is: a read of the language, not a verdict on ${writer}'s soul. Patterns can signal a state of mind — nervousness, defensiveness, a wish to steer — without proving ${writer} is deliberately lying. People hedge when they are anxious, not just when they are deceitful. The score reflects how many patterns showed up and how strongly; it does not read minds.`;

  // Closing — scaled by deceit band, delivered like the last thing you'd
  // say to a friend before they drive home. The worth-separation reminder
  // only appears for moderate and high deceit; low deceit gets a calm,
  // affirming close with no mention of worth.
  const band = deceitScore === 0 ? "clean" : deceitScore < 25 ? "low" : deceitScore <= 55 ? "moderate" : "high";
  const closingPool = CLOSINGS[l][band];
  const closing = closingPool[Math.floor(deceitScore) % closingPool.length];

  let prelude;
  if (band === "clean") {
    if (l === "it") prelude = `Prendilo per quello che è, ${name}. `;
    else if (l === "es") prelude = `Tómalo por lo que es, ${name}. `;
    else prelude = `Take it for what it is, ${name}. `;
  } else if (band === "low") {
    if (l === "it") prelude = `Prendilo per quello che è, ${name}, e tieni gli occhi aperti. `;
    else if (l === "es") prelude = `Tómalo por lo que es, ${name}, y mantén los ojos abiertos. `;
    else prelude = `Take it for what it is, ${name}, and keep your eyes open. `;
  } else {
    if (l === "it") prelude = `E non è un verdetto su di te — è una lettura della strada che ${writer} sta percorrendo. `;
    else if (l === "es") prelude = `Y no es un veredicto sobre ti — es una lectura del camino que ${writer} está recorriendo. `;
    else prelude = `And that is not a verdict on you — it is a read on the road ${writer} is traveling. `;
  }

  return `${opening} ${behaviorText} ${synthesis} ${scoreConnection} ${prelude}${closing}`;
}