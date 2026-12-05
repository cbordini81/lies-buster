// Client-side deterministic "Why this verdict?" composer — Angela's voice.
// Grounded, direct, kind, compassionate. Plainspoken warmth, practical
// wisdom, gentle humor — her OWN expressions. Quotes the actual words
// from the message and explains why they matter. EN/IT/ES. No LLM, no
// network call — instant.

import { themeOf, topThemes } from "./deceptionThemes";
import { getVerdict } from "./verdictDisplay";

const QUOTE_RE = /"([^"]+)"/g;

function extractQuotes(detail) {
  if (!detail) return [];
  const out = [];
  for (const m of (detail.matchAll || []).call(detail, QUOTE_RE)) {
    const q = m[1].trim();
    if (q.length < 1) continue;
    if (/^(en|in|the|nel|nella|nella message|nel messaggio)$/i.test(q)) continue;
    out.push(q);
  }
  // Fallback for older engines without matchAll
  if (out.length === 0 && detail) {
    let match;
    const re = /"([^"]+)"/g;
    while ((match = re.exec(detail)) !== null) {
      const q = match[1].trim();
      if (q.length < 1) continue;
      if (/^(en|in|the|nel|nella|nella message|nel messaggio)$/i.test(q)) continue;
      out.push(q);
    }
  }
  return out;
}

function joinQuotes(qs, lang) {
  if (qs.length === 0) return "";
  if (qs.length === 1) return `"${qs[0]}"`;
  const and = lang === "it" ? "e" : lang === "es" ? "y" : "and";
  return `"${qs.slice(0, -1).join('", "')}" ${and} "${qs[qs.length - 1]}"`;
}

const ACCENTS = {
  à: "a", á: "a", â: "a", ã: "a", ä: "a", è: "e", é: "e", ê: "e", ë: "e",
  ì: "i", í: "i", î: "i", ï: "i", ò: "o", ó: "o", ô: "o", õ: "o", ö: "o",
  ù: "u", ú: "u", û: "u", ü: "u", ç: "c", ñ: "n",
};
const APOSTROPHES = "'`´’‘‛′";

// The engine reports what it matched on folded text — lowercased, no accents,
// no apostrophes ("eri gia arrabbiato"). Quoting that back at an Italian
// reader looks like broken Italian, so each quote is traced back to the span
// of the message it came from and shown exactly as it was written.
function fold(s) {
  return String(s)
    .toLowerCase()
    .split("")
    .map((ch) => (APOSTROPHES.includes(ch) ? "" : ACCENTS[ch] || ch))
    .join("")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function indexOriginal(raw) {
  let norm = "";
  const at = [];
  for (let i = 0; i < raw.length; i++) {
    const ch = raw[i];
    if (APOSTROPHES.includes(ch)) continue;
    const low = ch.toLowerCase();
    const folded = ACCENTS[low];
    if (!folded && !/[a-z0-9]/.test(low)) {
      if (norm.endsWith(" ")) continue;
      norm += " ";
      at.push(i);
      continue;
    }
    norm += folded || low;
    at.push(i);
  }
  return { raw, norm, at };
}

function restoreQuote(source, quote) {
  if (!source) return quote;
  const q = fold(quote);
  if (!q) return quote;
  const start = source.norm.indexOf(q);
  if (start === -1) return quote;
  const end = source.at[start + q.length - 1];
  if (end == null) return quote;
  return source.raw.slice(source.at[start], end + 1).replace(/\s+/g, " ").trim();
}

const SIGNALS_DEEP = {
  en: {
    emotionalManipulation: "That wording isn't telling you what happened — it's steering how you feel about it, and those are two different things. A person who's simply recounting events doesn't need to reach for your emotions to do it, so it's worth pausing to ask: what would change for them if you felt calm instead of upset? That tells you something about what the words are for.",
    defensiveness: "That language is pushing back before there's anything to push back against, and that's a tell in itself. When someone's guards go up that fast, it's fair to wonder what they're standing in front of — people who have nothing to hide rarely work this hard to hide it. They may not even notice they're doing it, but you can.",
    overAssertion: "When someone works that hard to tell you they're honest, the effort is what stands out. Sincerity that needs to be sold usually has a reason it needs selling, and the plain truth tends to just sit there without any help. You don't have to convince someone you're telling the truth if you are.",
    aggression: "That tone isn't really talking — it's overwhelming, and there's a difference worth noticing. Hostility can be a way to shut the door before the questions come through it, so notice how you feel after reading it: if you feel smaller, or quieter, or like you'd rather not ask the thing you wanted to ask, that's information worth holding onto.",
    inconsistency: "That message doesn't line up with itself, and the place where it doesn't is the place to look. When words contradict each other, something's being smoothed over, and the smoothing is usually right where the truth is leaking through. It's worth asking plainly: what would make someone say two things that don't fit together?",
    overExplanation: "That's more detail than the moment calls for, and the volume is the thing to notice. People who remember what happened tend to give you what you asked for; people who are constructing a story tend to give you everything. The truth doesn't usually need that much scaffolding around it.",
    concealment: "That's not a housekeeping detail — the record was changed after you'd already seen it, kept quiet, and then you were asked to leave it alone and work from the version they prefer. Those three moves lean the same way, and the direction is what matters: the change itself could have been an ordinary correction, but the silence around it was a decision. If the edit had been reasonable, saying it out loud would have cost nothing. You're allowed to ask what it said before, and to want that answer in writing.",
    favorsLedger: "That's a ledger being opened in the middle of your question, and it's worth naming. Everything they've done for you gets laid against the thing you actually asked about, and your question quietly turns into a debt. Past kindness doesn't answer a present question, and a friendship isn't a running account — both things can be true at once: you can value what they've done and still be owed an answer about this. When the ledger opens, the fair response is simple: I'm not questioning your history, I'm asking about what happened.",
    blameReversal: "That's your question being handed back to you as a charge, and it's worth naming. You asked about something they did, and the answer arrives as a complaint about you — so the next thing you have to do is defend yourself instead of getting an answer. It works because it's quick: by the time you're explaining why you're not to blame, the thing you actually asked about has left the room. You're allowed to put it back where it belongs. I'll talk about that with you, and first I asked about this.",
    dismissiveGaslighting: "That wording isn't disagreeing with you — it's trying to make you doubt your own reading of things, and those are two very different things. When someone needs you to question yourself, it's worth asking whose perspective that serves, because it usually isn't yours. You're allowed to trust what you saw and what you felt.",
    covertManipulation: "None of that is loud, and that's what makes it worth looking at. A wrong gets admitted without ever being named, so there's guilt in the room and nothing you could actually answer. Your own feelings get described back to you as though they were already settled, which ends a conversation while looking like it's opening one. And a goodbye arrives wrapped in forever, so the ending keeps a way back. Each of those moves the talk away from what happened and toward how you're supposed to feel — and that, more than any one phrase, is the thing to notice.",
  },
  it: {
    emotionalManipulation: "Quella formulazione non ti sta dicendo cosa è successo — sta orientando come ti senti al riguardo, e sono due cose diverse. Chi si limita a raccontare i fatti non ha bisogno di toccare le tue emozioni per farlo, quindi vale la pena fermarsi e chiedersi: cosa cambierebbe per loro se ti sentissi calmo invece che turbato? Questo dice qualcosa su a cosa servono quelle parole.",
    defensiveness: "Quel linguaggio reagisce prima che ci sia qualcosa contro cui reagire, e questo è già un segnale. Quando le difese di qualcuno si alzano così in fretta, è legittimo chiedersi cosa stanno proteggendo — chi non ha nulla da nascondere raramente lavora così tanto per nasconderlo. Forse non se ne accorgono nemmeno, ma tu sì.",
    overAssertion: "Quando qualcuno lavora così tanto per dirti che è onesto, è lo sforzo a saltare agli occhi. La sincerità che ha bisogno di essere venduta di solito ha un motivo per cui le serve, e la verità semplice, di solito, sta lì senza bisogno di aiuto. Non devi convincere qualcuno che stai dicendo la verità, se la stai dicendo.",
    aggression: "Quel tono non sta davvero parlando — sta sopraffacendo, e c'è una differenza che vale la pena notare. L'ostilità può essere un modo per chiudere la porta prima che le domande entrino, quindi nota come ti senti dopo averlo letto: se ti senti più piccolo, o ti viene da parlare meno, o come se preferissi non fare la domanda che volevi fare, quella è un'informazione da tenere stretta.",
    inconsistency: "Quel messaggio non è coerente con se stesso, e il punto in cui non lo è è il punto da guardare. Quando le parole si contraddicono, qualcosa viene ammorbidito, e di solito è proprio lì che la verità trapela. Vale la pena chiederselo chiaramente: cosa farebbe dire a qualcuno due cose che non vanno insieme?",
    overExplanation: "Sono più dettagli di quanti il momento ne richieda, e il volume è la cosa da notare. Chi ricorda cosa è successo tende a darti quello che hai chiesto; chi sta costruendo una storia tende a darti tutto. Di solito la verità non ha bisogno di tutta quell'impalcatura intorno.",
    concealment: "Non è un dettaglio di ordinaria amministrazione — il documento è stato cambiato dopo che lo avevi già visto, taciuto, e poi ti è stato chiesto di lasciar stare e lavorare dalla versione che preferiscono. Sono tre mosse che pendono nella stessa direzione, e la direzione è ciò che conta: il cambio in sé poteva essere una correzione normale, ma il silenzio attorno era una decisione. Se la modifica fosse stata ragionevole, dirlo non sarebbe costato niente. Hai il diritto di chiedere cosa diceva prima, e di volere quella risposta per iscritto.",
    favorsLedger: "È un registro aperto in mezzo alla tua domanda, e vale la pena nominarlo. Tutto quello che hanno fatto per te viene messo contro la cosa che hai davvero chiesto, e la tua domanda diventa piano piano un debito. La gentilezza passata non risponde a una domanda presente, e un'amicizia non è un conto corrente — possono essere vere entrambe le cose: puoi tenere in conto ciò che hanno fatto e avere comunque diritto a una risposta su questo. Quando si apre il registro, la risposta giusta è semplice: non sto mettendo in dubbio la tua storia, ti sto chiedendo cosa è successo.",
    blameReversal: "È la tua domanda che ti viene restituita come accusa, e vale la pena nominarlo. Hai chiesto di qualcosa che hanno fatto, e la risposta arriva come una lamentela su di te — così la cosa successiva che devi fare è difenderti invece di ricevere una risposta. Funziona perché è veloce: quando stai spiegando di non avere colpa, la cosa che avevi davvero chiesto ha già lasciato la stanza. Puoi rimetterla al suo posto: di questo ne parliamo, e prima ti ho chiesto di quest'altro.",
    dismissiveGaslighting: "Quella formulazione non sta dissentendo da te — sta cercando di farti dubitare della tua stessa lettura delle cose, e sono due cose molto diverse. Quando qualcuno ha bisogno che tu metta in dubbio te stesso, vale la pena chiedersi a chi serva quella prospettiva, perché di solito non è la tua. Hai il diritto di fidarti di quello che hai visto e di quello che hai sentito.",
    covertManipulation: "Niente di tutto questo è rumoroso, ed è proprio per questo che vale la pena guardarlo. Si ammette un torto senza mai nominarlo, così nella stanza resta il senso di colpa e non c'è nulla a cui tu possa davvero rispondere. I tuoi sentimenti ti vengono raccontati come se fossero già decisi, il che chiude una conversazione mentre sembra aprirla. E un addio arriva avvolto nel per sempre, così la fine si tiene una via di ritorno. Ognuna di queste mosse sposta il discorso da ciò che è successo a come dovresti sentirti — ed è questo, più di qualsiasi singola frase, la cosa da notare.",
  },
  es: {
    emotionalManipulation: "Esa formulación no te está diciendo qué pasó — está dirigiendo cómo te sientes al respecto, y son dos cosas distintas. Quien simplemente relata los hechos no necesita tocar tus emociones para hacerlo, así que vale la pena detenerse y preguntarse: ¿qué cambiaría para ellos si te sintieras tranquilo en vez de alterado? Eso te dice algo sobre para qué son esas palabras.",
    defensiveness: "Ese lenguaje reacciona antes de que haya algo contra lo que reaccionar, y eso ya es una señal. Cuando las defensas de alguien suben tan rápido, es legítimo preguntarse qué están protegiendo — quien no tiene nada que ocultar rara vez trabaja tanto para ocultarlo. Puede que ni siquiera se den cuenta, pero tú sí.",
    overAssertion: "Cuando alguien trabaja tanto para decirte que es honesto, lo que destaca es el esfuerzo. La sinceridad que necesita ser vendida suele tener un motivo para necesitarlo, y la verdad simple tiende a simplemente estar ahí sin ayuda. No tienes que convencer a alguien de que dices la verdad si la dices.",
    aggression: "Ese tono no está realmente hablando — está abrumando, y hay una diferencia que vale la pena notar. La hostilidad puede ser una forma de cerrar la puerta antes de que las preguntas entren, así que nota cómo te sientes al leerlo: si te sientes más pequeño, o más callado, o como si prefirieras no hacer la pregunta que querías hacer, eso es información que vale la pena guardar.",
    inconsistency: "Ese mensaje no cuadra consigo mismo, y el lugar donde no cuadra es el lugar a mirar. Cuando las palabras se contradicen, algo se está suavizando, y el suavizado suele estar justo donde la verdad se filtra. Vale la pena preguntarlo claramente: ¿qué haría que alguien dijera dos cosas que no encajan?",
    overExplanation: "Son más detalles de los que el momento requiere, y el volumen es lo que hay que notar. Quien recuerda lo que pasó tiende a darte lo que pediste; quien está construyendo una historia tiende a darte todo. La verdad no suele necesitar tanto andamiaje alrededor.",
    concealment: "No es un detalle de mantenimiento — el documento se cambió después de que ya lo habías visto, se calló, y luego te pidieron que lo dejaras así y trabajaras desde la versión que ellos prefieren. Son tres movimientos que inclinan en la misma dirección, y la dirección es lo que importa: el cambio en sí podía ser una corrección normal, pero el silencio alrededor fue una decisión. Si el cambio era razonable, decirlo no habría costado nada. Tienes derecho a preguntar qué decía antes, y a querer esa respuesta por escrito.",
    favorsLedger: "Es un registro abierto en medio de tu pregunta, y vale la pena nombrarlo. Todo lo que han hecho por ti se pone contra la cosa que realmente preguntaste, y tu pregunta se convierte calladamente en una deuda. La amabilidad pasada no responde una pregunta presente, y una amistad no es una cuenta corriente — las dos cosas pueden ser ciertas a la vez: puedes valorar lo que han hecho y aun así merecer una respuesta sobre esto. Cuando se abre el registro, la respuesta justa es simple: no estoy cuestionando tu historia, te estoy preguntando qué pasó.",
    blameReversal: "Es tu pregunta devuelta como una acusación, y vale la pena nombrarlo. Preguntaste por algo que hicieron, y la respuesta llega como una queja sobre ti — así que lo siguiente que tienes que hacer es defenderte en vez de recibir una respuesta. Funciona porque es rápido: para cuando estás explicando que no tienes culpa, lo que realmente preguntaste ya salió de la conversación. Puedes devolverlo a su lugar: de eso hablamos, y primero pregunté por esto otro.",
    dismissiveGaslighting: "Esa formulación no está disintiendo de ti — está intentando que dudes de tu propia lectura de las cosas, y son dos cosas muy distintas. Cuando alguien necesita que te cuestiones, vale la pena preguntar para quién es esa perspectiva, porque normalmente no es la tuya. Tienes derecho a confiar en lo que viste y en lo que sentiste.",
    covertManipulation: "Nada de eso es ruidoso, y por eso mismo vale la pena mirarlo. Se admite un daño sin nombrarlo nunca, así que en la conversación queda la culpa y no hay nada que tú puedas responder de verdad. Tus sentimientos se te describen como si ya estuvieran decididos, lo que cierra una conversación mientras parece abrirla. Y una despedida llega envuelta en un para siempre, así que el final se guarda una puerta de vuelta. Cada uno de esos movimientos aleja la charla de lo que pasó y la lleva a cómo se supone que debes sentirte — y eso, más que cualquier frase suelta, es lo que hay que notar.",
  },
};

const REASON_WHY = {
  en: {
    emotionalManipulation: "that wording is steering your feelings, not stating the facts — and it's worth asking what would change for them if you felt calm instead.",
    defensiveness: "that's deflection — they're answering a question you didn't ask, and when the guards go up that fast, it's fair to wonder what they're in front of.",
    overAssertion: "that's sincerity working too hard to sell itself, and the effort is what stands out — the plain truth doesn't need a pitch.",
    aggression: "that tone overwhelms rather than communicates, and if it leaves you feeling smaller, that's information worth holding onto.",
    inconsistency: "that wording contradicts itself, and the contradiction is where to look — something's being smoothed over.",
    overExplanation: "that's more detail than the moment needs, and the volume is the tell — people who remember give you what you asked for, people who build give you everything.",
    concealment: "that's a change made after you'd seen it, kept quiet, and then asked to be left alone — the silence was the decision.",
    favorsLedger: "that's a ledger of past favors set against your question, which turns it into a debt instead of an answer.",
    blameReversal: "that turns your question into a charge against you, so answering it becomes defending yourself instead of getting an answer.",
    dismissiveGaslighting: "that's not disagreement, that's an attempt to make you doubt your own reading — and you're allowed to trust what you saw and felt.",
    covertManipulation: "that's a wrong admitted without ever being named, your own feelings described back to you, and a farewell that keeps a way back — quiet moves that steer the talk away from what happened.",
  },
  it: {
    emotionalManipulation: "quella formulazione sta orientando i tuoi sentimenti, non dichiarando i fatti — e vale la pena chiedersi cosa cambierebbe per loro se ti sentissi calmo.",
    defensiveness: "quella è una deviazione — stanno rispondendo a una domanda che non hai fatto, e quando le difese si alzano così in fretta, è legittimo chiedersi cosa stiano proteggendo.",
    overAssertion: "è sincerità che lavora troppo per vendersi, e lo sforzo è ciò che salta agli occhi — la verità semplice non ha bisogno di essere venduta.",
    aggression: "quel tono travolge invece di comunicare, e se ti lascia con la sensazione di essere più piccolo, quella è un'informazione da tenere stretta.",
    inconsistency: "quel messaggio si contraddice, e la contraddizione è dove guardare — qualcosa viene ammorbidito.",
    overExplanation: "sono più dettagli di quanti il momento ne richieda, e il volume è il segnale — chi ricorda ti dà quello che hai chiesto, chi costruisce ti dà tutto.",
    concealment: "è una modifica fatta dopo che lo avevi visto, taciuta, e poi ti è stato chiesto di lasciar stare — il silenzio era la decisione.",
    favorsLedger: "è un registro di favori passati messo contro la tua domanda, che la trasforma in un debito invece che in una risposta.",
    blameReversal: "trasforma la tua domanda in un'accusa contro di te, così rispondere diventa difenderti invece di ricevere una risposta.",
    dismissiveGaslighting: "non è dissenso, è un tentativo di farti dubitare della tua lettura — e hai il diritto di fidarti di quello che hai visto e sentito.",
    covertManipulation: "è un torto ammesso senza mai essere nominato, i tuoi sentimenti raccontati a te, e un addio che si tiene una via di ritorno — mosse silenziose che portano il discorso lontano da ciò che è successo.",
  },
  es: {
    emotionalManipulation: "esa formulación dirige tus sentimientos, no declara los hechos — y vale la pena preguntarse qué cambiaría para ellos si te sintieras tranquilo.",
    defensiveness: "eso es deflexión — están respondiendo una pregunta que no hiciste, y cuando las defensas suben tan rápido, es legítimo preguntarse qué están protegiendo.",
    overAssertion: "es sinceridad que trabaja demasiado para venderse, y el esfuerzo es lo que destaca — la verdad simple no necesita un discurso.",
    aggression: "ese tono abruma en lugar de comunicar, y si te deja sintiéndote más pequeño, eso es información que vale la pena guardar.",
    inconsistency: "esa formulación se contradice, y la contradicción es donde mirar — algo se está suavizando.",
    overExplanation: "son más detalles de los que el momento requiere, y el volumen es la señal — quien recuerda te da lo que pediste, quien construye te lo da todo.",
    concealment: "es un cambio hecho después de que lo viste, callado, y luego te pidieron dejarlo — el silencio fue la decisión.",
    favorsLedger: "es un registro de favores pasados puesto contra tu pregunta, que la convierte en deuda en vez de respuesta.",
    blameReversal: "convierte tu pregunta en una acusación contra ti, así que responder se vuelve defenderte en vez de recibir una respuesta.",
    dismissiveGaslighting: "no es desacuerdo, es un intento de hacerte dudar de tu propia lectura — y tienes derecho a confiar en lo que viste y sentiste.",
    covertManipulation: "es un daño admitido sin nombrarlo nunca, tus sentimientos descritos de vuelta hacia ti, y una despedida que se guarda una puerta de vuelta — movimientos silenciosos que alejan la conversación de lo que pasó.",
  },
};

const OPENINGS = {
  en: {
    truthful: "The overall verdict leans truthful, but a few markers still came up, and they're worth a straight look before you move on. Here's each one, plainly, what the actual words do, and why the message still reads as sincere on the whole.",
    deceitful: "The overall verdict leans deceitful, and there's no kind way to pretty that up — so let's be straight about what's here. Every marker that fired, the actual words behind it, what those words do, and what the pattern suggests when you line them up. You deserve an honest verdict, not a softened one.",
  },
  it: {
    truthful: "Il verdetto generale è sincero, ma alcuni indicatori sono emersi, e meritano uno sguardo onesto prima di andare avanti. Ecco ognuno di essi, spiegato chiaramente: cosa fanno le parole reali, e perché nel complesso il messaggio resta sincero.",
    deceitful: "Il verdetto generale è ingannevole, e non c'è un modo gentile di abbellirlo — quindi parliamone chiaramente. Ogni indicatore attivato, le parole reali che lo hanno acceso, cosa fanno quelle parole e cosa suggerisce lo schema quando le metti in fila. Meriti un verdetto onesto, non addolcito.",
  },
  es: {
    truthful: "El veredicto general es sincero, pero algunos indicadores surgieron, y merecen una mirada honesta antes de seguir. Aquí está cada uno, claramente, qué hacen las palabras reales, y por qué el mensaje en conjunto se lee como sincero.",
    deceitful: "El veredicto general es engañoso, y no hay una forma amable de adornarlo — así que hablemos claro de lo que hay. Cada indicador activado, las palabras reales detrás, qué hacen esas palabras y qué sugiere el patrón cuando los alineas. Mereces un veredicto honesto, no suavizado.",
  },
};

const CONNECTORS = {
  en: ["", "Then there's ", "There's also ", "And one more worth looking at — ", "And this one too: ", "And don't overlook this: ", "And then there's "],
  it: ["", "Poi c'è ", "C'è anche ", "E un altro da guardare — ", "E anche questo: ", "E non trascurare questo: ", "E poi c'è "],
  es: ["", "Luego está ", "También hay ", "Y uno más que vale la pena mirar — ", "Y este también: ", "Y no pases por alto este: ", "Y luego está "],
};

const OVERALL = {
  en: {
    truthful: "When you line those up, the picture is this: the markers that fired are mild, and they don't tip the message into deception. The direct, consistent language around them carries more weight, so the verdict lands on the truthful side. A flag or two isn't a verdict — it's a flag. You don't ignore it, but you don't build a case on it either. You notice it, you set it down, and you keep your eyes open.",
    deceitful: "When you line those up, a pattern comes through — and it's not random. These signals lean the same direction, and together they suggest the message is doing more than simply communicating. You can't take them one at a time and explain each one away; you have to look at the whole of it and ask whether they'd all point the same way by accident. That's not how patterns work. This is something to read with your eyes open and your feet on the ground.",
  },
  it: {
    truthful: "Quando li metti in fila, il quadro è questo: gli indicatori attivati sono lievi, e non fanno pendere il messaggio verso l'inganno. Il linguaggio diretto e coerente che li circonda pesa di più, quindi il verdetto resta sul lato sincero. Un campanello o due non sono un verdetto — sono un campanello. Non lo ignori, ma non ci costruisci sopra un caso. Lo noti, lo metti da parte e tieni gli occhi aperti.",
    deceitful: "Quando li metti in fila, emerge uno schema — e non è casuale. Questi segnali pendono nella stessa direzione e, insieme, suggeriscono che il messaggio sta facendo più che comunicare e basta. Non puoi prenderli uno alla volta e spiegare ognuno per conto suo; devi guardare il quadro intero e chiederti se potessero puntare tutti nella stessa direzione per caso. Non è così che funzionano gli schemi. È qualcosa da leggere con gli occhi aperti e i piedi per terra.",
  },
  es: {
    truthful: "Cuando los alineas, el cuadro es este: los indicadores que se activaron son leves, y no inclinan el mensaje hacia el engaño. El lenguaje directo y coherente que los rodea pesa más, así que el veredicto se queda del lado sincero. Una o dos señales no son un veredicto — son una señal. No la ignoras, pero tampoco construyes un caso sobre ella. La notas, la dejas, y mantienes los ojos abiertos.",
    deceitful: "Cuando los alineas, se ve un patrón — y no es al azar. Estas señales inclinan en la misma dirección, y juntas sugieren que el mensaje está haciendo más que simplemente comunicar. No puedes tomarlos uno a uno y explicarlos cada uno; tienes que mirar el cuadro entero y preguntarte si todos apuntarían en la misma dirección por casualidad. Así no funcionan los patrones. Es algo que conviene leer con los ojos abiertos y los pies en la tierra.",
  },
};

const CLOSING = {
  en: {
    truthful: "And here's the part worth holding onto: what someone else's words show you is about them, not about you. You can read it clearly and still let it be light.",
    deceitful: "And here's the part that matters most: whatever that message is doing, it says something about the person who wrote it — not about you, and not about your worth. You don't earn honesty by making yourself smaller. You just keep being you, and you let their words be theirs to carry.",
  },
  it: {
    truthful: "E questa è la parte da tenere: ciò che le parole di qualcun altro ti mostrano riguarda loro, non te. Puoi leggerle con chiarezza e comunque lasciarle andare leggere.",
    deceitful: "E questa è la parte più importante: qualunque cosa stia facendo quel messaggio, dice qualcosa di chi lo ha scritto — non di te, e non del tuo valore. Non ti guadagni l'onestà rimpicciolendoti. Continua a essere te, e lascia che le loro parole restino a loro da portare.",
  },
  es: {
    truthful: "Y esta es la parte que vale la pena retener: lo que te muestran las palabras de otra persona es sobre ellos, no sobre ti. Puedes leerlo claro y aún así dejarlo ser ligero.",
    deceitful: "Y esta es la parte que más importa: sea lo que sea que haga ese mensaje, dice algo de quien lo escribió — no de ti, y no de tu valor. No te ganas la honestidad haciéndote más pequeño. Solo sigue siendo tú, y deja que sus palabras sean de ellos para cargar.",
  },
};

const BODY_FALLBACK = {
  en: {
    emotionalManipulation: "This marker points to wording that manages how you feel rather than states what happened.",
    defensiveness: "This marker points to language that deflects before there's anything to defend against.",
    overAssertion: "This marker points to sincerity being over-asserted.",
    aggression: "This marker points to a hostile or aggressive tone.",
    inconsistency: "This marker points to the message contradicting itself.",
    overExplanation: "This marker points to more explanation than the moment calls for.",
    concealment: "This marker points to something changed after you had seen it, kept quiet, and then left standing.",
    favorsLedger: "This marker points to past favors being raised to answer the question in front of you.",
    blameReversal: "This marker points to your question being handed back to you as an accusation.",
    dismissiveGaslighting: "This marker points to wording that dismisses or invalidates your read of things.",
    covertManipulation: "This marker points to guilt admitted without a named act, your feelings written for you, or a farewell that keeps a hook.",
  },
  it: {
    emotionalManipulation: "Questo indicatore segnala una formulazione che orienta come ti senti invece di dire cosa è successo.",
    defensiveness: "Questo indicatore segnala un linguaggio che devia prima che ci sia qualcosa da cui difendersi.",
    overAssertion: "Questo indicatore segnala una sincerità ostentata.",
    aggression: "Questo indicatore segnala un tono ostile o aggressivo.",
    inconsistency: "Questo indicatore segnala un messaggio che si contraddice.",
    overExplanation: "Questo indicatore segnala più spiegazioni di quante il momento ne richieda.",
    concealment: "Questo indicatore segnala qualcosa che è cambiato dopo che lo avevi visto, taciuto e poi lasciato com'era.",
    favorsLedger: "Questo indicatore segnala favori passati tirati in mezzo per rispondere alla domanda che hai davanti.",
    blameReversal: "Questo indicatore segnala la tua domanda restituita come un'accusa.",
    dismissiveGaslighting: "Questo indicatore segnala una formulazione che sminuisce o svaluta la tua lettura delle cose.",
    covertManipulation: "Questo indicatore segnala una colpa ammessa senza un fatto nominato, i tuoi sentimenti scritti al posto tuo, o un addio che tiene un gancio.",
  },
  es: {
    emotionalManipulation: "Este indicador apunta a una formulación que maneja cómo te sientes en lugar de declarar lo que pasó.",
    defensiveness: "Este indicador apunta a un lenguaje que se desvía antes de que haya algo de lo que defenderse.",
    overAssertion: "Este indicador apunta a una sinceridad demasiado reivindicada.",
    aggression: "Este indicador apunta a un tono hostil o agresivo.",
    inconsistency: "Este indicador apunta al mensaje contradiciéndose a sí mismo.",
    overExplanation: "Este indicador apunta a más explicación de la que el momento requiere.",
    concealment: "Este indicador apunta a algo cambiado después de que lo viste, callado y luego dejado así.",
    favorsLedger: "Este indicador apunta a favores pasados puestos sobre la mesa para responder la pregunta que tienes delante.",
    blameReversal: "Este indicador apunta a tu pregunta devuelta como una acusación.",
    dismissiveGaslighting: "Este indicador apunta a una formulación que minimiza o invalida tu lectura de las cosas.",
    covertManipulation: "Este indicador apunta a una culpa admitida sin un hecho nombrado, tus sentimientos escritos por ti, o una despedida que deja un gancho.",
  },
};

export function composeWhyVerdict({ text, parameters, deceitScore, truthScore, lang }) {
  const l = lang;
  // The same bands the score panel prints: truthful up to 42% deceit, so the
  // explanation can never call a message truthful while the verdict above it
  // reads "Likely Deceitful".
  const leaningTruthful = getVerdict(deceitScore, truthScore, l).truthful;
  const source = typeof text === "string" && text ? indexOriginal(text) : null;

  const triggered = (parameters || []).filter((p) => p && p.triggered);
  if (triggered.length === 0) {
    return {
      explanation: l === "it"
        ? "Questo testo si legge come probabilmente sincero. Nessuno degli indicatori linguistici o comportamentali di inganno è stato attivato, quindi non ci sono prove di evasività, manipolazione o incoerenza nel linguaggio. C'è un detto che calza: a volte un messaggio è solo un messaggio. Ciò che c'è qui è diretto, e merita di essere preso per quello che dice."
        : l === "es"
          ? "Este texto se lee como probablemente sincero. Ninguno de los indicadores lingüísticos o conductuales de engaño fue activado, por lo que no hay evidencia de evasividad, manipulación o incoherencia en el lenguaje. Hay un dicho que encaja: a veces un mensaje es solo un mensaje. Lo que hay aquí es directo, y merece tomarse por lo que dice."
          : "This text reads as likely truthful. None of the proven linguistic or behavioral deception indicators were triggered, so there's no evidence of evasiveness, manipulation, or inconsistency in the wording. There's a saying that fits here: sometimes a message is just a message. What's here is direct, and it deserves to be taken for what it says.",
      keyReasons: l === "it"
        ? ["Nessun indicatore di inganno attivato", "Il linguaggio è diretto e coerente"]
        : l === "es"
          ? ["Ningún indicador de engaño activado", "El lenguaje es directo y coherente"]
          : ["No deception indicators triggered", "Language is direct and consistent"],
    };
  }

  const opening = OPENINGS[l][leaningTruthful ? "truthful" : "deceitful"];
  const connectors = CONNECTORS[l];

  const themeGroups = topThemes(triggered.map((m) => m.number));
  const themeParagraphs = [];
  // The same wording often fires more than one marker ("not exactly" is both a
  // narrative edit and a minimisation). Quoting it twice reads as a glitch, so
  // each wording is quoted once in the whole reading.
  const usedQuotes = new Set();
  let themeIdx = 0;
  for (const group of themeGroups) {
    const deep = SIGNALS_DEEP[l][group.key];
    if (!deep) continue;
    const quotes = [];
    for (const m of triggered) {
      if (themeOf(m.number) !== group.key) continue;
      for (const raw of extractQuotes(m.detail || "")) {
        const q = restoreQuote(source, raw);
        const key = fold(q);
        if (usedQuotes.has(key)) continue;
        usedQuotes.add(key);
        quotes.push(q);
      }
    }
    const conn = connectors[themeIdx % connectors.length];
    if (quotes.length > 0) {
      // A full stop, not a dash: the explanation is its own sentence and opens
      // with a capital in every language.
      themeParagraphs.push(`${conn}${joinQuotes(quotes, l)}. ${deep}`);
    } else {
      // A connector leads into quoted words, not into a sentence that opens
      // with its own capital ("C'è anche questo indicatore segnala…").
      themeParagraphs.push(`${BODY_FALLBACK[l][group.key]} ${deep}`);
    }
    themeIdx++;
  }

  const unthemed = triggered.filter((m) => !themeOf(m.number));
  for (const m of unthemed) {
    // These details are already complete sentences that quote the message
    // themselves, so re-quoting them produced "pensavo" — Trovato "pensavo".
    const detail = (m.detail || "").replace(/"([^"]+)"/g, (_, q) => `"${restoreQuote(source, q)}"`);
    if (detail) themeParagraphs.push(detail);
  }

  const markerText = themeParagraphs.join(" ");
  const overall = OVERALL[l][leaningTruthful ? "truthful" : "deceitful"];
  const closing = CLOSING[l][leaningTruthful ? "truthful" : "deceitful"];

  const explanation = `${opening} ${markerText} ${overall} ${closing}`;

  const keyReasons = [];
  // Every triggered marker is considered, not just the first few: the ones
  // whose detail quotes the message often sit further down the list, and
  // stopping early left the reasons empty on messages that triggered later
  // markers (an Italian reader pasting an English message, for one).
  for (const m of triggered) {
    if (keyReasons.length >= 3) break;
    const quotes = extractQuotes(m.detail || "").map((q) => restoreQuote(source, q));
    if (quotes.length === 0) continue;
    const quoteStr = joinQuotes(quotes, l);
    const themeKey = themeOf(m.number);
    const why = themeKey ? REASON_WHY[l][themeKey] : null;
    if (!why) continue;
    keyReasons.push(`${quoteStr} — ${why}`);
  }

  return { explanation, keyReasons };
}