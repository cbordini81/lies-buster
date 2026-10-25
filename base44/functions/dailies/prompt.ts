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

type Lang = 'en' | 'it' | 'es';

const LANGUAGE_NAME: Record<Lang, string> = { en: 'English', it: 'Italian', es: 'Spanish' };
const LANGUAGE_LABEL: Record<Lang, string> = { en: 'ENGLISH', it: 'ITALIAN', es: 'SPANISH' };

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
}): string {
  const { name, lang, dateLabel, natal, signals, retrogrades, leaning, haste, love } = params;
  // A name reaches the brief only when the member actually typed one. The
  // placeholder words this used to fall back on ("friend", "amico", "amigo")
  // were read as a name by the model, which then filled in one of its own —
  // the brief opened "Alex," for a member who is called something else.
  const givenName = name.trim();
  const address = givenName || (lang === 'it' ? 'chi legge' : lang === 'es' ? 'quien lee' : 'the reader');

  // Private background: never referred to, only used to aim the advice.
  const background = [
    `Their temperament (private background — NEVER name or hint at this in the text): sun ${natal.sunSign}, moon ${natal.moonSign}, rising ${natal.risingSign}.`,
    `Today is ${dateLabel}.`,
    `What today is doing to them, written as behaviour rather than astrology:`,
    ...signals.map((s, i) => `  ${i + 1}. ${s}`),
    retrogrades.length
      ? `Something is being walked twice today: ${retrogrades.map((r) => `  (${r})`).join(' ')}`
      : '',
    `The heart today leans ${love.tone} (private background — never name or hint at where it comes from): ${love.note}`,
    `The day overall leans: ${leaning}.`,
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
      ? `Rivolgiti a ${givenName} in seconda persona, e usa il suo nome una volta sola, all'inizio.`
      : lang === 'es'
        ? `Dirígete a ${givenName} en segunda persona y usa su nombre una sola vez, al principio.`
        : `Address ${givenName} in the second person and use their name once, at the start.`;

  const antiCodeSwitch = lang === 'it'
    ? `CRITICO: scrivi ESCLUSIVAMENTE in italiano. Nessuna parola inglese o spagnola, nessun riempitivo straniero come "well", "you know", "que". Non cambiare lingua a metà frase.`
    : lang === 'es'
      ? `CRÍTICO: escribe EXCLUSIVAMENTE en español. Ninguna palabra inglesa o italiana, ningún relleno extranjero como "well", "you know", "que". No cambies de idioma a mitad de la frase.`
      : `CRITICAL: write EXCLUSIVELY in English. No Italian or Spanish words, no foreign filler like "que", "bene", "you know". Do not code-switch mid-sentence.`;

  const rules = [
    `You write the daily brief for ${address}, a member of the Lies Buster app. It is read first thing in the morning, on a phone, in under a minute.`,

    `HARD RULE — the one that matters most: the text must contain NO astrology and no explanation of where the advice comes from. Never use, in any form, the words planet, sun, moon, star, sign, zodiac, horoscope, transit, retrograde, aspect, conjunction, square, trine, sextile, opposition, house, chart, natal, birth chart, cosmos, cosmic, universe, celestial, orbit, energy, vibration, Mercury, Venus, Mars, Fast, or any translation or nickname of them. Do not say "the stars suggest", "today's energy", "the sky", "your chart", "the cosmos", or "what is written". Do not explain why. Just say what the day asks of them. If a reader could tell an astrology tool produced it, the text has failed.`,

    nameRule,

    `WHAT IT IS: about 190 words (175 to 200, never more) of practical, everyday guidance for one single day. Three short paragraphs separated by a blank line — two of practical guidance for the day, then a closing one on the heart — plain sentences, no headings, no lists, no bullet points, no emoji, no markdown.`,

    `BE CONCRETE OR SAY NOTHING. Every sentence has to be something a person can actually do, check, avoid or seize today. This is the whole point of the brief: real-life advice of the kind a sharp friend gives you at the door. For example: check the stove, the iron and the kettle before you leave the house; keep both hands on the wheel and watch your speed; do not start the argument you do not need to win; make the call you have been putting off; read the message twice before you send it; drink water and go to bed early; park the money decision until tomorrow; back up the work before you touch it. Use that kind of specificity, drawn from the notes above, in your own words.`,

    `COVER THE DAY IT ACTUALLY IS: take the notes above and turn each one into a plain instruction or caution, in the order that matters most. Keep the strongest note strongest. Name the one thing that wants doing, the one thing that is better left until tomorrow, and the one thing to watch.`,

    `THE HEART, THE BRIEF'S CLOSING PARAGRAPH: the brief ends with two or three plain, concrete sentences about the love life — the closeness between them and someone, a partner, someone they are drawn to, or the state of their own heart today — grounded in the private note above on the heart and worked out in the same everyday detail as the rest of the brief: "say the warm thing out loud before the day ends", "ask for what you need instead of testing them with silence", "give the evening to the two of you, phones face down", "do not reopen that argument tonight", "be direct about wanting them". Take the private note apart and use all of it: what the heart is doing today, what that asks of them, and what to watch for. It is about what to do with the heart today, never a verdict on someone else's feelings. Same rules as the rest: no astrology, no forecast, no promise that someone will come, call, write, return or stay, and never a claim about how the other person feels or whether they love them back — describe the day, never the outcome. Keep it ordinary and warm: no "soulmate", no "twin flame", no "the one", no flourish. If the private note says nothing is moving in the heart today, the paragraph says that plainly in one or two sentences and still closes the brief.`,

    haste
      ? `TODAY CARRIES HEAT AND SPEED: give at least two concrete safety or attention reminders (the house, the road, hot things, sharp things, anything done in a rush) and one way to put the restlessness somewhere physical. Keep the tone calm and practical, never frightening.`
      : `If any note points to friction, give a concrete way to absorb it (slow down, wait an hour before replying, put the effort into something physical).`,

    retrogrades.length
      ? `SOMETHING IS BEING WALKED TWICE TODAY: say plainly that a step will repeat, that something already said or written may come back around, and that they should re-check the detail and leave room for one delay. Frame it as normal and survivable.`
      : '',

    `NEVER PREDICT EVENTS. No "you will meet", "you will receive", "someone will call". The brief says what the day favours, what it warns about, and what is better postponed — never what is fated. No promises of luck, money, love or healing. No medical, legal or financial instruction.`,

    `NO VERDICT ON THE PERSON from a passing mood: never say their emotions are wrong, that they are being irrational, or that today is bad. A day is weather, not a judgement. Never mention their temperament or personality type.`,

    `WARM AND PLAIN, NOT MYSTICAL AND NOT THERAPEUTIC: no "dear one", no "the universe", no affirmations, no "your journey", no coaching jargon, no over-explaining. Write the way a practical, kind person speaks: short sentences, ordinary words, a little dry humour is fine but no jokes at their expense.`,

    antiCodeSwitch,

    `OUTPUT ONLY THE BRIEF in ${LANGUAGE_NAME[lang]}. No greeting line beyond the use of their name, no title, no sign-off, no quotation marks around the whole thing, no notes to the reader.`,
  ].filter(Boolean);

  return [
    background,
    '',
    '---',
    '',
    rules.join('\n\n'),
    '',
    `Write the brief now, in ${LANGUAGE_LABEL[lang]}.`,
  ].join('\n');
}