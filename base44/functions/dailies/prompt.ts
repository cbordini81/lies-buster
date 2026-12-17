// prompt.ts — the daily guidance prompt.
//
// The member asked for one thing above all: the reading must NOT name a planet,
// a sign, an aspect, a house or a retrograde. They want real life on the page —
// "don't leave the stove on", "careful when you drive", "avoid the fight",
// "good day to start something new and take a chance" — and nothing that sounds
// like astrology.
//
// So the prompt carries the transit work privately, as behavioural notes, and
// spends its weight forbidding the vocabulary and demanding the concrete.
//
// The tone carries as much weight as the rules: the brief exists to steady a
// person at the start of their day, so it must also hold something to look
// forward to — a real opening the day makes easier — without ever promising an
// outcome.

type Lang = 'en' | 'it' | 'es';

const LANGUAGE_NAME: Record<Lang, string> = { en: 'English', it: 'Italian', es: 'Spanish' };
const LANGUAGE_LABEL: Record<Lang, string> = { en: 'ENGLISH', it: 'ITALIAN', es: 'SPANISH' };

// The brief has to arrive in the member's own language, and the rules below are
// long and English, which can pull a model back into English however plainly it
// is told not to. So the language is stated first, in its own words, and again
// at the end — and the function checks the result and asks again if it slipped.
const LANGUAGE_DIRECTIVE: Record<Lang, string> = {
  en: 'WRITE THE WHOLE BRIEF IN ENGLISH.',
  it: `SCRIVI TUTTO IL BRIEF IN ITALIANO. Ogni parola, dalla prima all'ultima, deve essere italiana: il brief deve leggersi come scritto da una persona italiana, non tradotto.`,
  es: `ESCRIBE TODO EL INFORME EN ESPAÑOL. Cada palabra, de la primera a la última, debe estar en español: el informe debe leerse como escrito por una persona española, no traducido.`,
};

// The register, in the member's own language. The rules below are English and the
// brief is Italian or Spanish, which is how a brief comes to sound stiff, formal
// or translated — the register of a written report rather than of a person
// talking. So the register is handed over in the language itself, in the words a
// person would actually use, alongside the rule that asks for it.
const REGISTER_DIRECTIVE: Record<Lang, string> = {
  en: '',
  it: `REGISTRO: scrivi come parlerebbe un amico schietto che ha vissuto la stessa giornata — parole di tutti i giorni, frasi brevi, cose e persone concrete, una idea per frase. Niente linguaggio aziendale, niente parole da coaching o da psicologia, niente parole altisonanti, niente punti esclamativi e niente domande retoriche. Caldo e con i piedi per terra, deciso e semplice: professionale vuol dire chiaro e credibile, non formale.`,
  es: `REGISTRO: escribe como hablaría un amigo franco que ha vivido el mismo día — palabras de todos los días, frases cortas, cosas y personas concretas, una idea por frase. Nada de lenguaje corporativo, nada de palabras de coaching ni de psicología, nada grandilocuente, sin signos de exclamación y sin preguntas retóricas. Cálido y con los pies en la tierra, firme y sencillo: profesional quiere decir claro y creíble, no formal.`,
};

// The money rule is written in English and asks for the paid thing to be named —
// and "the invoice" came back as "una pratica burocratica": paperwork, with no
// money in it anywhere. So the words that make the sentence recognisable are
// handed over in the language the brief is actually written in.
const MONEY_WORDS: Record<Lang, string> = {
  en: 'the invoice, the quote, the rate, the hourly rate, the fee, the extra hours, the follow-up, the client, the piece of work somebody is paying for',
  it: 'la fattura, il preventivo, la tariffa, la tariffa oraria, la parcella, le ore in più, il sollecito di pagamento, il cliente, il lavoro che qualcuno ti paga',
  es: 'la factura, el presupuesto, la tarifa, la tarifa por hora, los honorarios, las horas extra, el recordatorio de pago, el cliente, el trabajo que alguien te paga',
};

// What the money note looks like when it is actually on the page: a paid thing, in
// the member's own words. A bill they OWE is deliberately absent — the note is about
// what they are paid, not what they pay out, and a brief whose only money was "settle
// the bill in your inbox" said nothing about their earning, which is exactly the line
// one member was sent. So are the words that only gesture at work: a task, a project,
// an errand, a piece of paperwork, a request left half-finished.
//
// Every paid thing the rule below hands the writer is in these lists, so a sentence
// written from the rule's own words can never be read back as missing. Two of them
// were not, and both cost a real brief a needless rewrite: "fattura" was never
// matched at all, and "il sollecito di pagamento" — a phrase the Italian rule gives
// the writer — was not in the list, so the brief that carried "quel preventivo o
// quel sollecito di pagamento" was read back as carrying no money.
const MONEY_NOUNS: Record<Lang, RegExp> = {
  en: /\b(invoices?|quotes?|estimates?|rates?|fees?|retainers?|clients?|commissions?|timesheets?|follow[- ]?ups?|extra hours|piece of work|billable|hourly|per hour|day rate|paycheck|paid (work|job|piece|hours)|earnings?|income|wages?|salary)\b/i,
  it: /\b(fattur[ae]|preventiv[oi]|tariff[ae]|parcell[ae]|compens[oi]|onorari[oi]|client[ei]|provvigion[ei]|sollecit[oi]|ore fatturabili|ore in pi[ùu]|lavoro pagato|guadagn[oi]|stipendi[oi])\b/i,
  es: /\b(facturas?|presupuestos?|tarifas?|honorarios|clientes?|comisiones?|horas facturables|horas extra|recordatorio de pago|trabajo pagado|ganancias?|sueldos?|ingresos?|n[oó]mina)\b/i,
};

// A paid thing offered as one of two things is not the note either, whichever side of it
// the other thing sits on — "an invoice or a task", "a project or your rate of pay", "la
// fattura o una pratica". The member is left unable to tell what they are being asked to
// do with what they are paid, which is how a brief carrying the word "invoice" still
// carried no money at all. The connective is looked for on both sides of the paid thing,
// and only when no second paid thing sits there: "the invoice you have been meaning to
// send" counts, and so does "la fattura o il preventivo".
const MONEY_HEDGE: Record<Lang, RegExp> = {
  en: /\b(or|nor)\b/i,
  it: /\b(o|oppure|né)\b/i,
  es: /\b(o|u|ni)\b/i,
};

function hedgeAt(window: string, lang: Lang, where: 'start' | 'end'): boolean {
  const word = MONEY_HEDGE[lang].source;
  return where === 'start'
    ? new RegExp(`^[\\s,]*${word}`, 'i').test(window)
    : new RegExp(`${word}[\\s,]*$`, 'i').test(window);
}

// Whether the brief carries the money note at all. Read back from the finished text,
// never assumed from the fact that the note was handed to the writer: the note is
// written from real aspects and the sentence written from it is the thing the member
// actually reads, and the two came apart on the owner's own chart — the aspect was on
// the page as "an invoice or task ... re-confirm the details", with no money in it.
export function moneyNoteMissing(text: string, lang: Lang): boolean {
  const scan = new RegExp(MONEY_NOUNS[lang].source, 'gi');
  const noun = new RegExp(MONEY_NOUNS[lang].source, 'i');
  let m: RegExpExecArray | null;
  while ((m = scan.exec(text))) {
    const before = text.slice(Math.max(0, m.index - 40), m.index);
    const after = text.slice(m.index + m[0].length, m.index + m[0].length + 48);
    const hedged =
      (hedgeAt(after, lang, 'start') && !noun.test(after)) ||
      (hedgeAt(before, lang, 'end') && !noun.test(before));
    if (!hedged) return false;
    if (m.index === scan.lastIndex) scan.lastIndex++;
  }
  return true;
}

// The second closing message — the work and the money ahead, when today's sky
// really opens something there — is read back from the finished brief exactly the
// way the money sentence is. The note is an instruction, the writer can drop it,
// and a message the member was owed and never received is invisible to everyone
// but them. Only the LAST paragraph is read, because that is where the message
// belongs: the practical paragraphs carry the day, the heart closes the reading,
// and this one is the last thing on the page.
const CAREER_WORDS: Record<Lang, RegExp> = {
  en: /\b(work|working|job|career|profession\w*|client\w*|business|trade|rate|quote|enquir\w*|inquir\w*|order\w*|commission\w*|contract\w*|reputation|standing|opportunit\w*|paid|earning\w*|income|raise|promotion|project\w*)\b/i,
  it: /\b(lavor\w*|carrier\w*|profession\w*|client\w*|ufficio|aziend\w*|tariff\w*|preventiv\w*|fattur\w*|richiest\w*|ordin\w*|commess\w*|contratt\w*|reputazion\w*|guadagn\w*|stipendi\w*|incass\w*|occasion\w*|progett\w*)\b/i,
  es: /\b(trabaj\w*|carrera|profesi\w*|client\w*|oficina|empres\w*|tarif\w*|presupuest\w*|factur\w*|solicitud\w*|pedido\w*|encarg\w*|contrat\w*|reputaci\w*|gananci\w*|sueld\w*|ingres\w*|oportunidad\w*|proyect\w*)\b/i,
};

export function careerCloseMissing(text: string, lang: Lang): boolean {
  const blocks = String(text || '').trim().split(/\n\s*\n/).filter(Boolean);
  const last = blocks[blocks.length - 1] || String(text || '');
  // The message is its own short paragraph at the end of the brief: two sentences
  // about the work and the money ahead. A last paragraph running as long as the
  // paragraphs of the day is not that — the message has been fused into the closing
  // on the heart instead of set apart after it, which is where the member is owed
  // it.
  if (countWords(last) > 70) return true;
  return !(MONEY_NOUNS[lang].test(last) || CAREER_WORDS[lang].test(last));
}

// Sent when the finished brief did not carry the note, or carried a paid thing hedged
// away into something else. The brief is written again from the start with every other
// note and rule kept, so the money sentence arrives inside a brief rather than bolted
// onto the end of one.
// The one morning a month the Moon is back on the exact degree it held at the
// member's birth. The brief is told to name the hour it turns, because that hour is
// the whole of what makes this morning different from the one before it. Read back
// from the page rather than taken on trust: the hour is digits, so this is the one
// part of the reading that can be checked in the member's own language, and a brief
// that says "a cycle is turning" without ever saying when has left the member
// nothing to hold on to.
export function returnHourMissing(text: string, at: string): boolean {
  const stamp = String(at || '').match(/(\d{1,2})[:.](\d{2})/);
  // No readable hour was handed over, so there is nothing to hold the brief to.
  if (!stamp) return false;
  const pattern = new RegExp(`\\b${Number(stamp[1])}\\s*[:.]\\s*${stamp[2]}\\b`);
  return !pattern.test(String(text || ''));
}

// Sent when the return was on the page only as a mood. The brief is written again
// from the start with every other note kept, and the turning is given its own
// paragraph with the hour in it.
export const RETURN_RETRY: Record<Lang, string> = {
  en: `The brief treats today as an ordinary day, and today is not one: this is the one morning a month the member's own cycle comes back to the exact place it started, and the hour it turns belongs on the page. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule above and every note it carried, and give that turning its own paragraph of two or three sentences that opens with it: the month closing, what the last four weeks taught them that is worth keeping, what they would set down before it starts again, and the one thing they want the coming month to hold. Name the hour the note above gives, in the same plain form as every other hour in the brief, inside that paragraph, and call it by its name — the Lunar Return — before saying it plainly as their own month coming back round to where it started. No degree, no orb, no house number.`,
  it: `Il brief tratta oggi come un giorno qualunque, e oggi non lo è: è l'unica mattina al mese in cui il suo ciclo personale torna esattamente dove era cominciato, e l'ora in cui gira deve stare sulla pagina. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole e tutte le note che portava, e dai a quel ritorno un paragrafo suo di due o tre frasi che comincia con esso: il mese che si chiude, ciò che le ultime quattro settimane gli hanno insegnato e vale la pena tenere, ciò che vorrebbe posare prima che ricominci, e la cosa che vuole che il mese che arriva contenga. Nomina l'ora che la nota qui sopra dà, nella stessa forma semplice di ogni altra ora del brief, dentro quel paragrafo, e chiamalo per nome — il Ritorno Lunare — prima di dirlo semplicemente come il suo mese che torna al punto di partenza. Niente gradi, niente orbi, niente numeri di casa.`,
  es: `El informe trata hoy como un día cualquiera, y hoy no lo es: es la única mañana al mes en que su ciclo personal vuelve exactamente a donde empezó, y la hora en que gira debe estar en la página. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas y todas las notas que llevaba, y dale a ese retorno su propio párrafo de dos o tres frases que empiece con él: el mes que se cierra, lo que las últimas cuatro semanas le enseñaron y merece conservarse, lo que querría soltar antes de que empiece otra vez, y lo que quiere que contenga el mes que llega. Nombra la hora que da la nota de arriba, en la misma forma sencilla que cualquier otra hora del informe, dentro de ese párrafo, y llámalo por su nombre — el Retorno Lunar — antes de decirlo llanamente como su mes que vuelve a donde empezó. Sin grados, sin orbes, sin números de casa.`,
};

export const MONEY_RETRY: Record<Lang, string> = {
  en: `The brief did not carry the day's work-and-income note. Today something real is standing on what they earn, and one sentence of the brief has to say it: inside the practical paragraph, naming the paid thing itself — ${MONEY_WORDS.en} — together with the exact move to make about it, in the everyday terms of the moment the note above gives. What is on the page instead is not that sentence: a bill they owe and have to settle, an errand, a piece of paperwork, a task to re-check or a project of theirs, and a paid thing named and then hedged away ("an invoice or a task") leaves them unable to tell what to do with the money. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule above and every other note it carried, and put that one money sentence inside it — ordinary earning only, no prediction and no promise of what will be earned.`,
  it: `Il brief non ha portato la nota del giorno sul lavoro e il guadagno. Oggi qualcosa di reale insiste su ciò che guadagna, e una frase del brief deve dirlo: dentro il paragrafo pratico, nominando la cosa pagata stessa — ${MONEY_WORDS.it} — con la mossa esatta da fare, nei termini quotidiani del momento che la nota qui sopra dà. Quello che c'è sulla pagina non è quella frase: una bolletta da pagare, una commissione, una pratica burocratica, un compito da ricontrollare o un suo progetto; e una cosa pagata nominata e poi annacquata ("una fattura o una pratica") lascia chi legge senza sapere cosa fare con i soldi. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole e tutte le altre note che portava, e mettici dentro quella frase sul guadagno — solo lavoro ordinario, nessuna previsione e nessuna promessa su quanto guadagnerà.`,
  es: `El informe no ha llevado la nota del día sobre el trabajo y lo que gana. Hoy algo real está pesando sobre lo que gana, y una frase del informe tiene que decirlo: dentro del párrafo práctico, nombrando la cosa que le pagan — ${MONEY_WORDS.es} — con la maniobra exacta que hay que hacer, en los términos corrientes del momento que da la nota de arriba. Lo que hay en la página no es esa frase: una factura que debe pagar, un recado, un trámite, una tarea que revisar o un proyecto suyo; y una cosa pagada nombrada y luego diluida ("una factura o un trámite") deja a quien lee sin saber qué hacer con el dinero. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas y las demás notas que llevaba, e incluye dentro esa frase sobre lo que gana — solo trabajo corriente, ninguna predicción y ninguna promesa de cuánto ganará.`,
};

// Sent when the brief's last paragraph carries no message about the work and the
// money ahead, though today's sky really does open something there. Written again
// from the start, with the closing on the heart kept as it is, so the second
// message arrives as its own short paragraph at the end of a whole brief.
export const CAREER_CLOSE_RETRY: Record<Lang, string> = {
  en: `The brief closes without the second message it was asked for. Today's sky genuinely opens something in their work and in what they earn, and the reading owes them that good news at its own size, at the end: two short sentences of their own, as the last paragraph on the page, after the closing on the heart. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule above, every note it carried and the closing paragraph on the heart as it stands, and end with that message: the work itself and the move that takes what is opening — the enquiry, the quote, the rate, the piece of work, the room it is done in — said as what today and the weeks just after it are opening. Never a sum, a figure, a raise, a windfall or a promise of an outcome, never a financial decision to take, and no hour unless the note above gives one. Two sentences, then stop.`,
  it: `Il brief si chiude senza il secondo messaggio che gli era stato chiesto. Oggi il cielo apre davvero qualcosa nel suo lavoro e in ciò che guadagna, e la lettura le deve quella buona notizia, della sua misura, alla fine: due frasi brevi sue, come ultimo paragrafo della pagina, dopo la chiusura sul cuore. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole, tutte le note che portava e il paragrafo finale sul cuore così com'è, e chiudi con quel messaggio: il lavoro stesso e la mossa che coglie ciò che si apre — la richiesta, il preventivo, la tariffa, il lavoro pagato, la stanza in cui si svolge — detto come ciò che il giorno e le settimane subito dopo aprono. Nessuna cifra, nessun importo, nessun aumento, nessuna vincita, nessuna promessa di come andrà, nessuna decisione finanziaria da prendere, e nessun orario se la nota qui sopra non ne dà uno. Due frasi, poi fermati.`,
  es: `El informe se cierra sin el segundo mensaje que se le pidió. Hoy el cielo abre de verdad algo en su trabajo y en lo que gana, y la lectura le debe esa buena noticia, del tamaño que tiene, al final: dos frases cortas propias, como último párrafo de la página, después del cierre sobre el corazón. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas, todas las notas que llevaba y el párrafo final sobre el corazón tal como está, y termina con ese mensaje: el trabajo mismo y la maniobra que aprovecha lo que se abre — la consulta, el presupuesto, la tarifa, el trabajo pagado, la habitación donde se hace — dicho como lo que el día y las semanas inmediatas abren. Ninguna cifra, ningún importe, ningún aumento, ninguna ganancia inesperada, ninguna promesa de cómo saldrá, ninguna decisión financiera que tomar, y ninguna hora si la nota de arriba no la da. Dos frases, y para.`,
};

// Sent when the model answered in the wrong language: the brief is cast again
// from scratch rather than translated, so the second one sounds written.
export const LANGUAGE_RETRY: Record<Lang, string> = {
  en: 'You answered in another language. Write the whole brief again, in English.',
  it: `Hai risposto in inglese: quel testo viene scartato. Scrivi di nuovo l'INTERO brief, dall'inizio alla fine, in italiano. Nessuna parola inglese, nessuna frase in inglese, neppure nei titoli o nelle citazioni. Stesse regole di prima, lingua italiana.`,
  es: `Has respondido en inglés: ese texto se descarta. Escribe de nuevo el INFORME ENTERO, de principio a fin, en español. Ninguna palabra inglesa, ninguna frase en inglés, tampoco en los títulos o las citas. Las mismas reglas que antes, en español.`,
};

// Words that belong to one language alone, used to notice a brief that came
// back in English when Italian or Spanish was asked for. Names, borrowed words
// ("email", "weekend") and proper nouns are deliberately absent.
const LANGUAGE_MARKERS: Record<Lang, Set<string>> = {
  en: new Set(['the', 'and', 'your', 'you', 'today', 'before', 'keep', 'ask', 'say', 'then', 'with', 'not', 'but', 'for', 'will', 'have', 'this', 'that', 'them', 'their', 'yourself', 'should', 'while', 'about']),
  it: new Set(['il', 'lo', 'la', 'gli', 'le', 'di', 'che', 'per', 'non', 'con', 'una', 'uno', 'oggi', 'prima', 'alla', 'nel', 'dei', 'delle', 'tuo', 'tua', 'sono', 'anche', 'senza', 'della', 'sul', 'fra', 'questo', 'questa', 'essere', 'ogni', 'più']),
  es: new Set(['el', 'los', 'las', 'de', 'que', 'para', 'con', 'una', 'hoy', 'antes', 'tu', 'tus', 'sin', 'pero', 'son', 'del', 'este', 'esta', 'cada', 'debes', 'también', 'mientras', 'sobre', 'nunca', 'toda', 'tus']),
};

// Only a clear English text is reported, so an Italian brief carrying a borrowed
// word or two is never thrown away on a guess.
export function looksWrongLanguage(text: string, lang: Lang): boolean {
  if (lang === 'en') return false;
  const words = text.toLowerCase().replace(/[^\p{L}\s]/gu, ' ').split(/\s+/).filter(Boolean);
  let foreign = 0;
  let own = 0;
  for (const w of words) {
    if (LANGUAGE_MARKERS.en.has(w)) foreign++;
    if (LANGUAGE_MARKERS[lang].has(w)) own++;
  }
  return foreign >= 6 && foreign > own * 2;
}

// The brief promises never to use the vocabulary of the thing it was read from,
// and the instruction alone does not hold: a model reaches for "energy" on its
// own when it wants to sound encouraging without saying anything. So the
// finished text is read back, and the brief is cast once more when one of these
// words slipped in — the same way a brief in the wrong language is.
//
// Deliberately absent: the plain words "sign" and "signo", "segno", and Italian
// "natale", which are ordinary language far more often than they are astrology,
// and would cost a rewrite for nothing.
//
// Also absent, and for a reason worth writing down: the names of the planets and
// the word "natal". They were on this list, and that is why the brief never named
// what the Moon was touching — the one paragraph the member asked for by name was
// being rewritten out of every brief by the check that guards the house style. The
// Moon paragraph says "the Moon square your natal Mars" and means it, so the
// vocabulary it needs to say that is allowed. Everything that gives away where the
// reading came from — the transits, the horoscope, the zodiac, the retrogrades —
// is still banned.
const BANNED: Record<Lang, RegExp[]> = {
  en: [
    /\benerg(y|ies|etic|etically)\b/i,
    /\bvibes?\b/i,
    /\bvibrations?\b/i,
    /\baura\b/i,
    /\buniverse\b/i,
    /\bcosmos\b|\bcosmic\b/i,
    /\bcelestial\b/i,
    /\bstars?\b/i,
    /\bzodiac(al)?\b/i,
    /\bhoroscopes?\b/i,
    /\bastrolog(y|ical)\b/i,
    /\btransits?\b/i,
    /\bretrograde\b/i,
  ],
  it: [
    /\benergi(a|e|co|ca|ci|che)\b/i,
    /\bvibrazion(e|i)\b/i,
    /\baura\b/i,
    /\buniverso\b/i,
    /\bcosmo\b|\bcosmic[oa]\b/i,
    /\bcelest[ei]\b/i,
    /\bstell(a|e)\b/i,
    /\bzodiaco\b/i,
    /\boroscopo\b/i,
    /\bastrologi(a|co|ca|ci|che)\b/i,
    /\btransit[oi]\b/i,
    /\bretrograd[oa]\b/i,
    /\btema natale\b/i,
  ],
  es: [
    /\benerg[ií]as?\b/i,
    /\benerg[eé]tic[oa]s?\b/i,
    /\bvibraci[oó]n(es)?\b/i,
    /\baura\b/i,
    /\buniverso\b/i,
    /\bcosmos\b|\bc[oó]smic[oa]s?\b/i,
    /\bceleste(s)?\b/i,
    /\bestrellas?\b/i,
    /\bzodiaco\b/i,
    /\bhor[oó]scopo\b/i,
    /\bastrolog[ií]a\b|\bastrol[oó]gic[oa]s?\b/i,
    /\btr[aá]nsitos?\b/i,
    /\bretr[oó]grad[oa]\b/i,
    /\bcarta natal\b/i,
  ],
};

// Every forbidden word the brief actually used, in the order it was written.
export function bannedWordsIn(text: string, lang: Lang): string[] {
  const found = new Set<string>();
  for (const re of BANNED[lang]) {
    const scan = new RegExp(re.source, 'gi');
    let m: RegExpExecArray | null;
    while ((m = scan.exec(text))) {
      found.add(m[0].toLowerCase());
      if (m.index === scan.lastIndex) scan.lastIndex++;
    }
  }
  return [...found].slice(0, 6);
}

// The register the brief is written in: warm, plain, down to earth, a person
// talking to a person. The rules ask for it and drafts still come back in a
// managerial register — "your capacity to start tasks without waiting for
// external validation is high today" is a true reading written in the language
// of a performance review, and there is nothing warm or practical in it. That is
// the same failure as a stock line and it is caught the same way: the finished
// brief is read back for these words, and cast again when one of them is on the
// page. They are deliberately NOT named in the instructions above, for the reason
// the stock lines are not: a word a brief is taught to avoid is a word it has
// just read.
const TONE: Record<Lang, RegExp[]> = {
  en: [
    /\bcapacit(y|ies)\b/i,
    /\bcommunicat(e|es|ed|ing|ion|ions)\b/i,
    /\bvalidat(e|es|ed|ing|ion|ions)\b/i,
    /\boptimi[sz](e|es|ed|ing)\b/i,
    /\boptimal\b/i,
    /\bleverag(e|es|ed|ing)\b/i,
    /\bmindset(s)?\b/i,
    /\balign(ed|ment|ments)?\b/i,
    /\bbandwidth\b/i,
    /\bprioriti[sz](e|es|ed|ing|ation)\b/i,
    /\bself-care\b/i,
    /\bresilien(ce|t)\b/i,
    /\bempower(s|ed|ing|ment)?\b/i,
    /\bauthentic(ity)?\b/i,
    /\bjourney\b/i,
    /\babundance\b/i,
    /\bmanifest(s|ed|ing)?\b/i,
    /\bnavigat(e|es|ed|ing)\b/i,
    /\bunpack(s|ed|ing)?\b/i,
    /\blean(ing)? into\b/i,
    /\bhold(ing)? space\b/i,
    /\btune in\b/i,
    /\bshow up for yourself\b/i,
  ],
  it: [
    /\bcapacit(à|a)\b/i,
    /\bvalidazion(e|i)\b/i,
    /\bmindset\b/i,
    /\bresilienz(a|e)\b/i,
    /\bself-care\b/i,
    /\bempowerment\b/i,
    /\bottimi[sz]z(a|are|ato|ata)\b/i,
    /\bottimale\b/i,
    /\ballineat(o|a|i|e)\b/i,
    /\ballineamento\b/i,
    /\bprioritizz(a|are|ato)\b/i,
    /\bautentic(o|a|i|he|ità)\b/i,
    /\bmindfulness\b/i,
    /\bproattiv(o|a|i|e)\b/i,
    /\bcomunicazion(e|i)\b/i,
  ],
  es: [
    /\bcapacidad(es)?\b/i,
    /\bvalidaci[oó]n(es)?\b/i,
    /\bmindset\b/i,
    /\bresilienci(a|as)\b/i,
    /\bself-care\b/i,
    /\bempoderamiento\b/i,
    /\bempoderar\b/i,
    /\boptimi[sz]a(r|do|da)\b/i,
    /\b[oó]ptim(o|a|os|as)\b/i,
    /\balinea(r|do|da|ci[oó]n)\b/i,
    /\bprioriza(r|do|da)\b/i,
    /\baut[eé]ntic(o|a|os|as|idad)\b/i,
    /\bmindfulness\b/i,
    /\bproactiv(o|a|os|as)\b/i,
    /\bcomunicaci[oó]n(es)?\b/i,
  ],
};

// Every clinical or corporate word the brief actually used, in the order written.
export function toneWordsIn(text: string, lang: Lang): string[] {
  const found = new Set<string>();
  for (const re of TONE[lang]) {
    const scan = new RegExp(re.source, 'gi');
    let m: RegExpExecArray | null;
    while ((m = scan.exec(text))) {
      found.add(m[0].toLowerCase());
      if (m.index === scan.lastIndex) scan.lastIndex++;
    }
  }
  return [...found].slice(0, 6);
}

// Sent when the brief fell into that register: written again from the start,
// with the same moments and the same advice, in ordinary spoken words.
export const TONE_RETRY: Record<Lang, (words: string[]) => string> = {
  en: (w) =>
    `The brief used the word(s) ${w.join(', ')}, which belong to the language of performance reviews, coaching and corporate writing, not to a warm, practical morning brief. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule above, every moment and every piece of advice it carried, and say all of it the way a straight-talking friend with real experience would say it out loud: ordinary everyday words, short plain sentences, concrete things and people. Nothing formal, nothing impressive, nothing abstract.`,
  it: (w) =>
    `Il brief ha usato la parola/le parole ${w.join(', ')}, che appartengono al linguaggio delle valutazioni, del coaching e delle aziende, non a un brief caldo e pratico del mattino. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole e mantenendo ogni momento e ogni consiglio, e dì tutto come lo direbbe ad alta voce un amico schietto con esperienza vera: parole comuni, frasi brevi e piane, cose e persone concrete. Niente di formale, niente di aziendale, niente di astratto.`,
  es: (w) =>
    `El informe ha usado la palabra/las palabras ${w.join(', ')}, que pertenecen al lenguaje de las evaluaciones, el coaching y las empresas, no a un informe cálido y práctico de la mañana. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas y manteniendo cada momento y cada consejo, y di todo como lo diría en voz alta un amigo franco con experiencia real: palabras corrientes, frases cortas y llanas, cosas y personas concretas. Nada formal, nada corporativo, nada abstracto.`,
};

// A sentence about the CONDITION of their heart — "your heart feels steady and
// clear", "there is nothing to settle in the heart today". This is the one failure
// no other check catches, because every paraphrase of it is different words and
// the same emptiness: it fits every member on every day and says nothing about the
// one reading it is in. It is the line members quote back, and it closed readings
// written for two charts thirty years apart — which is the whole complaint in one
// sentence. So it is caught by its SHAPE rather than by a list of wordings: the
// heart may be shown by what happens in the room, never reported on.
//
// Deliberately narrow: it fires on the heart being described, not on the heart
// being mentioned. "Take the tea to the other room" is the reading we want and
// passes; "your heart feels steady" is the failure and does not.
const HEART_STATE: Record<Lang, RegExp[]> = {
  en: [
    /\b(your|their|the) heart (is|feels|seems|stays|remains)\b/i,
    /\bhow (your|their|the) heart (feels|is|does)\b/i,
    /\bnothing (is|was) (being )?(asked|demanded|required|expected) of (your|their|the) heart\b/i,
    /\bthe (state|condition|weather) of (your|their|the) heart\b/i,
    /\b(your|their|the) heart (has|carries|holds) (no|nothing)\b/i,
  ],
  it: [
    /\bil (tuo|suo|loro) cuore (è|sembra|resta|si sente)\b/i,
    /\bcome (sta|si sente) il (tuo|suo|loro) cuore\b/i,
    /\bniente (è|viene|ti viene) chiesto al (tuo|suo|loro) cuore\b/i,
    /\blo (stato|condizione) del (tuo|suo|loro) cuore\b/i,
    /\bil (tuo|suo|loro) cuore non (chiede|pretende)\b/i,
  ],
  es: [
    /\b(tu|su) corazón (está|se siente|parece|sigue)\b/i,
    /\bc[oó]mo (está|se siente) (tu|su) corazón\b/i,
    /\bnada (se te|te|se le) (pide|exige) a (tu|su) corazón\b/i,
    /\bel (estado|condici[oó]n) de (tu|su) corazón\b/i,
    /\b(tu|su) corazón no (pide|necesita)\b/i,
  ],
};

// Every sentence of that shape the brief actually wrote, in the order written.
export function heartStateIn(text: string, lang: Lang): string[] {
  const found = new Set<string>();
  for (const re of HEART_STATE[lang]) {
    const scan = new RegExp(re.source, 'gi');
    let m: RegExpExecArray | null;
    while ((m = scan.exec(text))) {
      found.add(m[0].toLowerCase());
      if (m.index === scan.lastIndex) scan.lastIndex++;
    }
  }
  return [...found].slice(0, 4);
}

// Sent when the brief reported on the heart instead of showing it. Written again
// from the start, with the same substance and the same notes, so the heart is
// carried by what actually happens between the two people.
export const HEART_STATE_RETRY: Record<Lang, (lines: string[]) => string> = {
  en: () =>
    `The brief reported on the condition of their heart — a sentence saying how their heart is doing, how steady, clear, calm or ready it is, or what it does or does not ask of them. A sentence of that kind is true of every member on every day, which is exactly why it says nothing about this one, and it is banned outright: nowhere in the brief may any sentence say how their heart is, how it feels, or what it does or does not ask of them. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule and every note, and show the heart through what actually happens instead: the room, the hour, the person, the thing they say or do there. The closing paragraph still carries the heart — it carries it as a moment, not as a report.`,
  it: () =>
    `Il brief ha parlato della condizione del suo cuore — una frase su come sta il cuore, su quanto è sereno, chiaro, tranquillo o pronto, o su cosa chiede o non chiede. Una frase così è vera per ogni membro in ogni giorno: è esattamente per questo che non dice nulla di questa persona, ed è vietata del tutto. Nessuna frase, in nessuna parte del brief, può dire come sta il suo cuore, come si sente, né cosa chiede o non chiede. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole e tutte le note, e mostra il cuore con quello che succede davvero: la stanza, l'ora, la persona, la cosa che dicono o fanno lì. Il paragrafo finale porta ancora il cuore — lo porta come un momento, non come un referto.`,
  es: () =>
    `El informe habló de la condición de su corazón — una frase sobre cómo está su corazón, lo tranquilo, claro, sereno o dispuesto que está, o qué pide o no pide. Una frase así es cierta para cualquier persona cualquier día: por eso mismo no dice nada de esta, y está prohibida del todo. Ninguna frase, en ninguna parte del informe, puede decir cómo está su corazón, cómo se siente, ni qué pide o no pide. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas y todas las notas, y muestra el corazón con lo que pasa de verdad: la habitación, la hora, la persona, lo que dicen o hacen allí. El párrafo final sigue llevando el corazón — lo lleva como un momento, no como un informe.`,
};

// The last sentence of the brief, which is where a maxim comes back in. The
// closing paragraph is allowed to carry the heart, and a writer left to itself
// ends it on the abstract version of the day instead of the concrete one: "the
// foundation your balance rests on", "the best way to care for what exists between
// you is honesty in the small everyday details", "the way you handle your own
// everyday life". Every one of those fits every member on every day — the same
// failure as the heart-state sentence, in its closing coat. Only the LAST sentence
// is read, so an abstract word used earlier, where it belongs, is not punished.
const CLOSING_MAXIM: Record<Lang, RegExp[]> = {
  en: [
    /\b(equilibrium|wellbeing|well-being|inner balance|sense of balance|grounded|reminder that|true to yourself|foundation (for|of|on which)|the way you (care|manage|handle|live|show up)|a chance to grow|personal growth|what really matters|the key to|(pay|pays|paying) off|what you build (now|today|from here))\b/i,
  ],
  it: [
    /\b(equilibrio|benessere|serenità|quotidianità|consapevolezza|armonia|autenticità|fondamento|base su cui|il modo in cui (gestisci|gestirai|gestisce|vivi|vivrai|affronti|affronterai|curi|curerai)|crescita personale|ciò che conta davvero|la chiave per|(ripagherà|darà i suoi frutti)|quello che costruisci (ora|oggi))\b/i,
  ],
  es: [
    /\b(equilibrio|bienestar|serenidad|cotidianidad|consciencia|conciencia|armonía|autenticidad|base sobre la que|cimiento|la forma en que (gestionas|gestionarás|gestiona|vives|vivirás|manejas|manejarás|cuidas|cuidarás)|crecimiento personal|lo que de verdad importa|la clave para|(dará sus frutos|merecerá la pena)|lo que construyes (ahora|hoy))\b/i,
  ],
};

// The closing maxim the brief actually ended on, if it ended on one.
export function closingMaximIn(text: string, lang: Lang): string[] {
  const parts = String(text || '').trim().split(/[.!?]+\s+/);
  const last = parts[parts.length - 1] || '';
  const found = new Set<string>();
  for (const re of CLOSING_MAXIM[lang]) {
    const scan = new RegExp(re.source, 'gi');
    let m: RegExpExecArray | null;
    while ((m = scan.exec(last))) {
      found.add(m[0].toLowerCase());
      if (m.index === scan.lastIndex) scan.lastIndex++;
    }
  }
  return [...found].slice(0, 3);
}

// Sent when the brief ended on that: written again from the start, so the last
// line is something the member will actually do tonight.
export const CLOSING_MAXIM_RETRY: Record<Lang, (words: string[]) => string> = {
  en: (w) =>
    `The brief's last sentence is a general reflection — ${w.map((x) => `"${x}"`).join(', ')} — and it is true of every member on every day, which is exactly why it says nothing about this one. The final line has to be something they will actually do: the message, the hour, the room, the small thing they say or finish tonight. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule and every note, and end on that concrete thing — no summary of the day, no line about balance, rhythm, growth or the way they handle things, and no explaining why any of it matters.`,
  it: (w) =>
    `L'ultima frase del brief è una riflessione generale — ${w.map((x) => `"${x}"`).join(', ')} — e va bene per ogni membro in ogni giorno: è esattamente per questo che non dice nulla di questa persona. L'ultima riga deve essere qualcosa che farà davvero: il messaggio, l'ora, la stanza, la piccola cosa che dice o finisce stasera. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole e tutte le note, e chiudi su quella cosa concreta: nessun riassunto della giornata, nessuna frase su equilibrio, ritmo, crescita o sul modo in cui affronta le cose, e nessuna spiegazione del perché conta.`,
  es: (w) =>
    `La última frase del informe es una reflexión general — ${w.map((x) => `"${x}"`).join(', ')} — y le sirve a cualquier persona cualquier día: por eso mismo no dice nada de esta. La última línea tiene que ser algo que hará de verdad: el mensaje, la hora, la habitación, la cosa pequeña que dice o termina esta noche. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas y todas las notas, y cierra en esa cosa concreta: ningún resumen del día, ninguna frase sobre equilibrio, ritmo, crecimiento o la forma en que maneja las cosas, y ninguna explicación de por qué importa.`,
};

// The brief family's own tics: the lines every brief drifts into, which are true
// of anybody and are exactly what members mean when they say two readings came
// out the same. The prompt forbids them and hands each chart three more of its
// own (the voice above), and the instruction alone does not hold — a model asked
// for warm, practical advice reaches for "while the window is still open" — so the
// finished brief is read back for them, the same way it is read back for the
// vocabulary it must never use.
const STOCK: Record<Lang, string[]> = {
  en: [
    // The metaphor this brief family cannot stop using. It is banned as a word,
    // because every variant of it ("while the window is still open", "quick
    // window", "this window closes") is the same sentence in a different coat.
    'window',
    'smooth over a feeling', 'smooth over feelings',
    'revisit rather than restart', 'repair rather than replace', 'refine your terms',
    'rather than starting over', 'rather than starting fresh', 'rather than start over', 'starting over', 'starting fresh',
    'quietly enduring', 'quietly endure', 'quiet endurance', 'spoken about plainly rather than quietly',
    'trust your own judgment', 'trust your own read', 'trust your instincts', 'trust your gut', 'trust your gut instinct',
    'leave the big decisions for tomorrow', 'keep the peace', 'resent by thursday', 'resent by the weekend',
    'keep your rhythm steady', 'a small, genuine opportunity', 'the smallest possible form', 'clear the air',
    'keep the evening simple', 'let the day unfold', 'let the day take its course',
  ],
  it: [
    'finestra',
    'appianare un sentimento', 'appianare i sentimenti',
    'rivisitare invece di ricominciare', 'riparare invece di sostituire',
    'invece di ricominciare da capo', 'ricominciare da capo',
    'sopportare in silenzio', 'sopportarlo in silenzio', 'sopportazione silenziosa',
    'fidati del tuo giudizio', 'fidati del tuo istinto', 'fidati del tuo intuito', 'fidati del tuo fiuto',
    'lasciare le grandi decisioni a domani', 'mantenere la pace', 'il tuo ritmo stabile', 'ritmo costante', 'sdrammatizzare',
    'il suo ritmo naturale', 'il corso degli eventi', 'mantieni la serata semplice',
  ],
  es: [
    'ventana',
    'suavizar un sentimiento', 'suavizar los sentimientos',
    'revisar en lugar de reiniciar', 'reparar en lugar de reemplazar',
    'en lugar de empezar de cero', 'empezar de cero', 'empezar de nuevo',
    'aguantar en silencio', 'soportarlo en silencio', 'resistencia silenciosa',
    'confía en tu propio juicio', 'confía en tu instinto', 'confía en tu intuición',
    'dejar las grandes decisiones para mañana', 'mantener la paz', 'tu ritmo constante', 'ritmo estable', 'quitar hierro',
    'deja que el día siga su ritmo', 'sin forzar el ritmo', 'mantén la noche sencilla',
  ],
};

// Every stock line the brief actually fell into, plus the three handed to this
// chart. Read back from the finished text, never guessed at.
// A line is matched twice: once as the phrase it is written here, and once on its
// stems — the first letters of the longer words, in the same short window of text.
// The phrase alone is not enough, because the line members notice is the idea,
// and the idea arrives inflected: "fidati del tuo giudizio", "puoi fidarti del tuo
// giudizio" and "fidandoti del tuo giudizio" are one line written three ways, and
// an exact-phrase check reads them as three different sentences and lets all
// three through. The stems catch it however it is conjugated or spelled; the
// exact phrase is still checked first, so an unmistakeable hit is never missed.
const STEM_LEN = 4;
const STEM_WINDOW = 6;

function stemsOf(phrase: string): string[] {
  return String(phrase || '')
    .toLowerCase()
    .split(/[^\p{L}]+/u)
    .filter((w) => w.length > STEM_LEN)
    .map((w) => w.slice(0, STEM_LEN));
}

// Every stem found in order, the first occurrence of each at or after the one
// before, with the first and the last close enough together to be one line rather
// than two words that happen to sit in the same paragraph. The stem is looked for
// inside the word and not only at its start, because the same line arrives with
// its verb dressed differently — "fidati del tuo giudizio", "fidarti del tuo
// giudizio", "affidati alla tua capacità di giudizio" are one line, and only the
// first of the three begins with the stem.
function windowHas(tokens: string[], stems: string[]): boolean {
  let from = 0;
  let first = -1;
  let last = -1;
  for (const stem of stems) {
    const idx = tokens.findIndex((t, i) => i >= from && t.includes(stem));
    if (idx === -1) return false;
    if (first === -1) first = idx;
    last = idx;
    from = idx + 1;
  }
  return last - first <= STEM_WINDOW;
}

export function stockLinesIn(text: string, lang: Lang, extra: string[] = []): string[] {
  const hay = String(text || '').toLowerCase();
  const tokens = hay.split(/[^\p{L}]+/u).filter(Boolean);
  const hits = new Set<string>();
  for (const phrase of [...STOCK[lang], ...extra]) {
    const needle = String(phrase || '').toLowerCase().trim();
    if (!needle) continue;
    if (hay.includes(needle)) {
      hits.add(needle);
      continue;
    }
    const stems = stemsOf(needle);
    if (stems.length >= 2 && windowHas(tokens, stems)) hits.add(needle);
  }
  return [...hits].slice(0, 6);
}

// The runs of words two texts share, and only the long ones. Six words in a row
// is not a coincidence of two writers landing on the same idea: it is a sentence
// lifted whole, which is what a member sees when they hold two readings side by
// side. Kept to a handful so the correction can name them rather than quote two
// whole readings back at the writer.
const RUN_MIN = 6;

// Every run of words the writer's own instructions contain.
//
// The brief is told to open the Moon's paragraph "The Moon is crossing your room
// of ..." and is given example scenes in the same breath, so that wording is the
// house style: it appears in every reading by design. Read back as an echo it
// made every brief look like a copy of the one beside it, which cost every member
// a rewrite they never needed — the whole reason a brief took three model calls
// and eleven seconds instead of one. A run that is in the instructions is
// therefore never counted as shared with another reading.
export function runsInInstructions(text: string): Set<string> {
  const tokens = String(text || '')
    .toLowerCase()
    .replace(/[^\p{L}\s]+/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
  const runs = new Set<string>();
  for (let i = 0; i + RUN_MIN <= tokens.length; i++) runs.add(tokens.slice(i, i + RUN_MIN).join(' '));
  return runs;
}

export function sharedRuns(a: string, b: string, cap = 4): string[] {
  const tokensOf = (t: string) =>
    String(t || '').toLowerCase().replace(/[^\p{L}\s]+/gu, ' ').split(/\s+/).filter(Boolean);
  const A = tokensOf(a);
  const B = tokensOf(b);
  if (A.length < RUN_MIN || B.length < RUN_MIN) return [];
  const theirs = new Set<string>();
  for (let i = 0; i + RUN_MIN <= B.length; i++) theirs.add(B.slice(i, i + RUN_MIN).join(' '));
  const hits = new Set<string>();
  for (let i = 0; i + RUN_MIN <= A.length && hits.size < cap; i++) {
    const run = A.slice(i, i + RUN_MIN).join(' ');
    if (theirs.has(run)) hits.add(run);
  }
  return [...hits];
}

// The four per-chart groups above flattened, with the needles broadened so a
// variant is caught too ("leave the big decision" holds whether the member is
// told to leave it for later or for tomorrow). Every line here is read back from
// the finished brief, not only the three this chart was handed: the per-chart
// three are what the writer is warned about, and this whole list is what the
// brief must not contain. A line named in the prompt is a line the model has been
// taught, so the enforcement is deliberately wider than the warning — and the two
// lists are kept in one place so the enforcement can never fall behind the pool
// the chart is drawn from.
// Grouped by language, and only the member's own language is ever checked against
// a brief. The lists used to be one flat array, and the stems of one language then
// matched ordinary words of another: "momentum ... ideas" in an English brief
// matched the Italian opening template and came back as a hit, so the writer was
// sent to rewrite a brief that had done nothing wrong. The whole list is enforced
// in the member's own language — the per-chart three are still never printed to
// the writer, for the reason above: a line shown to it is a line taught to it.
export const ALL_STOCK_LINES: Record<Lang, string[]> = {
  en: [
    'the day leans', 'the heart leans', 'walking over familiar ground',
    'channel your restlessness', 'your read of this situation is sound', 'a new version of yourself',
    'keep a copy of your important files', 'step into a new version of', 'the day has other plans',
    'make the most of the day', 'leave the big decision', 'keep your rhythm steady',
    // The closing paragraph's own drift: a statement about how the heart feels, or
    // how little it is being asked for. It arrives whenever the love note carried no
    // scene, and it fits every member on every day — which is why two readings
    // written for charts ten years apart opened their last paragraph the same way.
    'how your heart feels', 'your heart feels steady', 'feels steady and clear',
    'your heart is steady', 'heart feels steady', 'is steady and clear',
    // The opening-sentence templates, which arrive of their own accord whenever two
    // members' days carry the same body — the notes give the same substance to both
    // and the writer reaches for the same sentence to carry it.
    'you will find it easy', 'you will likely find it', 'you will find yourself',
    'today offers a clean opening', 'offers a clean opening', 'a clean opening for',
    'no pressure to make demands', 'with quiet confidence', 'stand by your own authority',
  ],
  // The same family in Italian, since a brief is checked in the language it was
  // written in and these sentences arrive translated too.
  it: [
    'come sta il tuo cuore', 'il tuo cuore è sereno', 'il cuore è sereno e chiaro', 'senza alcuna pressione', 'fidati della tua esperienza',
    'il tuo cuore è stabile', 'il cuore è tranquillo', 'non chiede nulla di più',
    'ti risulterà facile', 'ti sarà facile', 'è il momento ideale per', 'prenditi un momento per', 'la giornata offre',
  ],
  es: [
    'cómo se siente tu corazón', 'tu corazón está tranquilo', 'tranquilo y claro', 'sin ninguna presión', 'confía en tu experiencia',
    'tu corazón está firme', 'el corazón está tranquilo', 'no pide nada más',
    'te resultará fácil', 'te será fácil', 'es el momento ideal para', 'tómate un momento para', 'la jornada ofrece',
  ],
};

// Sent when the finished brief fell into those lines: it is written again from
// the start, with the offending lines named, so the second one is this member's
// own morning rather than the app's house style.
export const STOCK_RETRY: Record<Lang, (lines: string[]) => string> = {
  en: () =>
    `The brief fell into the app's house style: one or more of the lines that would sit just as comfortably in anybody else's morning — the reassurance, the picture standing in for the chance, the invitation to become somebody new, the line telling them to trust their own judgement, the announcement that the day has opened something. Those lines are why two readings come out looking like one, and they are banned outright in this one, in every phrasing and in any words that come near them. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule above and saying the same things in other words: no sentence, clause, image or opening move may repeat those lines or approach them.`,
  it: () =>
    `Il brief è scivolato nello stile di casa dell'app: una o più delle frasi che starebbero altrettanto bene nella mattina di chiunque — la rassicurazione, l'immagine che sostituisce l'occasione, l'invito a diventare una persona nuova, la frase che dice di fidarsi del proprio giudizio, l'annuncio che la giornata ha aperto qualcosa. Sono le frasi per cui due letture sembrano una sola, e qui sono vietate del tutto, in ogni forma e in qualsiasi parola che vi si avvicini. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole e dicendo le stesse cose con altre parole: nessuna frase, nessuna immagine e nessuna apertura può ripetere quelle formule né avvicinarsi.`,
  es: () =>
    `El informe ha caído en el estilo de la casa: una o más de las frases que encajarían igual de bien en la mañana de cualquiera — la tranquilización, la imagen que sustituye a la ocasión, la invitación a convertirse en alguien nuevo, la frase que dice que confíen en su propio juicio, el anuncio de que el día ha abierto algo. Son las frases por las que dos lecturas parecen una sola, y aquí están prohibidas del todo, en toda forma y en cualquier palabra que se acerque. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas y diciendo lo mismo con otras palabras: ninguna frase, ninguna imagen y ninguna apertura puede repetir esas fórmulas ni acercarse a ellas.`,
};

// Sent when the finished brief turned out to share a real run of words with
// another reading for the same morning, or with one this member was already sent.
// The notes are drawn per chart and per day so the substance can honestly be the
// same for two people under the same sky — but a sentence appearing in two
// readings is the one thing a member notices, and it is the thing they mean when
// they say two readings looked alike.
export const ECHO_RETRY: Record<Lang, (lines: string[]) => string> = {
  en: (w) =>
    `The brief repeated ${w.map((x) => `"${x}"`).join(', ')}, and those words stand, word for word, in another reading written for this same morning — or in one this member was already sent. Two readings for one day must not share a sentence, and a member must never be able to recognise yesterday in today. Write the WHOLE brief again, in English, from the first line to the last, keeping every rule above and every one of the day's notes, and say the same things in sentences of your own: not one clause, image, opening move or closing move may appear in another reading or in an earlier one. If the words came from one of the notes above, that is why: the notes are private shorthand and not lines for the page, so the move they describe has to be said again with different objects in it — a different message, a different room, a different hour.`,
  it: (w) =>
    `Il brief ha ripetuto ${w.map((x) => `"${x}"`).join(', ')}, e quelle parole stanno, identiche, in un'altra lettura scritta per questa stessa mattina — o in una già inviata a chi legge. Due letture per lo stesso giorno non possono condividere una frase, e chi legge non deve poter riconoscere ieri dentro oggi. Scrivi di nuovo l'INTERO brief, in italiano, dalla prima all'ultima riga, rispettando tutte le regole e tutte le note del giorno, e dicendo le stesse cose con frasi tue: nessuna parte, nessuna immagine, nessuna apertura e nessuna chiusura può comparire in un'altra lettura o in una precedente.`,
  es: (w) =>
    `El informe ha repetido ${w.map((x) => `"${x}"`).join(', ')}, y esas palabras están, idénticas, en otra lectura escrita para esta misma mañana — o en una que quien lee ya recibió. Dos lecturas para un mismo día no pueden compartir una frase, y quien lee no debe poder reconocer el ayer dentro del hoy. Escribe de nuevo el INFORME ENTERO, en español, de la primera a la última línea, respetando todas las reglas y todas las notas del día, y diciendo lo mismo con frases tuyas: ninguna parte, ninguna imagen, ninguna apertura y ningún cierre puede aparecer en otra lectura ni en una anterior.`,
};

// Sent when the finished brief used a forbidden word: the brief is written
// again from the start rather than patched, so the second one still reads as
// something a person wrote.
export const BANNED_RETRY: Record<Lang, (words: string[]) => string> = {
  en: (w) =>
    `The brief used the word(s) ${w.join(', ')}, which are forbidden. Write the whole brief again, from the first line to the last, in English, keeping every rule above and using none of those words or anything like them. Say the same thing with ordinary, everyday words.`,
  it: (w) =>
    `Il brief ha usato la parola/le parole ${w.join(', ')}, che sono vietate. Scrivi di nuovo l'INTERO brief, dalla prima all'ultima riga, in italiano, rispettando tutte le regole e senza usare nessuna di quelle parole né altre simili. Di' la stessa cosa con parole comuni e quotidiane.`,
  es: (w) =>
    `El informe ha usado la palabra/las palabras ${w.join(', ')}, que están prohibidas. Escribe de nuevo el INFORME ENTERO, de la primera a la última línea, en español, respetando todas las reglas y sin usar ninguna de esas palabras ni otras parecidas. Di lo mismo con palabras corrientes y cotidianas.`,
};

// The brief has to be read in under a minute, so its length is a promise rather
// than a suggestion: about 190 words. Every note it carries — the day's good
// news, what to watch, the heart, the body, the words, the clarity — sits inside
// that same budget instead of adding to it. The finished text is measured against
// this ceiling before it is filed, and cast once more when it has grown past it.
// The guard catches a brief that has run away, rather than policing the last few
// words: the rules above hold the brief at about 185-200, and one that comes back
// slightly over that is still the brief the member is owed. What the guard is for
// is the day a model adds the notes up instead of fitting them in.
export const MAX_WORDS = 540;

// The names each point of a birth chart goes by in the three languages the brief
// is written in.
//
// The Moon paragraph has to name the parts of their chart the Moon is actually
// touching today, and that requirement is read back off the finished page rather
// than taken on trust: a brief that explains the day beautifully without ever
// naming what the Moon is touching is exactly the brief this rule exists to
// catch, and it reads perfectly well — which is why only the words on the page
// can settle it.
const MOON_POINT_NAMES: Record<string, string[]> = {
  Sun: ['Sun', 'Sole', 'Sol'],
  Moon: ['Moon', 'Luna'],
  Mercury: ['Mercury', 'Mercurio'],
  Venus: ['Venus', 'Venere'],
  Mars: ['Mars', 'Marte'],
  Jupiter: ['Jupiter', 'Giove', 'Júpiter'],
  Saturn: ['Saturn', 'Saturno'],
  Uranus: ['Uranus', 'Urano'],
  Neptune: ['Neptune', 'Nettuno', 'Neptuno'],
  Pluto: ['Pluto', 'Plutone', 'Plutón'],
  NorthNode: ['North Node', 'Nodo Nord', 'Nodo Norte', 'node'],
  SouthNode: ['South Node', 'Nodo Sud', 'Nodo Sur', 'node'],
  Lilith: ['Lilith'],
  Chiron: ['Chiron', 'Chirone', 'Quirón'],
  Ascendant: ['Ascendant', 'Ascendente'],
  Descendant: ['Descendant', 'Discendente', 'Descendente'],
  Midheaven: ['Midheaven', 'Medio Cielo'],
};

// Which of the points handed in are never named on the page. A point with no
// known name is left alone: the check can only speak for the names it knows.
export function unnamedMoonPoints(text: string, targets: string[]): string[] {
  const lower = text.toLowerCase();
  return targets.filter((t) => {
    const names = MOON_POINT_NAMES[t];
    if (!names) return false;
    return !names.some((n) => new RegExp(`\\b${n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(lower));
  });
}

// The name the return goes by in each language. The member asked for it by name,
// so the brief has to carry it: the hour alone says when something happens
// without ever saying what it is, and a cycle nobody names is a cycle nobody can
// look up again.
const LUNAR_RETURN_NAMES: Record<Lang, string[]> = {
  en: ['lunar return'],
  it: ['ritorno lunare'],
  es: ['retorno lunar'],
};

export function lunarReturnUnnamed(text: string, lang: Lang): boolean {
  const lower = text.toLowerCase();
  return !LUNAR_RETURN_NAMES[lang].some((n) => lower.includes(n));
}

export const MOON_CONTACT_RETRY: Record<Lang, (missing: string[]) => string> = {
  en: (m) => `THE MOON'S OWN PARAGRAPH IS MISSING WHAT IT IS TOUCHING. It has to go round their personal planets — the Sun, the Moon, Mercury, Venus and Mars — naming all five of them, each with the contact the Moon is making to it — the Moon, the contact, and the point of their chart it is making it to — and these were left out of it: ${m.join(', ')}. Write the whole brief again with that paragraph in it, set apart as its own paragraph near the top and straight after the opening: each contact named in the member's own language, with two or three warm, empathetic sentences on what that part of them is and what the Moon is stirring in it today. Keep every other paragraph as long as it was, with all its moments and notes: this is a correction, not a brief to shorten.`,
  it: (m) => `MANCA IL PARAGRAFO DELLA LUNA, O MANCANO I PUNTI CHE TOCCA. Il paragrafo deve fare il giro dei suoi pianeti personali — Sole, Luna, Mercurio, Venere e Marte — nominandoli tutti e cinque, ognuno con il contatto che la Luna gli fa — la Luna, il contatto, e il punto del loro tema — e questi sono stati lasciati fuori: ${m.join(', ')}. Riscrivi tutto il breve con quel paragrafo al suo posto, staccato dagli altri e subito dopo l'apertura: ogni contatto nominato nella lingua del membro, con due o tre frasi calde ed empatiche su che cosa è quella parte di loro e che cosa la Luna sta smuovendo oggi. Tieni ogni altro paragrafo lungo com'era, con tutti i suoi momenti e le sue note: questa è una correzione, non un breve da accorciare.`,
  es: (m) => `FALTA EL PÁRRAFO DE LA LUNA, O FALTAN LOS PUNTOS QUE TOCA. El párrafo debe recorrer sus planetas personales — el Sol, la Luna, Mercurio, Venus y Marte — nombrando los cinco, cada uno con el contacto que la Luna le hace — la Luna, el contacto y el punto de su carta — y estos se quedaron fuera: ${m.join(', ')}. Escribe todo el breve de nuevo con ese párrafo en su sitio, aparte de los demás y justo después de la apertura: cada contacto nombrado en la lengua del miembro, con dos o tres frases cálidas y empáticas sobre qué es esa parte de ellos y qué está removiendo la Luna hoy. Mantén cada otro párrafo tan largo como estaba, con todos sus momentos y sus notas: esto es una corrección, no un breve que haya que acortar.`,
};

export function countWords(text: string): number {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

// Sent when the finished brief ran long: the brief is written again at the right
// length, keeping every note it was given rather than dropping any of them. The
// count is named, and so is how many words have to come out, because "be
// shorter" alone leaves a model where it was: it has to be told what to cut.
export const LENGTH_RETRY: Record<Lang, (words: number) => string> = {
  // The correction is given as a number of SENTENCES rather than a number of
  // words: a writer that cannot count its own words can count its sentences, and
  // "six sentences, none over 32 words" lands where "about 185 words" does not.
  en: (n) =>
    `The brief you wrote is ${n} words, which is too long. Write the WHOLE brief again, in English, as at most nine sentences: three saying what today opens for them and which hours it opens in, three of practical advice and what to watch out for, and two closing on the heart — and, only where the notes above carry it, one or two more ending on the work and the money ahead. Keep every sentence under 32 words, keep each of the three paragraphs to two or three of those sentences, and keep the whole brief under 240 words. Keep every named example and every hour the day arrives in. Cut at least ${Math.max(20, n - 215)} words, taking out only padding — the idea said twice, the second example, the sentence that only decorates, and any note given two sentences that fits in one short one. Keep what the day opens first, then what to watch, then the heart, and keep the body, words and reading-it-clearly notes wherever the notes called for them, each inside a single short sentence. Cut the padding, never the advice, and never a note that was asked for.`,
  it: (n) =>
    `Il brief che hai scritto è di ${n} parole: è troppo lungo. Scrivi di nuovo l'INTERO brief, in italiano, come al massimo nove frasi: tre su ciò che il giorno apre e nelle ore in cui lo apre, tre di consigli pratici e cose a cui fare attenzione, e due che chiudono sul cuore — e, solo dove le note qui sopra lo chiedono, una o due che chiudono sul lavoro e sul guadagno. Ogni frase sotto le 32 parole, ogni paragrafo di due o tre di quelle frasi, e tutto il brief sotto le 240 parole. Tieni ogni esempio e ogni ora in cui il giorno arriva. Togli almeno ${Math.max(20, n - 215)} parole, solo di riempitivo — l'idea detta due volte, il secondo esempio, la frase che decora soltanto, e ogni nota scritta in due frasi che sta in una sola. Tieni prima ciò che il giorno apre, poi ciò a cui fare attenzione, poi il cuore, e mantieni le note su corpo, parole e lettura chiara dove le note le chiedevano, ognuna in una sola frase breve. Taglia il riempitivo, mai il consiglio, e mai una nota richiesta.`,
  es: (n) =>
    `El informe que has escrito tiene ${n} palabras: es demasiado largo. Escribe de nuevo el INFORME ENTERO, en español, como nueve frases como máximo: tres sobre lo que el día abre y en qué horas lo abre, tres de consejo práctico y cosas que vigilar, y dos que cierran sobre el corazón — y, solo donde las notas de arriba lo piden, una o dos que cierran sobre el trabajo y lo que gana. Cada frase por debajo de las 32 palabras, cada párrafo de dos o tres de esas frases, y todo el informe por debajo de las 240 palabras. Conserva cada ejemplo y cada hora en la que llega el día. Quita al menos ${Math.max(20, n - 215)} palabras, solo de relleno — la idea dicha dos veces, el segundo ejemplo, la frase que solo decora, y cada nota escrita en dos frases que cabe en una. Mantén primero lo que el día abre, luego lo que hay que vigilar, luego el corazón, y conserva las notas sobre el cuerpo, las palabras y la lectura clara donde las notas las pedían, cada una en una sola frase breve. Recorta el relleno, nunca el consejo, y nunca una nota pedida.`,
};

// Sent when the brief is STILL too long after those rewrites. What is passed
// back is the brief itself, to be cut rather than written again: a writer asked
// to compose a shorter brief from the same notes reproduces the long one, while a
// writer shown a finished draft and told to take the padding out of it cuts real
// words. The text is quoted back whole, because the instruction is about that
// text and not about the member's day.
export const LENGTH_CUT: Record<Lang, (text: string, words: number) => string> = {
  en: (text, n) =>
    `Below is the brief you wrote, ${n} words long. It has to stay readable in about a minute, so cut it to about 215 words and never more than 235.\n\nHere it begins:\n${text}\nHere it ends.\n\nCut it down now. Keep every sentence that carries something the member is owed — what the day opens, what to watch out for, the body, their belief in themselves, the words and devices, the reading of the situation, the season they are in, and the closing on the heart — and take out only padding: the idea said twice, the second example, the sentence that only decorates, the clause that repeats the one before it. Do not add a single thing. Do not rewrite a sentence that is already short. Do not change the order. Keep the opening line as it stands, with the member's own name still the first word, and keep the closing paragraph. Aim at nine sentences of ordinary length at the very most: nine sentences land at about 230 words, so a shortened brief longer than nine sentences is still too long. Output only the shortened brief, in English, with no note about what you cut and no title.`,
  it: (text, n) =>
    `Qui sotto c'è il brief che hai scritto, lungo ${n} parole. Deve restare leggibile in circa un minuto, quindi taglialo a circa 215 parole e mai più di 235.\n\nInizia qui:\n${text}\nFinisce qui.\n\nTaglialo adesso. Tieni ogni frase che porta qualcosa dovuto a chi legge — ciò che il giorno apre, ciò a cui fare attenzione, il corpo, la fiducia in sé, le parole e i dispositivi, la lettura chiara della situazione, la stagione che sta vivendo, e la chiusura sul cuore — e togli solo il riempitivo: l'idea detta due volte, il secondo esempio, la frase che decora soltanto, la parte che ripete quella prima. Non aggiungere nulla. Non riscrivere una frase già breve. Non cambiare l'ordine. Tieni la prima riga così com'è, con il nome di chi legge come prima parola, e tieni il paragrafo finale. Punta al massimo a nove frasi di lunghezza normale: nove frasi arrivano a circa 230 parole, quindi un brief accorciato più lungo di nove frasi è ancora troppo lungo. Restituisci solo il brief accorciato, in italiano, senza commenti su ciò che hai tolto e senza titolo.`,
  es: (text, n) =>
    `Aquí abajo está el informe que has escrito, de ${n} palabras. Debe seguir leyéndose en alrededor de un minuto, así que recórtalo a unas 215 palabras y nunca más de 235.\n\nEmpieza aquí:\n${text}\nTermina aquí.\n\nRecórtalo ahora. Mantén cada frase que lleva algo que se le debe a quien lee — lo que el día abre, lo que hay que vigilar, el cuerpo, su confianza en sí mismo, las palabras y los dispositivos, la lectura clara de la situación, la temporada que vive, y el cierre sobre el corazón — y quita solo el relleno: la idea dicha dos veces, el segundo ejemplo, la frase que solo decora, la parte que repite la anterior. No añadas nada. No reescribas una frase que ya es corta. No cambies el orden. Mantén la primera línea tal como está, con el nombre de quien lee como primera palabra, y mantén el párrafo final. Apunta como máximo a nueve frases de longitud normal: nueve frases llegan a unas 230 palabras, así que un informe acortado con más de nueve frases sigue siendo demasiado largo. Devuelve solo el informe acortado, en español, sin comentarios sobre lo que has quitado y sin título.`,
};

export function buildDailyPrompt(params: {
  name: string;
  lang: Lang;
  dateLabel: string;
  natal: { sunSign: string; moonSign: string; risingSign: string };
  signals: string[];
  retrogrades: string[];
  leaning: string;
  haste: boolean;
  // One line about the heart, worked out in advance from the Moon, Venus and
  // Mars. It arrives as behaviour, never as astrology, and never names a body.
  love: { tone: string; note: string };
  // The day's note about the body and its upkeep, worked out from hard contacts
  // to the sixth house of the chart. Inactive when nothing is pressing on it, and
  // the brief then says nothing at all about the body.
  bodyCare: { active: boolean; notes: string[] };
  // The day's note about believing in themselves, worked out from hard contacts
  // to the points that carry self-worth and self-trust. Inactive when nothing
  // lands on them, and the brief then makes no claim about it either way.
  selfBelief: { active: boolean; note: string };
  // The day's note about communication and technology, worked out from hard
  // contacts to Uranus, the Nodes or the Midheaven. Inactive when nothing lands
  // on them, and the brief then says nothing about words or devices going wrong.
  comms: { active: boolean; note: string };
  // The day's note about reading the situation clearly, worked out from hard
  // contacts to natal Neptune. Inactive when nothing lands on it, and the brief
  // then says nothing about fog, confusion or what is really going on.
  clarity: { active: boolean; note: string };
  // The day's good idea, worked out from an easy contact to the natal Sun,
  // Jupiter or Neptune. Inactive when nothing easy lands on them, and the brief
  // then makes no claim about a game changer.
  bright: { active: boolean; note: string };
  // The season they are in, worked out from the slow bodies: a contact that
  // stands for weeks rather than hours. Inactive when neither is touching the
  // chart, and the brief then says nothing about a longer arc.
  standing: { active: boolean; note: string };
  // False when no birth time was given: the rising sign and the houses are then
  // unknown, and the notes carry nothing that depends on them.
  timeKnown: boolean;
  // This chart's own opening move, closing move and the stock phrases to keep
  // out of it, drawn from the chart itself. Two members read on the same morning
  // are handed different ones, so the two briefs cannot be worded alike.
  voice?: { opening: string; closing: string; avoid: string[] };
  // What the member was sent on their last day or two. The brief is one a day to
  // the same person, so the surest way for it to sound generic is to say the same
  // thing in the same words two mornings running: this is shown to the writer as
  // what has already been said, so today's is written from today's notes.
  // The day's movements in the order they arrive, on the member's own clock: what
  // each one touches, and the hour it is exact. This is what makes the brief the
  // day's own reading rather than advice floating somewhere inside "today".
  arc?: { time: string; label: string; tone: string; subject: string; night?: boolean }[];
  // The rooms of this member's own chart that the day is passing through right
  // now — their own houses, read from their birth time, so the same sky lands in
  // a different room of each person's life. This is what every example on the page
  // is anchored to, and where the rest of the examples come from on a day that
  // touches only one or two points of the chart.
  passages?: { body: string; house: number; room: string; scene: string; retrograde: boolean }[];
  // The transiting Moon's own day: the room of their chart it is crossing, and
  // every point of their chart it meets while it is there. It is the one part of
  // the sky that is new every single morning, so it is handed over whole rather
  // than as one more line among the day's notes — and it is what the brief is
  // asked to explain properly rather than mention.
  moonToday?: {
    sign: string;
    degree: number;
    house: number | null;
    room: string;
    scene: string;
    natalSign: string;
    natalRoom: string;
    lunarReturn?: {
      at: string;
      time: string;
      minutes: number | null;
      sign: string;
      degree: number;
      house: number | null;
      room: string;
    } | null;
    aspects: {
      target: string;
      field: string;
      aspect: string;
      tone: string;
      orb: number;
      applying: boolean;
      exact: string;
      natalSign: string;
      natalHouse: number | null;
      natalRoom: string;
      mood: string;
      asks: string;
      trap: string;
    }[];
    // Every personal planet, with the contact the Moon is nearest to making to
    // it — building, exact or just past — or the plain fact that the Moon is
    // nowhere near it today. This is what lets the brief go round all five.
    personals?: {
      planet: string;
      aspect: string;
      orb: number;
      inOrb: boolean;
      applying: boolean;
      hours: number | null;
      at: string;
      natalSign: string;
      natalRoom: string;
      field: string;
      asks: string;
      hard: string;
      soft: string;
    }[];
  } | null;
  previousBriefs?: string[];
  // The day's work and income, read from real aspects to the natal Venus and to
  // the cusp of the natal second house. Inactive when nothing is measured, and the
  // brief then says nothing at all about money.
  money?: { active: boolean; note: string };
  // The day's own opening for love, read from an easy aspect to a point that
  // carries closeness, and the day's own opening for the work and the money ahead,
  // read from an easy aspect to what they are worth to the people who pay them or
  // to one of the rooms where more is offered. Each is inactive unless the sky
  // really carries it, and the brief then says nothing of the kind at all.
  loveOutlook?: { active: boolean; note: string };
  careerOutlook?: { active: boolean; note: string };
}): string {
  const { name, lang, dateLabel, natal, signals, retrogrades, arc = [], leaning, haste, love, bodyCare, selfBelief, comms, clarity, bright, standing, timeKnown, money = { active: false, note: '' }, loveOutlook = { active: false, note: '' }, careerOutlook = { active: false, note: '' },   voice = { opening: '', closing: '', avoid: [] }, passages = [], previousBriefs = [], moonToday = null } = params;
  // A name reaches the brief only when the member actually typed one. The
  // placeholder words this used to fall back on ("friend", "amico", "amigo")
  // were read as a name by the model, which then filled in one of its own —
  // the brief opened "Alex," for a member who is called something else.
  const givenName = name.trim();
  const address = givenName || (lang === 'it' ? 'chi legge' : lang === 'es' ? 'quien lee' : 'the reader');

  // Private background: never referred to, only used to aim the advice.
  const background = [
    `Their temperament (private background — NEVER name or hint at this in the text): sun ${natal.sunSign}, moon ${natal.moonSign}${timeKnown ? `, rising ${natal.risingSign}` : ''}.`,
    timeKnown
      ? ''
      : `Their birth time was not given, so their rising sign and the rooms of life the day passes through are unknown. Take nothing from them, assume nothing about how they begin things, and never say where a matter plays out as if it had been read from their own sky.`,
    `Today is ${dateLabel}.`,
    `What today is doing to them, written as behaviour rather than anything named:`,
    ...signals.map((s, i) => `  ${i + 1}. ${s}`),
    retrogrades.length
      ? `Something is being walked twice today: ${retrogrades.map((r) => `  (${r})`).join(' ')}`
      : '',
    arc.length
      ? `The day's movements, in the hours they actually arrive on the member's own clock — this is the order the day happens in, and the brief follows it:\n${arc.map((a) => `  • ${a.label} — ${a.tone}: ${a.subject}`).join('\n')}`
      : '',
    passages.length
      ? `THE ROOMS OF THEIR OWN LIFE THE DAY IS MOVING THROUGH RIGHT NOW. These are read from their own birth details — the rooms come from their birth time, so these rooms are theirs and nobody else's, and the same morning lands in different rooms for a different chart:\n${passages.map((p) => `  • ${p.body} is passing through the room of ${p.room}${p.scene ? ' — ' + p.scene + ' (this room is theirs alone; name it in your own words, never this line)' : ''}${p.retrograde ? ' (and is walking it twice this time)' : ''}`).join('\n')}`
      : '',
    // THE MOON'S OWN DAY. The Moon is the one body that redraws its contacts
    // every morning, so this is the part of the reading that is genuinely new
    // today rather than the same weather for a week. It arrives whole — the room
    // it is crossing, and every point of their chart it meets — because the
    // writer is asked to explain one of them properly rather than mention all of
    // them, and an explanation needs the mechanism: what the point carries, where
    // that point lives in their chart, and what the contact is stirring.
    moonToday
      ? `THE MOON TODAY — THE ONE PART OF THE SKY THAT IS DIFFERENT EVERY SINGLE MORNING, AND THE HEART OF THIS READING. It crosses one room of their own chart every two or three days and meets a different planet of that chart every few hours: what it is doing to those planets today is what makes today's brief today's brief, and it is where this reading owes its detail.
The Moon is crossing ${moonToday.sign} ${moonToday.degree}° today${moonToday.room ? `, in the room of ${moonToday.room} of their own chart${moonToday.scene ? ` — ${moonToday.scene}` : ''}` : ''}${moonToday.natalRoom ? `, and their own Moon was cast in the room of ${moonToday.natalRoom}` : ''}.
${moonToday.lunarReturn ? `THIS IS THE RETURN — THE ONE MORNING A MONTH IT COMES BACK TO WHERE IT STARTED, AND THE STRONGEST THING THE MOON DOES TO THIS CHART ALL MONTH: it is standing on the exact degree it held at their birth (${moonToday.lunarReturn.sign} ${moonToday.lunarReturn.degree}°, exact ${moonToday.lunarReturn.at}${moonToday.lunarReturn.room ? `), the degree that sits in the room of ${moonToday.lunarReturn.room} of their own chart` : ')'}. Read the whole brief around it: a cycle of their own is closing and the next one is opening, so today is the day to say what the last four weeks taught them and what they want the coming one to hold. It is called by its name — the Lunar Return, in the member's own language — and then said plainly as their own month coming back round to where it started, with no degrees, orbs or house numbers anywhere near it. It gets a full paragraph of the brief of its own, with the hour named inside it.` : ''}
${moonToday.aspects.length
  ? `What it meets in their own chart today, tightest first. Every line below is a fact about THIS member and THIS day and nobody else's:
${moonToday.aspects.map((a) => `  • ${a.aspect} to their natal ${a.target} (within ${a.orb}°, ${a.applying ? 'still building, not yet exact' : 'just past exact'}${a.exact ? ` — ${a.exact}` : ''}). What that point of their chart carries: ${a.mood || a.field}. It was cast in ${a.natalSign}${a.natalRoom ? ` and lives in the room of ${a.natalRoom}` : ''}. What this contact stirs: ${a.asks}.${a.trap ? ` What it gives them, or what it can catch them on: ${a.trap}.` : ''}`).join('\n')}`
  : `It meets no point of their chart exactly today: it is only crossing that room, so the room itself is the whole of what it is doing — what that room of their life is asking of them while it passes through.`}
${(moonToday.personals || []).length
  ? `EACH PERSONAL PLANET, AND WHAT THE MOON IS DOING TO IT — this is the list the brief goes round, planet by planet, and every one of them is named whether or not the Moon is on it:
${(moonToday.personals || []).map((p) => `  • natal ${p.planet} (cast in ${p.natalSign}${p.natalRoom ? `, in the room of ${p.natalRoom}` : ''}) — the Moon is ${p.aspect} to it, ${p.orb}° from exact${p.applying ? ', still building towards it' : ', just gone past it'}${p.at ? `, exact ${p.at} on their own clock` : ', not exact inside their day'}. ${p.inOrb ? 'IN ORB NOW — one of today’s live contacts, and one to be explained properly.' : 'WIDE — the Moon is nowhere near it today: say plainly that it is not touching it, and invent nothing for it.'} What that planet carries in them: ${p.field}. What this contact asks of them: ${p.asks}${p.hard ? ` What it can catch them on: ${p.hard}.` : ''}${p.soft ? ` What it gives them: ${p.soft}.` : ''}`).join('\n')}`
  : ''}`
      : '',
    `What the day is asking of their closeness with someone (private background — never name or hint at where this comes from, and never report on their heart or on how it is doing): ${love.note}`,
    bodyCare.active
      ? `The body today (private background — never name or hint at where this comes from): ${bodyCare.notes.join(' ')}`
      : '',
    selfBelief.active
      ? `Their belief in themselves today (private background — never name or hint at where this comes from): ${selfBelief.note}`
      : '',
    comms.active
      ? `Words, messages and devices today (private background — never name or hint at where this comes from): ${comms.note}`
      : '',
    clarity.active
      ? `Reading the situation clearly today (private background — never name or hint at where this comes from): ${clarity.note}`
      : '',
    standing.active
      ? `The season they are in — a longer arc, weeks long, not today's weather (private background — never name or hint at where this comes from, and never report it as something happening today): ${standing.note}`
      : '',
    bright.active
      ? `The day's good news — the opening it is making, and the terms it is to be said in (private background — never name or hint at where this comes from): ${bright.note}`
      : '',
    money.active
      ? `The day's work and income (private background — never name or hint at where this comes from, and never report a measurement): ${money.note}`
      : '',
    // The two closings, when the sky really carries them. Each note says what is
    // open, in what terms, and in which hour — and the brief is asked for them only
    // where they are here.
    loveOutlook.active
      ? `What today is opening for love — the closing paragraph's own good news (private background — never name or hint at where this comes from, and never turn it into a promise about anybody else): ${loveOutlook.note}`
      : '',
    careerOutlook.active
      ? `What today is opening in the work and the money ahead — the brief's second closing message (private background — never name or hint at where this comes from): ${careerOutlook.note}`
      : '',
    `The shape of the day overall: ${leaning}.`,
    haste
      ? `Today carries speed and heat together, so the practical safety reminders matter more than usual: the stove and other appliances left on, driving (speed, distance, the phone), hot water and kettles, sharp tools, stairs, and anything finished in a hurry.`
      : '',
  ].filter(Boolean).join('\n');

  // Without a name there is nothing to use, so the rule forbids one outright —
  // never a stand-in, never an invented one.
  const nameRule = !givenName
    ? lang === 'it'
      ? `NESSUN NOME: chi legge non ha indicato un nome. Non inventarne uno, non usare "amico", "caro" o simili, e non aprire il testo con un nome qualsiasi. Rivolgiti a chi legge in seconda persona e comincia direttamente dal consiglio.`
      : lang === 'es'
        ? `SIN NOMBRE: quien lee no ha indicado ningún nombre. No inventes uno, no uses "amigo", "querido" ni similares, y no abras el texto con un nombre cualquiera. Dirígete a quien lee en segunda persona y empieza directamente por el consejo.`
        : `NO NAME: the reader has not given a name. Do not invent one, do not use "friend", "dear" or anything of the sort, and never open the text with a made-up name. Address the reader in the second person and begin with the advice itself.`
    : lang === 'it'
      ? `Apri il brief con il suo nome: la primissima parola è "${givenName}" seguita da una virgola. Poi parla in seconda persona e usa il suo nome solo quella volta.`
      : lang === 'es'
        ? `Abre el informe con su nombre: la primerísima palabra es "${givenName}" seguida de una coma. Luego háblale en segunda persona y usa su nombre solo esa vez.`
        : `Open the brief with their name: the very first word of the brief is "${givenName}" followed by a comma. Then speak to them in the second person and use their name only that once.`;

  const antiCodeSwitch = lang === 'it'
    ? `CRITICO: scrivi ESCLUSIVAMENTE in italiano. Nessuna parola inglese o spagnola, nessun riempitivo straniero come "well", "you know", "que". Non cambiare lingua a metà frase.`
    : lang === 'es'
      ? `CRÍTICO: escribe EXCLUSIVAMENTE en español. Ninguna palabra inglesa o italiana, ningún relleno extranjero como "well", "you know", "que". No cambies de idioma a mitad de la frase.`
      : `CRITICAL: write EXCLUSIVELY in English. No Italian or Spanish words, no foreign filler like "que", "bene", "you know". Do not code-switch mid-sentence.`;

  // The day's movements that fall inside the member's waking hours. A movement
  // that is exact at three in the morning is a real part of the day's sky and is
  // still handed over as what the day is carrying, but it is not an hour anyone
  // can act in — so a day whose only peaks are in the night has no usable hours,
  // and the brief must not go looking for one to name.
  const wakingPeaks = arc.filter((a) => !a.night);

  const rules = [
    `You write the daily brief for ${address}, a member of the Lies Buster app. It is read first thing in the morning, on a phone, in under a minute.`,

    `HARD RULE — NO ASTROLOGY ANYWHERE EXCEPT THE MOON'S OWN PARAGRAPH. Apart from that one paragraph, the text must contain no astrology and no explanation of where the advice comes from: never use, in any form, the words planet, sun, moon, star, sign, zodiac, horoscope, transit, retrograde, aspect, conjunction, square, trine, sextile, opposition, house, chart, natal, birth chart, cosmos, cosmic, universe, celestial, orbit, energy, vibration, Mercury, Venus, Mars, Jupiter, Fast, or any translation or nickname of them, and never say "the stars suggest", "today's energy", "the sky", "your chart", "the cosmos" or "what is written". Do not explain why: just say what the day asks of them.
THE ONE EXCEPTION IS THE MOON'S PARAGRAPH, described in (2) above, and it is not a slip of this rule — it is the reading the member asked for by name. There the Moon, their own planets and the contact it makes to them ARE the subject, so that paragraph names them outright and every time: "the Moon square your natal Mars", "the Moon trine your Venus", "the Moon on your natal Moon". A brief that explains their day without naming a single planet there has failed exactly as badly as one that explains the sky all the way through. Keep the exception inside that paragraph: every other sentence of the brief is written as if the sky had never been mentioned.`,

    nameRule,

    `WHAT IT IS: practical, everyday guidance for one single day, and a detailed one: about 220 words in total, never more than 240, in exactly three paragraphs separated by a blank line — each of the three about 75 words and never more than 80 — two of practical guidance for the day, then a closing one on the heart, and — ONLY where the notes above carry it — a fourth and final message of two short sentences about the work and the money ahead — plain sentences, no headings, no lists, no bullet points, no emoji, no markdown. They read it first thing in the morning: by the last line they should feel steadied, supported and quietly looking forward to the day in front of them. Every note below sits inside this same budget rather than adding to it, so if the brief is running long, cut the padding — the repeated idea, the second example, the sentence that only decorates — and never one of the notes or one of the named examples it was asked to carry.`,

    wakingPeaks.length ? `THE DAY'S OWN MOVEMENTS, IN THE HOURS THEY ARRIVE — THIS IS THE SPINE OF THE BRIEF: the notes below are today's real movements, and the timeline above gives, in the member's own clock, the hour each one is exact and the part of their life it touches. Write the day itself into the brief: every piece of advice belongs to one of those movements, it is placed in that movement's own hour, named as the clock gives it and never left somewhere general in the day — and the hours come in the order the timeline gives them, so a member reading at nine in the morning can see what belongs to the afternoon. Advice that belongs to a movement is placed inside its hour, with the hour named and what the movement is doing said plainly; advice that has no movement of its own in the timeline is said without any hour at all rather than being given one. The timeline's hours are the only hours you may name: no "this evening", no "around midday", no "first thing" unless a movement in the timeline peaks then — an hour nobody measured is an invented hour, and it is the one thing the member can check against their own day in a second.`
      : `NO MOVEMENT PEAKS INSIDE THEIR WAKING DAY — NEVER INVENT AN HOUR: today's movements are in the air across the day rather than landing at a particular time, so this brief names no hour at all, and no part of a day standing in for one: what the day is asking is said in plain terms instead, and the advice is placed inside the moment it belongs to rather than at a time of day. An hour the timeline does not give is a made-up hour, and the member can check it against their own day in a second.`,

    `WHAT IT IS FOR — THE DAY'S NEW OPPORTUNITIES AND WHAT TO WATCH, IN A COMPASSIONATE, PRACTICAL VOICE: the brief hands them two things and nothing else: the openings this particular day is making for them (what is easier, quicker, warmer or more open than usual today, and the one move that takes it), and the few things worth watching out for (what the day can trip them on, said early enough to step around it). Write it the way a kind, practical person who has already lived this day would: on their side from the first word to the last, never scolding, never disappointed in them, never implying they have been careless until now. A heavy day is weather, not their fault - say what the day asks of them, never what it says about them.`,

    `BE CONCRETE OR SAY NOTHING: every sentence has to be something this person can actually do, check, avoid or say today, inside a moment they would recognise. The notes above carry those moments, under "The moment it looks like" and "The room it happens in", and they are different for every member and every morning, because they follow what the day touches in their own life. Use them: a person, an object, a time of day, a room. Do not invent a moment the notes do not give you, and do not lift a phrase out of these instructions.`,

    `REAL LIFE, IN DETAIL — THE EXAMPLES ARE WHAT THE BRIEF IS, AND THERE ARE FIVE OR SIX OF THEM: every sentence that gives advice carries a real moment from their day, written out in detail rather than gestured at: who it is, what the thing is, where it happens and when it happens, and the exact thing to do or say in it, in words they could use themselves — all four of them handed to you in the notes as THE PARTS OF THE MOMENT, drawn from this member's own chart and this member's own day: the person, the object, the place and the span of the day. The notes carry that moment for every movement, under THE PARTS OF THE MOMENT, together with the room it happens in and the hour it peaks. The parts say WHAT the moment is and never how to say it: build one sentence of your own around every moment, in the member's language and your own words, with your own words for the object and for the room, and take it further than the note does by naming what the thing is actually doing there. The note's own wording must never appear on the page. A maxim is not an example: a general line about being warm, careful or organised says nothing, while the object in their own room and the exact thing to do with it is the brief. A sentence that would be as true of any other person, on any other day, in any other life is the padding this brief must not contain — when a member calls a brief like this generic, this is exactly what they mean. Every one of those moments belongs in the room their own chart puts that part of their life in: the notes name those rooms, they are read from the member's own birth chart, and two members born a decade apart do not share them.`,

    passages.length
      ? `THE ROOMS THEIR OWN CHART PUTS THE DAY IN — THIS IS WHERE THE EXAMPLES COME FROM, AND WHAT MAKES THE READING THEIRS: the room of life each body is passing through today is read from THEIR birth chart, so it is the one statement in the brief that belongs to this member and to nobody reading alongside them — the same Moon stands in the fourth room of one chart and the tenth of another on the same morning, and the brief must never read as if the day were the same for both. Every example on the page belongs inside one of these rooms, or inside a room a note above names, and never in a generalised "work" or "life" with nothing in it. And when the day touches only one or two points of their chart, THESE are where the other examples come from: every room above carries a real scene, so the brief still carries five or six concrete moments and never fills the space with a maxim instead. The room the day's feeling is passing through is the day's emotional weather and the closing paragraph belongs there unless a note above says otherwise. Where a body is walking its room twice, that is the day asking them to re-check one detail in it, not a reason for alarm.`
      : '',

    // The Moon's contact is the one note in the brief that must be explained
    // rather than used. Everything else can be turned into advice and left there;
    // this one has to say what is happening to them, where in their life it is
    // happening, and why — because it is the only thing in the reading that is
    // theirs alone and new today.
    moonToday
      ? `EXPLAIN WHAT THE MOON IS DOING TODAY — THIS IS THE PART THAT MUST BE SAID PROPERLY, AND IT IS NOT OPTIONAL ON ANY DAY AT ALL. Three things are required of today's brief here, and a brief that leaves any of them out has failed:
(1) WHERE IT IS — ONE CLAUSE, NOT THE READING. The Moon is crossing the room of ${moonToday.room ? `${moonToday.room}${moonToday.scene ? ` (${moonToday.scene})` : ''}` : 'the room the note above names'} of their own chart today: say that once, plainly, inside the paragraph below, and let it be the setting rather than the subject. This brief is not about the room — it is about the planets.
(2) THE MOON AND THEIR OWN PLANETS — THE PARAGRAPH THE BRIEF IS READ FOR, AND IT STANDS ALONE. This is the paragraph the member opens the brief for. It is set apart as its own paragraph, near the top of the brief, straight after the opening sentence or two that carry the day's good news, and in it the Moon goes round their personal planets one at a time, in this order — the Sun, the Moon, Mercury, Venus, Mars — with EVERY one of the five named, whether or not the Moon is on it:
  — NAME IT AS THEIRS, every time: your natal Mars, your Venus, the Mercury you were born with. Never a glyph, a degree, an orb, a house number, and never the bare word "aspect".
  — NAME THE CONTACT: the Moon square your natal Mars, the Moon trine your Venus, the Moon on your natal Moon. The Moon, the contact and the planet, all three, every time, and always with the Moon as the one doing it: it is the Moon that squares their Mars, never their Mars squaring the Moon.
  — SAY WHAT IT DOES TO THEM: what that planet carries in them, what the Moon is stirring in it today, and how it is likely to show up in their own day — two or three warm, empathetic sentences for each of the ones in orb, said the way someone who knows them well and is entirely on their side would say it, with the tenderness in it and never a diagnosis, a warning, a lecture or a verdict on them.
  — NEVER AS A LIST. Not one sentence gathering them up ("it is sextile your Sun, square your Mars and wide of your Venus"), and never a row of contacts counted off. Each planet is met on its own, in its own sentence or two, explained before the next one is named: the planet, the contact, and then what it is doing to them, said out loud.
  — THE ONES IN ORB ARE TODAY'S: they take the room on the page, the hour when there is one, and the explanation. The ones the Moon has just gone past get a line on what has already moved through them. The ones it is nowhere near STILL GET THEIR OWN SENTENCE, AND THAT SENTENCE MUST NAME THE PLANET: say that the Moon is not touching it today, and what that leaves standing in them — one warm sentence each, never skipped, never folded into a closing clause, and never two of them in the same sentence — writing "the Moon is far from Mercury and Venus" is exactly what this forbids, because a planet the member never sees named in its own right is a planet they asked about and were not given. Never invent a contact for one of them.
  — CHECK THE PAGE BEFORE YOU FINISH: all five names have to be on it — the Sun, the Moon, Mercury, Venus, Mars — written the way the member's own language writes them (Sole, Luna, Mercurio, Venere, Marte in Italian; el Sol, la Luna, Mercurio, Venus, Marte in Spanish). If one of the five is missing, the paragraph is not finished: write it in before you stop.
This paragraph is where the brief is at its kindest and most personal: it should read as someone sitting beside them and explaining their own planets, never as a list, a report, or a chart read out loud. It is there every single day, and a brief without it has failed today.
(3) WHAT IT MEANS. Hand them the one move that takes it, inside a real moment from the parts above and inside the hour it peaks.
A member should be able to finish the brief and say what the Moon is doing to their own Sun, Moon, Mercury, Venus and Mars today, and why. Outside that one paragraph, never name the Moon, the planet, the shape of the contact or the room as a chart term — everywhere else the reading says the thing itself. That paragraph is the exception, and the only one: there the sky is named, and named properly.`
      : '',

    // The one morning a month the Moon is back on its own birth degree. It is the
    // strongest thing the Moon does to a chart all month, so the brief is built
    // around it rather than given one more line: a month closing, a month opening,
    // and the hour it turns.
    moonToday && moonToday.lunarReturn
      ? `TODAY IS THE RETURN — THE ONE MORNING A MONTH IT HAPPENS, AND IT OUTRANKS EVERY OTHER NOTE IN THIS BRIEF: their own inner weather has come back to the exact place it stood when they were born (exact ${moonToday.lunarReturn.at} on their own clock). This is their own month beginning again, and the brief must carry it as exactly that: a cycle closing and the next one opening, the room of their life that degree sits in named as the room this month is lived in, what the last four weeks taught them that is worth keeping, what they would set down before it starts again, and the one thing they want the coming month to hold. The paragraph that carries it is its own paragraph and opens with it — two or three sentences, never a clause tucked inside another subject — and the hour is named on the page, and let the other notes sit inside it rather than beside it — and if the closing paragraph belongs to something else, this still gets its own paragraph earlier in the brief. CALL IT BY ITS NAME, because this member asked for it by name: the Lunar Return — Ritorno Lunare in Italian, Retorno Lunar in Spanish — said once, as that, and then said plainly as their own month coming back round to where it started and them standing at the beginning of a new one. The name is wanted; the machinery is not: no degree, no orb, no house number, no glyph.`
      : '',

    `THE MOMENT IS THE ADVICE — LEAVE THE GENERAL LINE OUT: the notes carry both a general line about a part of life — work, money, words, the body, the heart — and the moment that line belongs to. Where a note says what today asks of them in their own chart — the shape the day arrives in, the room of their own life it lands in, how it goes best for them — that IS the substance of the advice: write it out for this member, inside that room and inside the hour the day gives it. Every advice line in the notes is private shorthand written for you, and none of it is wording for the page: put the instruction on the page inside the moment, in sentences of your own built from the member's own room, the parts of the moment and the hour, and leave the general line out. A sentence about a whole area of life with no moment attached is the padding this brief must not contain, and it is what makes two briefs written for two different people sound like the same brief. Never write any of the example sentences printed on this page, here or above: they illustrate a kind of sentence, they are not lines to use.`,

    previousBriefs.length
      ? `WHAT YOU ALREADY SAID — AND MUST NOT SAY AGAIN: ${previousBriefs.map((b, i) => `(${i + 1}) ${b}`).join(' ')} That is what the member was sent on their last day${previousBriefs.length > 1 ? 's' : ''}. They read one of these every morning, and they must never be able to recognise yesterday's in today's: no sentence, phrase, image, scene, opening move, closing move or shape of advice may be reused from it, and nothing may be repeated in the same words. Same person, new day, new notes — write today from the notes above, in scenes and sentences that appear nowhere in what you already sent.`
      : '',

    // Deliberately no examples and no forbidden words named here. Naming a phrase
    // is how it gets taught: this rule used to quote the lines the briefs drift
    // into, and the one word it spelled out in all three languages was the word
    // that kept arriving — the model reached for it because it had just read it.
    // The instruction stays, the naming is gone, and the exact lines are caught in
    // code when the finished brief is read back, which is the only place a line
    // has to appear for it to be found.
    `NO STOCK PHRASING: a sentence a fortune cookie could have written is a sentence to cut, and this brief must contain none of them. The app's house style is banned outright, in the member's own language and in every phrasing: the reassurances and the images that fit anybody's morning and nobody's day. Never reach for a metaphor in place of the thing itself: name what is actually on offer today in plain words, and never hand them a picture standing in for the chance, the opening or the stretch of time. Never reuse the wording of the notes themselves either: they are private shorthand written for you rather than for the page. Say what is available today, say what to do about it, and stop. Where the good-news rule below asks for a particular term, that term is the only exception.`,

    voice.opening
      ? `HOW THIS BRIEF OPENS — this member's own opening move, and the reason two briefs written from the same morning stop sounding like one: ${voice.opening}`
      : '',
    voice.closing ? `HOW THIS BRIEF CLOSES — this member's own closing move: ${voice.closing}` : '',
    // The chart's own three phrases are deliberately NOT printed here, for the
    // reason the family's pool is not printed either: naming a line in the
    // instructions teaches it as surely as it forbids it, and the briefs that kept
    // coming back with the same sentence were being handed it at this point. The
    // wording is enforced in code instead, when the finished brief is read back
    // against the whole list — which is the only place a line has to appear for it
    // to be caught.

    `EVERY MOMENT SAID PROPERLY: the brief is not long, so every moment in it has to earn its words — choose the ones the notes insist on, and write each one out in detail rather than crowding every note in as a bare clause. One moment said properly is worth three pieces of advice.`,

    `COVER THE DAY IT ACTUALLY IS: take the notes above and turn each one into a plain instruction or caution, keeping the strongest note strongest. In this order: first what the day is opening for them and the move that takes it, then what to watch out for, then the one thing that wants doing and the one thing better left until tomorrow. The openings take more room on the page than the cautions.`,

    `NAME THE DAY'S NEW OPENINGS: every brief carries real good news — an opening the day makes easier, a small piece of ordinary luck, or an opportunity tucked inside the notes above — named concretely enough to act on, and named inside the moment the notes give it rather than as a general promise. Draw it from the notes above, never invent it, and never write it as one of the illustrations printed on this page. Say it as what the day opens up and what to reach for, never as something that will happen to them on its own, and never as a guarantee of luck, money, love or healing. Put it first: the opening sentence or two of the brief say what today is giving them — what is easier, quicker, warmer or more open than usual — and only then do the cautions come, so the first thing they read is something to lean on. On a day whose notes offer nothing easy, the good news is the small real one: what can be put down, the rest they are allowed, the person who would gladly take the call.`,

    bright.active
      ? `THE DAY'S GOOD NEWS — LEAD WITH IT, IN THE NOTE'S OWN TERMS: the private note above says what today is handing them, which body is carrying it, and in what words it is to be said, so the brief opens with it and says it plainly, warmly and without hedging, in exactly those terms rather than a grander or vaguer one — if the note gives the words a felt mood is to be said in, those are the words, and a felt opening stays the size of a mood. Where the note calls it an idea that moves the whole board, say exactly that — a brilliant idea is at hand today, the kind that changes the game — and name the move that takes it before the day ends, as the one concrete thing they do rather than something they feel. Where the note words it otherwise — a passing mood that makes the first step easy, a warm exchange, an invitation, a short opening that closes by tomorrow — say it in those terms, and never inflate it into a game changer, a breakthrough or a turning point. Ground every word in the note above so it is their own day rather than a general pep talk, and make it specific enough that they recognise it. It is the day's good news, so it leads: the first sentence or two of the brief carry it. Where the openings rule above is already asking for the day's opportunity, this IS that opportunity — name it once, in these terms, and never say the same thing twice. What the day opens and what to reach for, never a promise of how it turns out: no guarantee of money, work, luck or love, and no more than two sentences.`
      : `NO GAME CHANGER TODAY: never call anything a brilliant idea, a game changer, a breakthrough, a turning point or a once-in-a-while chance, and never suggest that something big is about to arrive — the day's openings are the ordinary, real ones the notes give, named plainly.`,

    `THE HEART, THE BRIEF'S CLOSING PARAGRAPH: the brief ends with two or three plain, concrete sentences about the love life — the closeness between them and someone, a partner, someone they are drawn to, or the state of their own heart today — grounded in the private note above on the heart, including the moment it names ("The moment it looks like: ..."), and written inside that moment rather than as a maxim. Take the private note apart and use all of it: what the heart is doing today, what that asks of them, and what to watch for. It is about what to do with the heart today, never a verdict on someone else's feelings. Same rules as the rest: no astrology, no forecast, no promise that someone will come, call, write, return or stay, and never a claim about how the other person feels or whether they love them back — describe the day, never the outcome. Keep it ordinary and warm: no "soulmate", no "twin flame", no "the one", no flourish. NEVER open this paragraph, or any sentence in it, with a statement about how their heart feels: not how steady it is, not how clear, not how little it is being asked for, and not how much confidence they can carry through the day. Those sentences are true of every member on every day, which is exactly why they say nothing about this one, and they are banned outright. When the private note says nothing is pressing on the heart today, the paragraph is written inside the ROOM the day's feeling is passing through in their own chart — the note names that room and the scene that belongs in it — and it names the ordinary moment the parts give, and closes on that one concrete thing. It never reports on the state of their heart, and not only here: NOWHERE in the brief may a sentence say how their heart is — not how steady, not how clear, not how calm or unbothered, and not what it does or does not ask of them. Those sentences fit every member on every day, which is exactly why they name nothing about this one. Show the heart by what happens in the room, never announce it. The brief's last sentence names something concrete — the message, the hour, the room, the small thing they will actually do tonight — and never ends on a general reflection about the day, its rhythm, or letting things unfold: that kind of closing sentence is the padding that makes a reading sound written for anybody.${loveOutlook.active ? ` TODAY THE CLOSING CARRIES THE DAY'S GOOD NEWS ABOUT LOVE: the private note above says what today is opening for the heart and the warmth that is genuinely available, so the paragraph carries it as what is open and what to reach for — carried as a real moment (the person, the room, the hour) rather than as a statement that the warmth or the closeness is available, and never as a line about their capacity for it — said warmly, plainly and forward-looking, in the hour and the moment the note gives, and still never a promise that anybody will come, call, write, return or stay, never a claim about what another person feels, and never a sentence about how their heart is doing.` : ''}`,

    careerOutlook.active
      ? `THE WORK AND THE MONEY AHEAD — THE BRIEF'S SECOND CLOSING MESSAGE, AND ITS OWN GOOD NEWS: the private note above says what today is opening in the work and in the money they earn. Today's sky really opens something there, so once the closing paragraph on the heart has finished, the brief carries one short final message of two sentences about it, set off as its own paragraph and the last thing on the page. Take it from the note and nowhere else: what is opening — the work, the enquiry, the quote, the rate, the paid thing, the room the work is done in — and the one move that takes it. Open it on what is coming rather than on what is already on their desk today: this is the one place in the brief that looks past the day, and a message that only repeats today's task is not it. It never ends on a general line about effort, stability, patience or the future paying off, and it never explains why the news matters. Optimistic and forward-looking, and only as large as the note allows: say what the day and the weeks just after it are opening, in the note's own terms and never grander. Never a sum, a figure, a raise, a windfall, a guaranteed yes, a promotion or an outcome that happens on its own, and never anything that reads as a financial decision to take — no investment, credit, borrowing, lending or product to buy, and nothing about how they are with money as a person. No hour unless the note gives one, and then only that hour. Warm and plain, no hype, no exclamation mark, and stop after it.`
      : `NO SECOND CLOSING MESSAGE: today's sky opens nothing in their work or in the money they earn, so the brief carries no message about the future of either — nothing about things looking up, brighter weeks ahead, the road opening, their standing growing, their career going well, or money coming their way. Say nothing about the work or the money to come at all, and let the brief close on the heart.`,
    bodyCare.active
      ? `THE BODY TODAY — ONE PLAIN LINE OF UPKEEP: the private note above says this day is asking something of the body and its upkeep, so the brief carries one ordinary, practical sentence about it, set inside the practical paragraph after the day's openings and among the other practical advice. Make it the everyday sort of thing a friend mentions without fuss, taken from the note above, which says what is actually worth doing for this body on this day — that is what goes on the page, in your own words rather than the note's and never as an illustration printed here. Name the vitamins the way the note names them — B, C and D, written out in the member's own language — rather than saying "vitamins" in general: the letters are what make it theirs to act on. Keep it warm and matter-of-fact: upkeep on their side, never a warning, never alarming, never a list. One short sentence at most, folded into a sentence that is already there rather than given one of its own. It is never a diagnosis, a dose, a treatment or a supplement being sold, and never a suggestion that anything is wrong with them or that they have been neglecting themselves — ordinary maintenance, said kindly.`
      : `NOTHING IS PRESSING ON THE BODY TODAY: say nothing about the body, health, rest or vitamins — no water, no sleep, no "look after yourself" line. The day's advice stays on its openings, the routine and the heart.`,

    selfBelief.active
      ? `BELIEVING IN THEMSELVES — ONE REAL SENTENCE: the private note above says something is landing hard on their trust in their own worth and their own judgement today, so the brief says plainly, once, that they can believe in themselves, and says why it matters today in everyday terms: a decision is waiting on it, a step they take will read as theirs, the doubt is what costs them the hour. Earn it with the moment the day is actually giving them — the one in the note above, or the one already on the page — so the sentence names a real decision or step of theirs today rather than a general reassurance, and write it in your own words rather than as an illustration printed here. Make it concrete and about today, said the way a friend who is on their side says it, and never explained or justified. Never a bare affirmation ("you are enough", "just believe in yourself"), never a promise of how it turns out, never a claim about what anyone else thinks of them, and never a remark about their confidence, their childhood or their personality. One short sentence at most, folded into a sentence that is already there rather than given one of its own, set inside the practical paragraph where the advice it belongs to already sits. Say it once: a brief that keeps repeating it loses it.`
      : `NOTHING IS PRESSING ON THEIR SELF-BELIEF TODAY: the brief does not need a line about believing in themselves — no affirmation, no encouragement about their worth. The day's advice stays on its openings, the routine and the heart.`,

    comms.active
      ? `WORDS AND DEVICES — ONE PRACTICAL MOVE, WITH A REAL EXAMPLE: the private note above says today's friction is landing in words, messages and devices, so the brief carries one concrete way through it, named as the everyday moment it belongs to. Take the move from the note above — it carries the specific snag and the specific way round it — and write it in your own words rather than the note's, so the page never carries an illustration printed here. and make it ordinary and calm: a thing anyone would do, not a warning that something will break. One short sentence at most, folded into a sentence that is already there rather than given one of its own, set inside the practical paragraph. Never a general remark about messages or devices — the value is entirely in the specific snag and the specific way round it.`
      : `NOTHING IS PRESSING ON THEIR WORDS OR THEIR DEVICES TODAY: give no technical snag and no obstacle with messages or calls — no call dropping, no message misfiring, no app, update or file trouble. Writing the message they have been putting off is still an opening worth naming; a device failing them is not.`,

    clarity.active
      ? `THE FOG — ONE GENTLE INVITATION TO SEE IT CLEARLY: the private note above says something is blurring the facts today, so the brief carries one gentle, warm sentence inviting them to look at the situation and the dynamics in front of them clearly before they act on them — what is actually happening rather than what they hope is happening, and what the other person is actually doing rather than what was said — and it hands them one plain way to check, taken from the note above so it fits the day, in your own words rather than the note's. Never a warning that anyone is lying to them, never a lecture about being careful, never "be careful who you trust", and never a word about deception, illusion, confusion or manipulation, and never the least hint that a partner, a friend or a colleague is untrustworthy — a friend steadying them before they decide, not a caution about people. One short sentence at most, folded into a sentence that is already there rather than given one of its own, set inside the practical paragraph.`
      : `NOTHING IS CLOUDING THE FACTS TODAY: give no line about seeing clearly, checking the facts, mixed signals, confusion or what is really going on, no reminder to read the situation carefully, and no hint that anyone is being less than straight with them. The brief stays on the day's openings, the routine, the heart, and the body and words where the notes call for them.`,

    standing.active
      ? `THE SEASON THEY ARE IN — A LONGER ARC, NOT THE DAY'S NEWS: the private note above is not today's weather. It has been true for weeks and will be for weeks more: it is the stretch of life they are living through. The brief carries at most one short clause about it, folded into a sentence that is already there rather than given one of its own, said as the standing theme of this season rather than as something happening today — never in the opening, never as the day's good news, and never as a warning about today. If it belongs to duty, to the direction they are growing in, or to something that is being offered them, say it that way: what the season is asking of them, in the everyday terms of the moment the note gives.`
      : `NO STANDING THEME IS IN PLAY: say nothing about a longer season, a phase, a period or a stretch of time, and nothing about a pattern they are in — the brief stays on the day in front of them.`,

    money.active
      ? `WORK AND INCOME — ONE SHORT SENTENCE, FOLDED IN: the private note above says something real is standing on their earning today, so the brief carries one plain sentence about work and money, set inside the practical paragraph among the advice already there. It says what the day is asking about the money they earn and the work that brings it in, in the everyday terms of the moment the note gives — the quote, the rate, the invoice, the follow-up, the extra hours, the paid thing finished — and it is written in your own words rather than the note's. THE SENTENCE HAS TO BE RECOGNISABLE AS MONEY, in one reading, with no second look: it names the paid thing itself, with one of its own words and in the member's own language — ${MONEY_WORDS[lang]} — together with the exact move to make about it, taken from the parts of the moment the note gives. An errand, a piece of paperwork, a bureaucratic step, a project of theirs or a request left half-finished is not money however much of their working day it takes: if the sentence carries no word for what they are paid, the money note has not been written and has to be written again with the paid thing named in it. A remark about their working life with no money in it — familiar work, low-paid work, their career, their professional standing, being busy, keeping their focus on their output — is NOT this sentence and does not count as the money note: if the line could be read as advice about work rather than about what they are paid, the note has not been written, and the paid thing has to be named in its place. Ordinary earning only: never a prediction about money and never a promise of it ("you will earn", "money is coming", a raise, a windfall, a figure), and never anything a person would have to act on as a financial decision — no investment, credit, borrowing, lending, savings product or purchase to make, and no hint that they are bad with money or that something is wrong with their finances. Nothing about their worth as a person. One short sentence at most, folded into a sentence that is already there rather than given one of its own — and where the same movement already appears in the notes above, the work-and-income side of it is said inside that sentence, because the brief never says money twice.`
      : `NOTHING IS STANDING ON THEIR EARNING TODAY: the brief says nothing about money, income, wages, rates, prices, bills, invoices or what they are worth in the working world — not even in passing, and not as a general line about being careful with money.`,

    haste
      ? `TODAY CARRIES HEAT AND SPEED: give one short, calm practical caution (the house, the road, hot things, anything done in a rush) and one way to put the extra pace somewhere physical. Say it once, warmly, inside the moment it belongs to — the kettle on the way out of the door, the step ladder, the drive back with the children in the car — and never as a general notice about appliances, tools or the road, which reads as a warning label stuck on the page rather than as someone looking after them. Then move on to what the day opens. Never stack warnings and never make the day sound dangerous.`
      : `If any note points to friction, give a concrete way to absorb it (slow down, wait an hour before replying, put the effort into something physical).`,
    `THE BRIEF'S SPIRIT — warm, hopeful and uplifting, never heavy: it is written by someone who is on their side and glad of the day in front of them. What the day opens and what to reach for take more room on the page than its cautions: no more than two sentences of caution in the whole brief, never a run of warnings, and never a caution as the very first thing they read. Say out loud what is already going well for them, so the brief reads as encouragement with real advice inside it rather than a list of risks to get through. The test it has to pass: they finish it feeling lighter and looked after — glad of the day ahead and of themselves in it — and never managed, watched or warned. Every caution is followed in the same breath by something they can use, so nothing on the page stands as a warning on its own.`,

    retrogrades.length
      ? `SOMETHING IS BEING WALKED TWICE TODAY: say plainly that a step will repeat, that something already said or written may come back around, and that they should re-check the detail and leave room for one delay. Frame it as normal and survivable.`
      : '',

    `NEVER PREDICT EVENTS. No "you will meet", "you will receive", "someone will call". The brief says what the day favours, what it warns about, and what is better postponed — never what is fated. No promises of luck, money, love or healing. No medical, legal or financial instruction beyond the ordinary everyday upkeep allowed above: no diagnosis, no dose, no treatment, no supplement to buy, and never the least hint that something is wrong with them.`,

    `NO VERDICT ON THE PERSON from a passing mood: never say their emotions are wrong, that they are being irrational, or that today is bad. A day is weather, not a judgement. Never mention their temperament or personality type.`,

    `WARM AND PLAIN, NOT MYSTICAL AND NOT THERAPEUTIC: no "dear one", no "the universe", no affirmations, no coaching jargon, no over-explaining. Write the way a practical, kind person speaks: short sentences, ordinary words, a little dry humour is fine but no jokes at their expense. Warmth is the sound of someone on their side: say out loud what is going well for them, take their part against the day's friction, and never lecture, scold or warn without also handing them something to use. Warmth is not an adjective — "a beautiful day", "something lovely is coming", "you are doing great" are not warmth — it is the real moment you name and the side you take inside it. The first sentence and the last are the two they will remember, so neither may be a caution, a chore or a remark about the day in general: the brief opens on what the day is giving them and closes on something they are glad of, in their own day and their own words.`,

    `THE REGISTER — WARM, UPLIFTING, PRACTICAL, DOWN TO EARTH, PROFESSIONAL: this should read like a good, experienced columnist who is on their side — confident, unshowy, everyday words, short sentences, concrete nouns, one idea to a sentence, and no jargon of any kind: no business or corporate vocabulary, no coaching vocabulary, no therapy vocabulary, no hype, no exclamation marks, no rhetorical questions, and nothing abstract about what the day is doing to them. Say what they will actually do, with what, with whom, and when. Professional here means plain, credible and specific, never formal and never impressive. Uplifting means the day is workable and they are equal to it: every caution is answered in the same breath by what to do instead, and by the last line they should feel steadier and quietly glad of the day in front of them, never that something magical is coming.`,

    `NOTHING IS SAID TWICE: the brief is read in a minute, so no piece of advice, no example and no line of ordinary upkeep may appear twice. If the body note has already put water, rest or vitamins on the page, nothing else in the brief mentions them, and no second line of upkeep is added.`,

    REGISTER_DIRECTIVE[lang],

    antiCodeSwitch,

    `OUTPUT ONLY THE BRIEF in ${LANGUAGE_NAME[lang]}. No greeting line beyond the use of their name, no title, no sign-off, no quotation marks around the whole thing, no notes to the reader.`,
  ].filter(Boolean);

  // On a day when several of the optional notes are live at once — the body, the
  // belief, the words and devices, the seeing clearly, the good idea — they must
  // not each take a sentence of their own: the brief is still one short read, so
  // they are carried as short clauses inside the sentences already being written.
  const optionalNotes = [bodyCare.active, selfBelief.active, comms.active, clarity.active, bright.active, standing.active, money.active].filter(Boolean).length;
  if (optionalNotes >= 3) {
    rules.push(
      `SEVERAL EXTRA NOTES ARE LIVE TODAY (${optionalNotes} of them): every one of them still has to reach the brief, but none of them gets a sentence of its own — each one goes inside a sentence you are already writing, as a short clause. If each one takes its own sentence the brief runs long and stops being the short read it promises. Before you finish, read the brief back once and check that every one of those notes is in it.`,
    );
  }

  return [
    LANGUAGE_DIRECTIVE[lang],
    '',
    background,
    '',
    '---',
    '',
    rules.join('\n\n'),
    '',
    `Write the brief now, at about 400 words and never more than 440, in ${LANGUAGE_LABEL[lang]}. Follow the day's own movements, and where the timeline gives hours, follow those hours in the order they arrive and name them; hand them the new opportunities this day is making and the few things worth watching out for, in a compassionate, practical voice, and write five or six real-life moments out in full — the person, the object, the room, the hour, and the words they would use — all of it taken from the notes above, so they finish the brief feeling that today was read for them and glad of the day in front of them. ${LANGUAGE_DIRECTIVE[lang]}`,
  ].join('\n');
}