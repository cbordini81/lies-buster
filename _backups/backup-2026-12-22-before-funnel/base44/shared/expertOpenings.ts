import type { Lang } from './deceptionThemes.ts';

// The opening line of the expert opinion, chosen by the deceit score.
//
// Written here, not by the model: the opinion used to start with the same
// "pulling up a chair" line whatever the reading was, because the opening was
// left to the model. Each band now has its own opening — the voice stays the
// same warm, unhurried Texas friend, but what he says first changes with the
// weight of the reading, from easy company to standing right beside you.
//
// The function picks the band, fills in the two names, writes the opening above
// the model's text, and tells the model not to greet or restate it.
//
// Boundaries: anything between two bands falls in the higher one (8.5% opens
// with the 9–18% line), and anything above 90% keeps the last opening.
// {name} is the member who received the message; {writer} is the name typed in
// "who wrote this", or "the writer" / "chi ha scritto" / "quien escribió" when
// that field was left blank.

type Band = { upTo: number; en: string; it: string; es: string };

const BANDS: Band[] = [
  {
    upTo: 8,
    en: `Well now, {name}, this one's easy company. Sun's up, road's clear, radio's playing something you don't have to think about, and {writer} mostly says what they mean — so what follows is a couple of small things worth a second look, not a case you have to go build against anybody. Easy does it.`,
    it: `Allora {name}, questa è compagnia facile. Sole alto, strada libera, radio che suona qualcosa che non devi nemmeno ascoltare, e {writer} dice più o meno quello che pensa — quindi quello che segue sono un paio di cosine da guardare due volte, non un caso da montare contro nessuno. Piano piano.`,
    es: `Bueno, {name}, esta es compañía fácil. Sol arriba, carretera despejada, la radio con algo que ni tienes que escuchar, y {writer} dice más o menos lo que piensa — así que lo que sigue son un par de cositas para mirar dos veces, no un caso que haya que armar contra nadie. Sin prisa.`,
  },
  {
    upTo: 18,
    en: `There's a little weather in what {writer} sent you, {name} — the ordinary kind, the kind you drive through without lifting your foot off the gas. A few words leaning away from the sentence instead of into it. Nothing loud. Nothing that'd stop you in the street. You'd only catch it on the second read, and that's exactly why we're reading it twice.`,
    it: `C'è un po' di tempo torbido in quello che ti ha mandato {writer}, {name} — il tipo normale, quello che attraversi senza togliere il piede dall'acceleratore. Qualche parola che si piega fuori dalla frase invece di entrarci dentro. Niente di rumoroso. Niente che ti fermerebbe per strada. Te ne accorgi solo alla seconda lettura, ed è esattamente per questo che la stiamo leggendo due volte.`,
    es: `Hay un poco de mal tiempo en lo que te mandó {writer}, {name} — del normal, ese que cruzas sin levantar el pie del acelerador. Unas palabras que se inclinan fuera de la frase en vez de meterse dentro. Nada ruidoso. Nada que te pararía en la calle. Solo lo notas a la segunda lectura, y por eso mismo lo estamos leyendo dos veces.`,
  },
  {
    upTo: 29,
    en: `Now, {name}, a few threads in this message don't pull tight, and the honest thing is to name them one at a time instead of braiding them into some story that was never there. No drama in that. Just the small words {writer} chose, held up to the light — the way you'd check a knot before you trust it with weight.`,
    it: `Ora, {name}, qualche filo in questo messaggio non tiene bene il nodo, e la cosa onesta è nominarli uno alla volta invece di intrecciarli in una storia che non c'era. Nessun dramma. Solo le piccole parole che {writer} ha scelto, tenute contro luce — come controlli un nodo prima di affidargli del peso.`,
    es: `Ahora, {name}, unos hilos en este mensaje no aprietan bien el nudo, y lo honesto es nombrarlos uno por uno en vez de trenzarlos en una historia que nunca existió. Sin drama. Solo las palabras pequeñas que eligió {writer}, puestas a la luz — como revisas un nudo antes de confiarle peso.`,
  },
  {
    upTo: 35,
    en: `This one from {writer} sits right on the edge, {name}, where the wording quits just carrying the facts and starts doing a job of its own. Not a verdict. A place to stand, boots planted, hat pushed back, and look closely — with the exact phrases held up in front of you.`,
    it: `Questo di {writer} sta proprio sul bordo, {name}, dove la parola smette di portare i fatti e comincia a fare un mestiere suo. Non è un verdetto. È un posto dove stare, stivali piantati, cappello all'indietro, e guardare da vicino — con le frasi esatte tenute davanti a te.`,
    es: `Este de {writer} está justo en el borde, {name}, donde la palabra deja de cargar los hechos y empieza a hacer un trabajo propio. No es un veredicto. Es un lugar donde pararse, botas firmes, sombrero para atrás, y mirar de cerca — con las frases exactas delante de ti.`,
  },
  {
    upTo: 50,
    en: `Halfway up the scale, {name}, is where a message stops just talking and starts steering, and {writer} has a hand on the wheel here. Not yanking it. Resting on it. That's worth saying plainly, no heat in it — so let's walk the page together, phrase by phrase, and see where it turns.`,
    it: `A metà scala, {name}, un messaggio smette di parlare e comincia a sterzare, e qui {writer} ha una mano sul volante. Non lo strappa. Lo appoggia. Vale la pena dirlo chiaro, senza scaldarsi — quindi camminiamo la pagina insieme, frase per frase, e vediamo dove gira.`,
    es: `A mitad de la escala, {name}, un mensaje deja de hablar y empieza a conducir, y aquí {writer} tiene una mano en el volante. No lo arranca. Lo apoya. Vale decirlo claro, sin calentar nada — así que caminemos la página juntos, frase por frase, y veamos dónde gira.`,
  },
  {
    upTo: 65,
    en: `Pull up a chair, {name}. Kick your boots off, this one takes its time. {writer} works harder than most to keep something just out of reach — like a man answering a question he decided a long while back not to answer, and hoping you won't notice he never did. We'll go slow, and I'll point at the exact words as they come.`,
    it: `Tirati su una sedia, {name}. Togliti gli stivali, questo si prende il suo tempo. {writer} si dà più da fare della maggior parte per tenere qualcosa appena fuori portata — come un uomo che risponde a una domanda che ha deciso tempo fa di non rispondere, sperando che tu non noti che non l'ha mai fatto. Andiamo piano, e ti indico le parole esatte man mano che arrivano.`,
    es: `Saca una silla, {name}. Quítate las botas, este se toma su tiempo. {writer} se esfuerza más que la mayoría en dejar algo justo fuera de alcance — como un hombre que contesta una pregunta que decidió hace tiempo no contestar, con la esperanza de que no notes que nunca lo hizo. Vamos despacio, y te voy señalando las palabras exactas según llegan.`,
  },
  {
    upTo: 72,
    en: `First thing you notice in what {writer} sent, {name}, is the effort. Words doing work a plain answer never needs to do — the way a fella over-explains a road he swears he's never driven, naming every turn he didn't take. That effort shows on the page, plain as a billboard, and it's what we're going to read.`,
    it: `La prima cosa che noti in quello che {writer} ha mandato, {name}, è lo sforzo. Parole che fanno un lavoro che una risposta semplice non ha mai bisogno di fare — come uno che spiega troppo una strada che giura di non aver mai fatto, elencando ogni curva che non ha preso. Lo sforzo si vede sulla pagina, chiaro come un cartellone, ed è quello che andiamo a leggere.`,
    es: `Lo primero que notas en lo que mandó {writer}, {name}, es el esfuerzo. Palabras haciendo un trabajo que una respuesta simple nunca necesita — como el que explica de más un camino que jura que nunca recorrió, nombrando cada curva que no tomó. Ese esfuerzo se ve en la página, claro como una valla, y es lo que vamos a leer.`,
  },
  {
    upTo: 76,
    en: `This is a heavy reading, {name}, and heavy ain't the same as certain. Heavy just means the pattern's thick enough that you shouldn't have to talk yourself out of what you already felt in your gut before you ever opened this app. So let's look at what {writer} is actually doing with those words, one at a time, with the porch light on.`,
    it: `Questa è una lettura pesante, {name}, e pesante non vuol dire certo. Pesante vuol dire solo che lo schema è abbastanza fitto da non doverti convincere che quello che avevi già sentito nello stomaco, prima ancora di aprire l'app, non era niente. Quindi guardiamo cosa fa davvero {writer} con quelle parole, una alla volta, con la luce del portico accesa.`,
    es: `Esta es una lectura pesada, {name}, y pesada no es lo mismo que segura. Pesada solo quiere decir que el patrón es lo bastante espeso como para que no tengas que convencerte de que lo que ya sentiste en el estómago antes de abrir la app no era nada. Así que veamos qué está haciendo {writer} de verdad con esas palabras, una por una, con la luz del porche encendida.`,
  },
  {
    upTo: 81,
    en: `What you felt reading this wasn't nothing, {name}. Don't let anybody — including that voice in your own head — tell you it was. {writer} shaped these words to keep you explaining yourself, and that shape sits right there on the page in plain sight. We'll look at it together. Slow. Steady. Nothing but what's written.`,
    it: `Quello che hai sentito leggendolo non era niente, {name}. Non lasciare che qualcuno — nemmeno la vocina nella tua testa — ti dica che lo era. {writer} ha dato a queste parole una forma che ti tiene lì a giustificarti, e quella forma sta lì sulla pagina, in bella vista. La guardiamo insieme. Piano. Fermo. Solo quello che è scritto.`,
    es: `Lo que sentiste al leerlo no era nada, {name}. No dejes que nadie — ni la vocecita de tu cabeza — te diga que sí lo era. {writer} le dio a estas palabras una forma que te deja explicándote, y esa forma está ahí en la página, a la vista. La miramos juntos. Despacio. Firme. Solo lo que está escrito.`,
  },
  {
    upTo: 84,
    en: `This one from {writer} lands high, {name}, so let me be gentle with you while I say it plain: the language here is built to move the ground under your feet, and you're not imagining that. You're not. We go slow, we go careful, and we only go through what's written down.`,
    it: `Questo di {writer} arriva in alto, {name}, quindi lascia che te lo dica con delicatezza ma chiaro: il linguaggio qui è costruito per muoverti la terra sotto i piedi, e non te lo stai immaginando. Non te lo stai immaginando. Andiamo piano, andiamo attenti, e passiamo solo da quello che è scritto.`,
    es: `Este de {writer} llega alto, {name}, así que déjame decírtelo con cuidado y claro: el lenguaje aquí está hecho para moverte el suelo bajo los pies, y no te lo estás imaginando. No te lo estás imaginando. Vamos despacio, vamos con cuidado, y solo pasamos por lo que está escrito.`,
  },
  {
    upTo: 100,
    en: `This sits at the top of the scale, {name}, and the first thing to hold on to — before any of the rest — is that a score is not a person. It's a pattern, and {writer} is carrying a whole lot of it. Take a breath. We'll go line by line, and I'll be right here with you.`,
    it: `Questo sta in cima alla scala, {name}, e la prima cosa a cui aggrapparti — prima di tutto il resto — è che un punteggio non è una persona. È uno schema, e {writer} ne porta addosso parecchio. Respira. Andiamo riga per riga, e io resto qui con te.`,
    es: `Esto está en lo más alto de la escala, {name}, y lo primero a lo que agarrarte — antes que nada — es que un puntaje no es una persona. Es un patrón, y {writer} lleva bastante encima. Respira. Vamos línea por línea, y yo me quedo aquí contigo.`,
  },
];

// The opening for this reading, with both names already in it.
export function openingFor(score: number, lang: Lang, name: string, writer: string): string {
  const value = Number.isFinite(score) ? score : 0;
  const band = BANDS.find((b) => value <= b.upTo) || BANDS[BANDS.length - 1];
  return band[lang].replace(/\{name\}/g, name).replace(/\{writer\}/g, writer);
}