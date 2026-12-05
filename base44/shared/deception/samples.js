// The messages behind "See a sample reading".
//
// They live here, on the server, because the sample is read there: the browser
// only says which language it wants and where the rotation stands, and gets back
// one of these messages with its finished reading. Ten per language take turns.
const SAMPLES = {
  en: [
    "I was at home the whole night, I swear. Why are you even asking me that? You always do this. I have a kind heart and you know it. Nothing happened. If you keep accusing me I don't know what to tell you.",
    "Sorry I didn't reply, my phone died. Actually I left it in the car. Anyway I was working the whole day, I barely touched it. You're overreacting again.",
    "Babe, you know you're the only one for me. Come on. I would never. I love you more than anything, you know that. Why would you ruin a good night with this?",
    "I should have called you yesterday and I didn't, and I'm sorry. I was overwhelmed and I shut down instead of telling you. Nothing else was going on. I'd like to talk tonight if you're willing.",
    "Something came up. I'll explain later. Don't worry about it. It's not a big deal. Trust me.",
    "You're being paranoid again. Honestly, everyone says you're too much. I'm the one who's always there for you and this is what I get. I can't believe you'd think that of me.",
    "I was with Mark. Well, not exactly with Mark, he was there but we weren't really together. We just ran into each other. Nothing planned. Why do you need every detail?",
    "The money? I told you about that. I paid the rent. No wait, I paid part of it, the rest I'll sort out. It's handled, stop stressing. I always handle it.",
    "I need space. Not from you, from everything. It's not about us, it's me. But also, stop texting me like this. Forget it. Never mind.",
    "I lied about being at my sister's. I was at the doctor and I didn't want to worry you before I knew anything. I know that was wrong and I should have told you. I'm telling you now because you deserve the truth.",
  ],
  it: [
    "Ero a casa tutta la notte, lo giuro. Perché me lo chiedi? Lo fai sempre. Ho un cuore buono e lo sai. Non è successo niente. Se continui ad accusarmi non so cosa dirti.",
    "Scusa se non ho risposto, il telefono era scarico. Cioè, l'avevo lasciato in macchina. Comunque ho lavorato tutto il giorno, l'ho quasi mai toccato. Stai esagerando di nuovo.",
    "Amore, lo sai che per me ci sei solo tu. Dai. Non lo farei mai. Ti amo più di ogni cosa, lo sai. Perché vuoi rovinare una bella serata con questa storia?",
    "Ieri avrei dovuto chiamarti e non l'ho fatto, e mi dispiace. Ero sopraffatto e mi sono chiuso invece di dirtelo. Non c'era nient'altro. Se vuoi, stasera ne parliamo.",
    "È saltato fuori qualcosa. Te lo spiego dopo. Non preoccuparti. Non è niente di importante. Fidati di me.",
    "Stai di nuovo diventando paranoico. Sinceramente, tutti dicono che sei troppo. Io ci sono sempre per te e questo è quello che ricevo. Non posso credere che tu pensi una cosa del genere di me.",
    "Ero con Marco. Cioè, non proprio con Marco, lui c'era ma non eravamo insieme. Ci siamo solo incontrati. Niente di programmato. Perché ti serve ogni dettaglio?",
    "I soldi? Te l'ho detto. Ho pagato l'affitto. No, aspetta, ne ho pagato una parte, il resto lo sistemo. È tutto sotto controllo, smettila di agitarti. Lo sistemo sempre.",
    "Ho bisogno di spazio. Non da te, da tutto. Non riguarda noi, riguarda me. Ma anche, smettila di scrivermi così. Lascia stare. Non importa.",
    "Ti ho mentito su mia sorella. Ero dal medico e non volevo preoccuparti prima di sapere qualcosa. So che era sbagliato e avrei dovuto dirtelo. Te lo dico ora perché meriti la verità.",
  ],
  es: [
    "Estaba en casa toda la noche, lo juro. ¿Por qué me preguntas eso? Siempre haces lo mismo. Tengo un corazón bueno y lo sabes. No pasó nada. Si sigues acusándome no sé qué decirte.",
    "Perdona que no contestara, se me murió el móvil. Bueno, lo dejé en el coche. En fin, estuve trabajando todo el día, casi no lo toqué. Otra vez estás exagerando.",
    "Cariño, sabes que para mí solo estás tú. Venga. Nunca haría eso. Te quiero más que a nada, lo sabes. ¿Por qué quieres arruinar una buena noche con esto?",
    "Ayer debí llamarte y no lo hice, y lo siento. Estaba desbordado y me cerré en lugar de decírtelo. No había nada más. Si quieres, esta noche hablamos.",
    "Surgió algo. Te lo explico luego. No te preocupes. No es nada importante. Confía en mí.",
    "Otra vez estás paranoico. Sinceramente, todos dicen que eres demasiado. Yo siempre estoy ahí para ti y esto es lo que recibo. No puedo creer que pienses eso de mí.",
    "Estaba con Marcos. Bueno, no exactamente con Marcos, él estaba allí pero no estábamos juntos. Solo nos encontramos. Nada planeado. ¿Por qué necesitas cada detalle?",
    "¿El dinero? Te lo dije. Pagué el alquiler. No, espera, pagué una parte, el resto lo arreglo. Está todo controlado, deja de agobiarte. Siempre lo arreglo.",
    "Necesito espacio. No de ti, de todo. No va por nosotros, va por mí. Pero también, deja de escribirme así. Déjalo. Da igual.",
    "Te mentí con lo de mi hermana. Estaba en el médico y no quería preocuparte antes de saber nada. Sé que estuvo mal y que debí decírtelo. Te lo digo ahora porque mereces la verdad.",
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