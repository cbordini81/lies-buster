// The messages behind "See a sample reading".
//
// They live here, on the server, because the sample is read there: the browser
// only says which language it wants and where the rotation stands, and gets back
// one of these messages with its finished reading. Ten per language take turns.
// Each one is written the way a real person writes when something is at stake:
// long enough to have a shape, with the asides and repetitions people actually
// produce, so the reading on screen shows what a real message looks like rather
// than a staged example.
const SAMPLES = {
  en: [
    "I was at home the whole night, I swear to you. Got in around seven, had something to eat, watched a bit of telly and went to bed. Why are you even asking me that? You always do this, every time I go quiet for a minute. I have a kind heart and you know it, I wouldn't do that to you. Nothing happened. If you keep accusing me like this I honestly don't know what to tell you.",
    "Sorry I didn't reply, my phone died. Actually no, I left it in the car and only found it this morning. Anyway I was working the whole day, I barely touched it, you know what that office is like. And it's not like I can answer when I'm sitting in a meeting. You're overreacting again, honestly. I'll call you when things calm down.",
    "Babe, you know you're the only one for me. Come on. I would never, not in a million years. I love you more than anything, you know that better than anyone. I don't know why you'd want to ruin a good night with this. We were fine an hour ago. Let's not do this again, please.",
    "I should have called you yesterday and I didn't, and I'm sorry. I got overwhelmed and I shut down instead of telling you what was going on, which isn't fair on you. Nothing else was happening, I just didn't know how to say it. I'd like to talk tonight if you're willing, and I'll try to be better at this.",
    "Something came up. I'll explain later, I promise. Don't worry about it. It's not a big deal, honestly, and you always make things bigger than they are. Trust me, I'll tell you everything when I see you.",
    "You're being paranoid again. Honestly, everyone says you're too much, and I'm starting to see it. I'm the one who's always there for you and this is what I get for it. I can't believe you'd think that of me, after everything I've done.",
    "I was with Mark. Well, not exactly with Mark, he was there but we weren't really together. We just ran into each other, that's all. Nothing was planned. Why do you need every detail anyway? This is what I mean, I can't say anything without it turning into an interrogation.",
    "The money? I told you about that. I paid the rent. No wait, I paid part of it, the rest I'll sort out next week. It's handled, stop stressing about it. I always handle it. And I swear on my mother's life I have never lied to you about money, not once. Anyway, why are you checking up on me again? After everything I do for this house, this is what I come home to.",
    "I need space. Not from you, from everything. It's not about us, it's me. But also, stop texting me like this. Forget it. Never mind. I'll talk to you when I'm ready.",
    "I lied about being at my sister's. I was at the doctor and I didn't want to worry you before I knew anything, so I said the first thing that came into my head. I know that was wrong and I should have told you. I'm telling you now because you deserve the truth, even when it isn't flattering.",
  ],
  it: [
    "Ero a casa tutta la notte, te lo giuro. Sono rientrato verso le sette, ho mangiato qualcosa, ho guardato un po' la televisione e sono andato a letto. Perché me lo chiedi? Lo fai sempre, ogni volta che sto zitto due minuti. Ho un cuore buono e lo sai, non ti farei mai una cosa del genere. Non è successo niente. Se continui ad accusarmi non so davvero cosa dirti.",
    "Scusa se non ho risposto, il telefono era scarico. Cioè, l'avevo lasciato in macchina e l'ho trovato solo stamattina. Comunque ho lavorato tutto il giorno, l'ho quasi mai toccato, sai com'è in ufficio. E non è che posso rispondere mentre sono in riunione. Stai esagerando di nuovo, davvero. Ti chiamo quando si calma un po' tutto.",
    "Amore, lo sai che per me ci sei solo tu. Dai. Non lo farei mai, nemmeno per scherzo. Ti amo più di ogni cosa, lo sai meglio di chiunque. Non capisco perché vuoi rovinare una bella serata con questa storia. Un'ora fa andava tutto bene. Non ricominciamo, ti prego.",
    "Ieri avrei dovuto chiamarti e non l'ho fatto, e mi dispiace. Ero sopraffatto e mi sono chiuso invece di dirti cosa stava succedendo, e non è giusto nei tuoi confronti. Non c'era nient'altro, solo che non sapevo come dirlo. Se vuoi, stasera ne parliamo, e cercherò di fare meglio.",
    "È saltato fuori qualcosa. Te lo spiego dopo, te lo prometto. Non preoccuparti. Non è niente di importante, davvero, e tu fai sempre tutto più grande di com'è. Fidati di me, quando ci vediamo ti racconto tutto.",
    "Stai di nuovo diventando paranoico. Sinceramente, tutti dicono che sei troppo, e comincio a capirli. Io ci sono sempre per te e questo è quello che ricevo. Non posso credere che tu pensi una cosa del genere di me, dopo tutto quello che ho fatto.",
    "Ero con Marco. Cioè, non proprio con Marco, lui c'era ma non eravamo insieme. Ci siamo solo incontrati, tutto qui. Niente di programmato. E poi perché ti serve ogni dettaglio? È quello che dico, non posso dire niente senza che diventi un interrogatorio.",
    "I soldi? Te l'ho detto. Ho pagato l'affitto. No, aspetta, ne ho pagato una parte, il resto lo sistemo la settimana prossima. È tutto sotto controllo, smettila di agitarti. Lo sistemo sempre. E ti giuro su mia madre che non ti ho mai mentito sui soldi, mai. Comunque, perché mi controlli di nuovo? Dopo tutto quello che faccio per questa casa, questo è quello che mi ritrovo.",
    "Ho bisogno di spazio. Non da te, da tutto. Non riguarda noi, riguarda me. Ma anche, smettila di scrivermi così. Lascia stare. Non importa. Ti scrivo quando sono pronto.",
    "Ti ho mentito su mia sorella. Ero dal medico e non volevo preoccuparti prima di sapere qualcosa, così ho detto la prima cosa che mi è venuta. So che era sbagliato e avrei dovuto dirtelo. Te lo dico ora perché meriti la verità, anche quando non è bella.",
  ],
  es: [
    "Estaba en casa toda la noche, te lo juro. Llegué sobre las siete, cené algo, vi un poco la tele y me fui a la cama. ¿Por qué me preguntas eso? Siempre haces lo mismo, cada vez que me quedo callado dos minutos. Tengo un corazón bueno y lo sabes, no te haría algo así. No pasó nada. Si sigues acusándome no sé qué decirte.",
    "Perdona que no contestara, se me murió el móvil. Bueno, lo dejé en el coche y lo encontré esta mañana. En fin, estuve trabajando todo el día, casi no lo toqué, ya sabes cómo es la oficina. Y tampoco puedo responder cuando estoy en una reunión. Otra vez estás exagerando, de verdad. Te llamo cuando se calme todo.",
    "Cariño, sabes que para mí solo estás tú. Venga. Nunca haría eso, ni por asomo. Te quiero más que a nada, lo sabes mejor que nadie. No sé por qué quieres arruinar una buena noche con esto. Hace una hora todo iba bien. No empecemos otra vez, por favor.",
    "Ayer debí llamarte y no lo hice, y lo siento. Me sentí desbordado y me cerré en lugar de contarte lo que pasaba, y eso no es justo para ti. No había nada más, solo que no sabía cómo decirlo. Si quieres, esta noche hablamos, y voy a intentar hacerlo mejor.",
    "Surgió algo. Te lo explico luego, te lo prometo. No te preocupes. No es nada importante, de verdad, y tú siempre haces las cosas más grandes de lo que son. Confía en mí, cuando nos veamos te cuento todo.",
    "Otra vez estás paranoico. Sinceramente, todos dicen que eres demasiado, y empiezo a darles la razón. Yo siempre estoy ahí para ti y esto es lo que recibo. No puedo creer que pienses eso de mí, después de todo lo que he hecho.",
    "Estaba con Marcos. Bueno, no exactamente con Marcos, él estaba allí pero no estábamos juntos. Solo nos encontramos, nada más. Nada planeado. ¿Y por qué necesitas cada detalle? Es lo que digo, no puedo decir nada sin que se convierta en un interrogatorio.",
    "¿El dinero? Te lo dije. Pagué el alquiler. No, espera, pagué una parte, el resto lo arreglo la semana que viene. Está todo controlado, deja de agobiarte. Siempre lo arreglo. Y te juro por mi madre que nunca te he mentido con el dinero, nunca. En fin, ¿por qué me vuelves a controlar? Después de todo lo que hago por esta casa, esto es lo que me encuentro.",
    "Necesito espacio. No de ti, de todo. No va por nosotros, va por mí. Pero también, deja de escribirme así. Déjalo. Da igual. Te escribo cuando esté listo.",
    "Te mentí con lo de mi hermana. Estaba en el médico y no quería preocuparte antes de saber nada, así que dije lo primero que se me ocurrió. Sé que estuvo mal y que debí decírtelo. Te lo digo ahora porque mereces la verdad, aunque no sea bonita.",
  ],
};

// How many messages a language has, so the browser knows when the rotation
// comes back round to the start.
export function sampleCount(lang) {
  return (SAMPLES[lang] || SAMPLES.en).length;
}

// The message at a given place in the rotation. The place is asked for by the
// browser: a count kept inside the server was lost every time a fresh instance
// answered the tap, which is why the same first message kept coming back.
export function sampleAt(lang, index) {
  const list = SAMPLES[lang] || SAMPLES.en;
  const asked = Number(index);
  const place = Number.isFinite(asked) ? Math.trunc(asked) : 0;
  return list[((place % list.length) + list.length) % list.length];
}