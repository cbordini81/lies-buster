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
    low: "Another person's words reveal their own state, not your value. The road is open, the weather's clear — let it be easy.",
    moderate: "Seeing the pattern clear is its own kind of strength, and your worth isn't tied to the weather someone else is driving through.",
    high: "You deserve honesty, and what was sent your way says everything about the sender and nothing about you. Hold that like a truth you'd hand somebody on a hard day.",
  },
  it: {
    low: "Le parole di un altro rivelano il suo stato, non il tuo valore. La strada è aperta, il tempo è sereno — lascia che sia facile.",
    moderate: "Vedere il pattern chiaramente è una forma di forza, e il tuo valore non è legato al tempo che qualcun altro sta attraversando.",
    high: "Meriti onestà, e ciò che ti è stato inviato dice tutto sul mittente e nulla su di te. Tienilo come una verità che daresti a qualcuno in un giorno difficile.",
  },
  es: {
    low: "Las palabras de otro revelan su propio estado, no tu valor. El camino está abierto, el clima está despejado — déjalo ser fácil.",
    moderate: "Ver el patrón con claridad es su propia forma de fuerza, y tu valor no está atado al clima que alguien más está atravesando.",
    high: "Mereces honestidad, y lo que te enviaron dice todo sobre quien lo envió y nada sobre ti. Sostén eso como una verdad que le entregarías a alguien en un día difícil.",
  },
};

const THEME_LEADS = {
  en: [
    "There's a thread running through this where {signal}.",
    "You can feel it in the rhythm of the wording — {signal}.",
    "And then the language shifts, and {signal}.",
    "Watch this part — {signal}.",
    "Here's where it turns — {signal}.",
  ],
  it: [
    "C'è un filo che attraversa tutto questo in cui {signal}.",
    "Lo senti nel ritmo del wording — {signal}.",
    "E poi il linguaggio si sposta, e {signal}.",
    "Guarda questa parte — {signal}.",
    "Ecco dove gira — {signal}.",
  ],
  es: [
    "Hay un hilo que corre por todo esto en el que {signal}.",
    "Lo sientes en el ritmo del wording — {signal}.",
    "Y luego el lenguaje cambia, y {signal}.",
    "Mira esta parte — {signal}.",
    "Aquí es donde gira — {signal}.",
  ],
};

const SYNTHESIS_LEADS = {
  en: ["All together, it suggests", "The combined pattern indicates", "Taken as a whole, this is consistent with"],
  it: ["Nel complesso, suggerisce", "Il pattern combinato indica", "Preso nel suo insieme, questo è coerente con"],
  es: ["Todo junto, sugiere", "El patrón combinado indica", "Tomado en su conjunto, esto es consistente con"],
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
  if (triggered.length === 0) {
    return l === "it"
      ? `Questo messaggio si legge pulito, ${name}. Niente esitazioni, niente contraddizioni, nessun segno che ${writer} stia cercando di pilotare come vedi le cose — il linguaggio è diretto e coerente, e questo vale la pena notarlo. Un messaggio che non ti chiede di leggere tra le righe è un messaggio che ti affida la verità. Prendilo per quello che dice, e lascialo essere semplice. Le parole di un altro rivelano il suo stato, non il tuo valore. La strada è aperta, il tempo è sereno — lascia che sia facile.`
      : l === "es"
        ? `Este mensaje se lee limpio, ${name}. Sin titubeos, sin contradicciones, sin señales de que ${writer} esté intentando dirigir cómo ves las cosas — el lenguaje es directo y coherente, y eso vale la pena notarlo. Un mensaje que no te pide leer entre líneas te confía la verdad. Tómalo por lo que dice, y déjalo ser simple. Las palabras de otro revelan su propio estado, no tu valor. El camino está abierto, el clima está despejado — déjalo ser fácil.`
        : `This one reads clean, ${name}. No hedging, no contradiction, no sign that ${writer} is working to steer how you see things — the language is direct and consistent, and that's worth noticing. A message that doesn't ask you to read between the lines is a message that trusts you with the truth. Take it at face value, and let it be easy. Another person's words reveal their own state, not your value. The road is open, the weather's clear — let it be easy.`;
  }

  const idx = openingIdx(deceitScore);
  const opening = OPENINGS[l][idx].replace(/{name}/g, name);

  // Behavior discussion — describe the top themes by what they signal,
  // never naming markers or quoting the message.
  const triggeredNums = triggered.map((m) => m.number);
  const themes = topThemes(triggeredNums);
  const leads = THEME_LEADS[l];
  const topThemeKeys = themes.slice(0, 3).map((t) => t.key);
  const behaviorParts = topThemeKeys.map((key, i) => {
    const lead = leads[i % leads.length];
    const signalText = THEMES[key].signal[l];
    return lead.replace("{signal}", signalText);
  });
  const behaviorText = behaviorParts.join(" ");

  // Synthesis — what the combined pattern suggests
  const synLead = SYNTHESIS_LEADS[l][idx % SYNTHESIS_LEADS[l].length];
  let synthesis;
  if (themes.length > 0) {
    const topTheme = THEMES[themes[0].key];
    const signalText = topTheme.signal[l];
    synthesis = `${synLead} ${signalText}.`;
  } else {
    if (l === "it") synthesis = `${synLead} qualcosa nel wording che chiede attenzione.`;
    else if (l === "es") synthesis = `${synLead} algo en el wording que pide atención.`;
    else synthesis = `${synLead} something in the wording that asks for attention.`;
  }

  // Closing — scaled by deceit band
  const band = deceitScore < 25 ? "low" : deceitScore <= 55 ? "moderate" : "high";
  const closing = CLOSINGS[l][band];

  if (l === "it") {
    return `${opening} ${behaviorText} ${synthesis} Non è un verdetto su di te — è una lettura della strada che ${writer} sta percorrendo. ${closing}`;
  }
  if (l === "es") {
    return `${opening} ${behaviorText} ${synthesis} No es un veredicto sobre ti — es una lectura del camino que ${writer} está recorriendo. ${closing}`;
  }
  return `${opening} ${behaviorText} ${synthesis} That's not a verdict on you — it's a read on the road ${writer} is traveling. ${closing}`;
}