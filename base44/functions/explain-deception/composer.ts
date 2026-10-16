// Local deterministic "Why is this verdict?" composer — Angela's voice fused
// with Dr. Phil's plainspoken, confrontational-but-caring style.
//
// Angela: grounded, direct, kind and compassionate.
// Dr. Phil: names the behavior ("That's gaslighting"), asks the question
// the person is avoiding ("How's that working for you?"), uses his axioms
// ("You can't change what you don't acknowledge," "You teach people how to
// treat you"), separates behavior from identity, makes the listener
// participate ("Ask yourself..."), validates before challenging, and is
// protective of the person being wronged. Plainspoken Texas wisdom — no
// jargon, no clinical terms.
//
// Key reasons quote the ACTUAL words from the message (extracted from each
// marker's detail) and explain why those words matter — they never name
// the parameter. EN/IT/ES. No LLM, no external research.

import { THEMES, themeOf, topThemes, type Lang } from "../../shared/deceptionThemes.ts";

interface Marker {
  number: number;
  name: string;
  triggered: boolean;
  detail: string;
}

interface ComposerInput {
  text: string;
  parameters: Marker[];
  verdict: string;
  deceitScore: number;
  truthScore: number;
  lang: Lang;
}

// ─── Quote extraction ────────────────────────────────────────────────
// Each marker's `detail` string wraps the actual matched words/phrases in
// double quotes (e.g. 'Found "you know nothing" in the message.'). Pulling
// those quoted spans gives us the real words the writer used, so key
// reasons can quote them instead of naming the parameter.
const QUOTE_RE = /"([^"]+)"/g;

function extractQuotes(detail: string): string[] {
  if (!detail) return [];
  const out: string[] = [];
  for (const m of detail.matchAll(QUOTE_RE)) {
    const q = m[1].trim();
    if (q.length < 1) continue;
    if (/^(en|in|the|nel|nella|nella message|nel messaggio)$/i.test(q)) continue;
    out.push(q);
  }
  return out;
}

function joinQuotes(qs: string[], lang: Lang): string {
  if (qs.length === 0) return "";
  if (qs.length === 1) return `"${qs[0]}"`;
  const and = lang === "it" ? "e" : lang === "es" ? "y" : "and";
  return `"${qs.slice(0, -1).join('", "')}" ${and} "${qs[qs.length - 1]}"`;
}

// ─── Deep per-theme signal explanations (body paragraphs) ─────────────
// Dr. Phil + Angela: NAMES the behavior, asks the signature question,
// uses plainspoken wisdom, separates behavior from identity. Two
// sentences each — the naming/confrontation, then the Dr. Phil question
// or axiom that makes the listener think. Never claims it proves deceit.
const SIGNALS_DEEP: Record<Lang, { [theme: string]: string }> = {
  en: {
    emotionalManipulation: "That's not communication, that's manipulation, and let's call it what it is. They're not telling you what happened — they're managing how you feel about it, and I want you to ask yourself: why does somebody need to manage your feelings instead of just stating the facts? Because a person with nothing to hide doesn't need to work the emotion — they just work the problem.",
    defensiveness: "That's deflection, and I want you to see it for what it is. They're not answering the question — they're answering a question you didn't ask, and when the guards go up that fast, you've got to ask: what are they guarding? Because people with nothing to hide don't build walls that quick. A fish doesn't know it's wet — they may not even see they're doing it, but you can.",
    overAssertion: "Here's what I know: when somebody works that hard to tell you they're honest, the work is the tell. Sincerity that needs a sales pitch has a reason it needs one, and the clean truth doesn't need a press kit — it just sits there. You don't have to convince somebody you're telling the truth if you're telling the truth.",
    aggression: "That tone isn't talking, it's overwhelming, and I want you to ask yourself: is that communication, or is that control? Hostility can be a door that slams shut before the questions walk through it, so notice whether you feel smaller after reading that — because that's information. You don't get to bully somebody into agreeing with you; that's not how truth works.",
    inconsistency: "That message doesn't line up with itself, and I want you to look right where it doesn't, because the contradiction is where the truth leaks out. You can't have it both ways — if the words don't match, something's being papered over, and the patch is always right where the hole is. Ask yourself: what would make a person say two things that don't fit?",
    overExplanation: "That's more detail than the moment calls for, and here's what I know: people who remember what happened give you what you asked for, but people who are building it give you everything. Volume isn't the same as honesty — when somebody hands you the whole encyclopedia for a yes-or-no question, that's a tell. The truth doesn't need that much explaining.",
    dismissiveGaslighting: "That's gaslighting, and let's call it what it is — they're not disagreeing with you, they're trying to make you doubt your own read of things. You don't get to tell somebody what they know, and you don't get to shrink them down and then act like they're the problem. Ask whose reality that serves, because it usually isn't yours — and you can't change what you don't acknowledge, so acknowledge this.",
  },
  it: {
    emotionalManipulation: "Quella non è comunicazione, è manipolazione, e chiamiamola con il suo nome. Non ti stanno dicendo cosa è successo — stanno gestendo come ti senti al riguardo, e voglio che ti chieda: perché qualcuno dovrebbe aver bisogno di gestire i tuoi sentimenti invece di dichiarare semplicemente i fatti? Perché chi non ha nulla da nascondere non ha bisogno di lavorare sull'emozione — lavora sul problema.",
    defensiveness: "Quella è deflessione, e voglio che la veda per quello che è. Non stanno rispondendo alla domanda — stanno rispondendo a una domanda che non hai fatto, e quando le difese si alzano così in fretta, devi chiederti: cosa stanno proteggendo? Perché chi non ha nulla da nascondere non costruisce muri così in fretta. Un pesce non sa di essere bagnato — forse non lo vedono nemmeno loro, ma tu sì.",
    overAssertion: "Ecco cosa so: quando qualcuno lavora così tanto per dirti che è onesto, il lavoro è il segnale. La sincerità che ha bisogno di un pitch ha un motivo per cui le serve, e la verità pulita non ha bisogno di un comunicato — sta semplicemente lì. Non devi convincere qualcuno che stai dicendo la verità se stai dicendo la verità.",
    aggression: "Quel tono non sta parlando, sta sopraffacendo, e voglio che ti chieda: è comunicazione, o è controllo? L'ostilità può essere una porta che si chiude prima che le domande entrino, quindi nota se ti senti più piccolo dopo averlo letto — perché quella è un'informazione. Non si può bullizzare qualcuno per farlo essere d'accordo; non è così che funziona la verità.",
    inconsistency: "Quel messaggio non torna con se stesso, e voglio che guardi proprio dove non torna, perché la contraddizione è dove la verità filtra. Non puoi avere le cose in entrambi i modi — se le parole non corrispondono, qualcosa viene coperto, e la toppa è sempre dove c'è il buco. Chiediti: cosa farebbe dire a una persona due cose che non vanno insieme?",
    overExplanation: "Sono più dettagli di quanti il momento ne richieda, ed ecco cosa so: chi ricorda cosa è successo ti dà quello che hai chiesto, ma chi lo sta costruendo ti dà tutto. Il volume non è la stessa cosa dell'onestà — quando qualcuno ti dà l'intera enciclopedia per una domanda da sì o no, quello è un segnale. La verità non ha bisogno di così tante spiegazioni.",
    dismissiveGaslighting: "Quello è gaslighting, e chiamiamolo con il suo nome — non stanno dissentendo da te, stanno cercando di farti dubitare della tua stessa lettura delle cose. Non si può dire a qualcuno cosa sa, e non si può rimpicciolirlo e poi fare come se fosse lui il problema. Chiedi a chi serva quella realtà, perché di solito non è la tua — e non puoi cambiare ciò che non riconosci, quindi riconoscilo.",
  },
  es: {
    emotionalManipulation: "Eso no es comunicación, es manipulación, y llamémoslo por su nombre. No te están diciendo qué pasó — están manejando cómo te sientes al respecto, y quiero que te preguntes: ¿por qué alguien necesitaría manejar tus sentimientos en lugar de simplemente declarar los hechos? Porque quien no tiene nada que ocultar no necesita trabajar la emoción — trabaja el problema.",
    defensiveness: "Eso es deflexión, y quiero que lo veas por lo que es. No están respondiendo la pregunta — están respondiendo una pregunta que no hiciste, y cuando las defensas suben tan rápido, tienes que preguntarte: ¿qué están protegiendo? Porque quien no tiene nada que ocultar no construye muros tan rápido. Un pez no sabe que está mojado — puede que ni lo vean ellos, pero tú sí.",
    overAssertion: "Esto es lo que sé: cuando alguien trabaja tanto para decirte que es honesto, el esfuerzo es la señal. La sinceridad que necesita un discurso de venta tiene un motivo para necesitarlo, y la verdad limpia no necesita un comunicado — simplemente está ahí. No tienes que convencer a alguien de que dices la verdad si dices la verdad.",
    aggression: "Ese tono no está hablando, está abrumando, y quiero que te preguntes: ¿es eso comunicación, o es control? La hostilidad puede ser una puerta que se cierra antes de que las preguntas entren, así que nota si te sientes más pequeño al leerlo — porque eso es información. No se puede intimidar a alguien para que esté de acuerdo; no es así como funciona la verdad.",
    inconsistency: "Ese mensaje no cuadra consigo mismo, y quiero que mires justo donde no cuadra, porque la contradicción es donde la verdad se filtra. No puedes tener las cosas de ambas formas — si las palabras no coinciden, algo se está tapando, y el parche siempre está donde está el agujero. Pregúntate: ¿qué haría que una persona dijera dos cosas que no encajan?",
    overExplanation: "Son más detalles de los que el momento requiere, y esto es lo que sé: quien recuerda lo que pasó te da lo que pediste, pero quien lo está construyendo te lo da todo. El volumen no es lo mismo que honestidad — cuando alguien te entrega la enciclopedia entera para una pregunta de sí o no, eso es una señal. La verdad no necesita tanta explicación.",
    dismissiveGaslighting: "Eso es gaslighting, y llamémoslo por su nombre — no están disintiendo de ti, están intentando que dudes de tu propia lectura de las cosas. No se le puede decir a alguien lo que sabe, y no se le puede hacer más pequeño y luego actuar como si él fuera el problema. Pregunta para quién es esa realidad, porque normalmente no es la tuya — y no puedes cambiar lo que no reconoces, así que reconócelo.",
  },
};

// ─── Concise "why those words matter" (key reasons) ───────────────────
// Used after the quoted words. Direct, plain, one Dr. Phil question or
// axiom where it lands. Never names the parameter.
const REASON_WHY: Record<Lang, { [theme: string]: string }> = {
  en: {
    emotionalManipulation: "that wording is steering your feelings, not stating the facts — and you've got to ask: why does somebody need to manage your emotions instead of just telling you what happened?",
    defensiveness: "that's deflection — they're answering a question you didn't ask, and when the guards go up that fast, ask what they're guarding.",
    overAssertion: "that's sincerity working too hard to sell itself, and the work is the tell — the clean truth doesn't need a pitch.",
    aggression: "that tone overwhelms instead of communicates, and you've got to ask: is that talking, or is that control?",
    inconsistency: "that wording contradicts itself, and you can't have it both ways — the contradiction is where to look.",
    overExplanation: "that's more detail than the moment needs, and here's what I know: people who remember give you what you asked for, people who build give you everything.",
    dismissiveGaslighting: "that's gaslighting — they're trying to make you doubt your own read of things, and you've got to ask whose reality that serves, because it usually isn't yours.",
  },
  it: {
    emotionalManipulation: "quel wording sta pilotando i tuoi sentimenti, non dichiarando i fatti — e devi chiederti: perché qualcuno dovrebbe aver bisogno di gestire le tue emozioni invece di dirti cosa è successo?",
    defensiveness: "quella è deflessione — stanno rispondendo a una domanda che non hai fatto, e quando le difese si alzano così in fretta, chiedi cosa stanno proteggendo.",
    overAssertion: "è sincerità che lavora troppo per vendersi, e il lavoro è il segnale — la verità pulita non ha bisogno di un pitch.",
    aggression: "quel tono sopraffà invece di comunicare, e devi chiederti: è parlare, o è controllo?",
    inconsistency: "quel wording si contraddice, e non puoi avere le cose in entrambi i modi — la contraddizione è dove guardare.",
    overExplanation: "sono più dettagli di quanti il momento ne richieda, ed ecco cosa so: chi ricorda ti dà quello che hai chiesto, chi costruisce ti dà tutto.",
    dismissiveGaslighting: "quello è gaslighting — stanno cercando di farti dubitare della tua lettura delle cose, e devi chiedere a chi serva quella realtà, perché di solito non è la tua.",
  },
  es: {
    emotionalManipulation: "ese wording dirige tus sentimientos, no declara los hechos — y tienes que preguntarte: ¿por qué alguien necesitaría manejar tus emociones en lugar de decirte qué pasó?",
    defensiveness: "eso es deflexión — están respondiendo una pregunta que no hiciste, y cuando las defensas suben tan rápido, pregunta qué están protegiendo.",
    overAssertion: "es sinceridad que trabaja demasiado para venderse, y el esfuerzo es la señal — la verdad limpia no necesita un discurso.",
    aggression: "ese tono abruma en lugar de comunicar, y tienes que preguntarte: ¿es hablar, o es control?",
    inconsistency: "ese wording se contradice, y no puedes tener las cosas de ambas formas — la contradicción es donde mirar.",
    overExplanation: "son más detalles de los que el momento requiere, y esto es lo que sé: quien recuerda te da lo que pediste, quien construye te lo da todo.",
    dismissiveGaslighting: "eso es gaslighting — están intentando que dudes de tu propia lectura, y tienes que preguntar para quién es esa realidad, porque normalmente no es la tuya.",
  },
};

// ─── Openings — verdict-aware, Dr. Phil directness, sets up the read ───
const OPENINGS: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "The overall verdict leans truthful, but a few markers still surfaced, and they deserve a straight look before you move on — because you can't change what you don't acknowledge, and pretending a flag isn't there doesn't make it go away. So here's each one, plainly, what the actual words do, and why the message still reads as sincere on the whole.",
    deceitful: "The overall verdict leans deceitful, so let's not pretty that up — let's get real about what's in front of you. Here's why: every marker that fired, the actual words behind it, what those words do, and what the pattern says when you line them all up. You deserve a straight answer, not a soft one.",
  },
  it: {
    truthful: "Il verdetto generale è sincero, ma alcuni indicatori sono emersi, e meritano uno sguardo onesto prima di andare avanti — perché non puoi cambiare ciò che non riconosci, e far finta che un segnale non ci sia non lo fa sparire. Ecco ciascuno, chiaramente, cosa fanno le parole reali, e perché il messaggio nel complesso si legge come sincero.",
    deceitful: "Il verdetto generale è ingannevole, quindi non abbelliamolo — facciamo sul serio con quello che hai davanti. Ecco perché: ogni indicatore attivato, le parole reali dietro, cosa fanno quelle parole e cosa dice il pattern quando le metti tutte in fila. Meriti una risposta onesta, non una morbida.",
  },
  es: {
    truthful: "El veredicto general es sincero, pero algunos indicadores surgieron, y merecen una mirada honesta antes de seguir — porque no puedes cambiar lo que no reconoces, y pretender que una señal no está no la hace desaparecer. Aquí está cada uno, claramente, qué hacen las palabras reales, y por qué el mensaje en conjunto se lee como sincero.",
    deceitful: "El veredicto general es engañoso, así que no lo adornemos — hablemos en serio de lo que tienes delante. Esto es por qué: cada indicador activado, las palabras reales detrás, qué hacen esas palabras y qué dice el patrón cuando los alineas todos. Mereces una respuesta honesta, no una suave.",
  },
};

// ─── Connectors between marker paragraphs ────────────────────────────
const CONNECTORS: Record<Lang, string[]> = {
  en: ["", "Now here's another one — ", "Then there's ", "And I want you to look at this one too: ", "One more you've got to see — ", "And don't miss this: ", "And then there's "],
  it: ["", "Ora eccone un altro — ", "Poi c'è ", "E voglio che guardi anche questo: ", "Un altro che devi vedere — ", "E non ti sfugga questo: ", "E poi c'è "],
  es: ["", "Ahora aquí hay otro — ", "Luego está ", "Y quiero que mires también este: ", "Uno más que tienes que ver — ", "Y no te pierdas este: ", "Y luego está "],
};

// ─── Overall synthesis — Dr. Phil reframing + pattern reading ────────
const OVERALL: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "Now line all those up and here's what I see: the markers that fired are mild, and they don't tip this message into deception. The direct, consistent language around them carries more weight, so the read lands on the truthful side. But here's the thing — a flag or two isn't a verdict, it's a flag. You don't ignore it, but you don't build a case on it either. You acknowledge it, you file it, and you move on with your eyes open.",
    deceitful: "Now line all those up and here's what I see: this isn't random. These signals lean the same way, and together they tell you something you can't un-hear. The question isn't whether every single one is a smoking gun — the question is whether the pattern adds up. And it does. You can't take these one at a time and explain each one away — you've got to look at the whole picture and ask: what are the odds they all point the same direction by accident? Because that's not how coincidence works. This message is doing more than communicating, and you need to read it with your eyes wide open.",
  },
  it: {
    truthful: "Ora mettili tutti in fila ed ecco cosa vedo: gli indicatori attivati sono lievi, e non fanno pendere questo messaggio verso l'inganno. Il linguaggio diretto e coerente che li circonda pesa di più, quindi la lettura resta sul lato sincero. Ma ecco il punto — un campanello o due non sono un verdetto, sono un campanello. Non lo ignori, ma non ci costruisci nemmeno un caso sopra. Lo riconosci, lo archivi, e vai avanti con gli occhi aperti.",
    deceitful: "Ora mettili tutti in fila ed ecco cosa vedo: non è casuale. Questi segnali pendono nella stessa direzione, e insieme ti dicono qualcosa che non puoi più non sentire. La domanda non è se ognuno sia una prova schiacciante — la domanda è se il pattern torni. E torna. Non puoi prenderli uno alla volta e spiegarli via uno per uno — devi guardare il quadro intero e chiederti: quali sono le probabilità che puntino tutti nella stessa direzione per caso? Perché non è così che funziona la coincidenza. Questo messaggio sta facendo più che comunicare, e devi leggerlo con gli occhi ben aperti.",
  },
  es: {
    truthful: "Ahora alinéalos todos y esto es lo que veo: los indicadores que se activaron son leves, y no inclinan este mensaje hacia el engaño. El lenguaje directo y coherente que los rodea pesa más, así que la lectura se queda del lado sincero. Pero aquí está la cosa — una o dos señales no son un veredicto, son una señal. No la ignoras, pero tampoco construyes un caso sobre ella. La reconoces, la archivas, y sigues con los ojos abiertos.",
    deceitful: "Ahora alinéalos todos y esto es lo que veo: esto no es al azar. Estas señales inclinan en la misma dirección, y juntas te dicen algo que no puedes dejar de oír. La pregunta no es si cada uno es una prueba contundente — la pregunta es si el patrón suma. Y suma. No puedes tomarlos uno a uno y explicarlos cada uno — tienes que mirar el cuadro entero y preguntarte: ¿cuáles son las probabilidades de que todos apunten en la misma dirección por casualidad? Porque así no funciona la coincidencia. Este mensaje está haciendo más que comunicar, y necesitas leerlo con los ojos bien abiertos.",
  },
};

// ─── Compassionate closing — Dr. Phil protective + Angela warmth ─────
const CLOSING: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "And here's what I want you to hold onto: what someone else's words reveal is about them, not about you. You didn't cause it, you can't control it, and you can't cure it — but you can choose how you respond. Read it clear, then let it be easy.",
    deceitful: "And here's the part I need you to hear: whatever that message is doing, it says everything about the person who wrote it and nothing about you — not your worth, not your value, not one thing. You didn't cause this, you can't control it, and you can't cure it, but you can choose how you respond. And here's what I know: you teach people how to treat you. So teach them that you see it, that you deserve honesty, and that what was sent your way is theirs to carry, not yours. You don't earn honesty by being smaller — you just keep being you, and you let their words be theirs.",
  },
  it: {
    truthful: "E questo è ciò a cui voglio che ti aggrappi: ciò che le parole di qualcun altro rivelano riguarda loro, non te. Non l'hai causato, non puoi controllarlo, e non puoi curarlo — ma puoi scegliere come rispondere. Leggilo chiaramente, poi lascia che sia facile.",
    deceitful: "E questa è la parte che ho bisogno che tu senta: qualunque cosa stia facendo quel messaggio, dice tutto di chi lo ha scritto e nulla di te — non del tuo valore, non del tuo pregio, niente. Non l'hai causato, non puoi controllarlo, e non puoi curarlo, ma puoi scegliere come rispondere. Ed ecco cosa so: insegni alle persone come trattarti. Quindi insegna loro che lo vedi, che meriti onestà, e che quello che ti è stato mandato è loro da portare, non tuo. Non ti guadagni l'onestà facendoti più piccolo — continua a essere te stesso, e lascia che le loro parole siano loro.",
  },
  es: {
    truthful: "Y esto es lo que quiero que retengas: lo que revelan las palabras de otra persona es sobre ellos, no sobre ti. No lo causaste, no puedes controlarlo, y no puedes curarlo — pero puedes elegir cómo respondes. Léelo claro, luego déjalo ser fácil.",
    deceitful: "Y esta es la parte que necesito que escuches: sea lo que sea que haga ese mensaje, dice todo de quien lo escribió y nada de ti — no de tu valor, no de tu valía, nada. No lo causaste, no puedes controlarlo, y no puedes curarlo, pero puedes elegir cómo respondes. Y esto es lo que sé: enseñas a las personas cómo tratarte. Así que enséñales que lo ves, que mereces honestidad, y que lo que te enviaron es de ellos para cargar, no tuyo. No te ganas la honestidad haciéndote más pequeño — solo sigue siendo tú, y deja que sus palabras sean de ellos.",
  },
};

// Generic per-theme lead-in for the body when the marker has no extractable
// quote (rare) — keeps the read anchored to behaviour, not the parameter.
const BODY_FALLBACK: Record<Lang, { [theme: string]: string }> = {
  en: {
    emotionalManipulation: "This marker points to wording that manages how you feel rather than states what happened.",
    defensiveness: "This marker points to language that deflects before there's anything to defend against.",
    overAssertion: "This marker points to sincerity being over-asserted.",
    aggression: "This marker points to a hostile or aggressive tone.",
    inconsistency: "This marker points to the message contradicting itself.",
    overExplanation: "This marker points to more explanation than the moment calls for.",
    dismissiveGaslighting: "This marker points to wording that dismisses or invalidates your read of things.",
  },
  it: {
    emotionalManipulation: "Questo indicatore punta a un wording che gestisce come ti senti invece di dichiarare cosa è successo.",
    defensiveness: "Questo indicatore punta a un linguaggio che devia prima che ci sia qualcosa da cui difendersi.",
    overAssertion: "Questo indicatore punta a una sincerità troppo rivendicata.",
    aggression: "Questo indicatore punta a un tono ostile o aggressivo.",
    inconsistency: "Questo indicatore punta al messaggio che si contraddice.",
    overExplanation: "Questo indicatore punta a più spiegazione di quanta il momento ne richieda.",
    dismissiveGaslighting: "Questo indicatore punta a un wording che sminuisce o invalida la tua lettura delle cose.",
  },
  es: {
    emotionalManipulation: "Este indicador apunta a un wording que maneja cómo te sientes en lugar de declarar lo que pasó.",
    defensiveness: "Este indicador apunta a un lenguaje que se desvía antes de que haya algo de lo que defenderse.",
    overAssertion: "Este indicador apunta a una sinceridad demasiado reivindicada.",
    aggression: "Este indicador apunta a un tono hostil o agresivo.",
    inconsistency: "Este indicador apunta al mensaje contradiciéndose a sí mismo.",
    overExplanation: "Este indicador apunta a más explicación de la que el momento requiere.",
    dismissiveGaslighting: "Este indicador apunta a un wording que minimiza o invalida tu lectura de las cosas.",
  },
};

export function composeWhyVerdict(input: ComposerInput): { explanation: string; keyReasons: string[] } {
  const { parameters, verdict, lang } = input;
  const l = lang;
  const leaningTruthful = verdict === "truthful" || input.truthScore >= 50;

  const triggered = parameters.filter((p) => p && p.triggered);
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

  // ── Body: group ALL triggered markers by theme. For each theme that
  // fired, quote every extractable word once, then give the deep Dr.
  // Phil explanation once. This covers ALL markers (not just the top 6)
  // while avoiding repetition when several markers share a theme. Reads
  // as one connected analysis — every signal gets named, none get skipped.
  const themeGroups = topThemes(triggered.map((m) => m.number));
  const themeParagraphs: string[] = [];
  let themeIdx = 0;
  for (const group of themeGroups) {
    const deep = SIGNALS_DEEP[l][group.key];
    if (!deep) continue;
    // Gather every extractable quote across this theme's triggered markers.
    const quotes: string[] = [];
    for (const m of triggered) {
      if (themeOf(m.number) !== group.key) continue;
      for (const q of extractQuotes(m.detail || "")) quotes.push(q);
    }
    const conn = connectors[themeIdx % connectors.length];
    if (quotes.length > 0) {
      themeParagraphs.push(`${conn}${joinQuotes(quotes, l)} — ${deep}`);
    } else {
      themeParagraphs.push(`${conn}${BODY_FALLBACK[l][group.key]} ${deep}`);
    }
    themeIdx++;
  }

  // Markers with no theme classification — keep them visible so EVERY
  // triggered marker is addressed, not just the themed ones.
  const unthemed = triggered.filter((m) => !themeOf(m.number));
  for (const m of unthemed) {
    const quotes = extractQuotes(m.detail || "");
    const conn = connectors[themeIdx % connectors.length];
    themeIdx++;
    if (quotes.length > 0) {
      themeParagraphs.push(`${conn}${joinQuotes(quotes, l)} — ${m.detail || ""}`);
    } else if (m.detail) {
      themeParagraphs.push(`${conn}${m.detail}`);
    }
  }

  const markerText = themeParagraphs.join(" ");
  const overall = OVERALL[l][leaningTruthful ? "truthful" : "deceitful"];
  const closing = CLOSING[l][leaningTruthful ? "truthful" : "deceitful"];

  const explanation = `${opening} ${markerText} ${overall} ${closing}`;

  // ── Key reasons: quote the actual words, explain why they matter ─────
  // Never name the parameter. Top 3 markers with extractable quotes,
  // each anchored in the writer's real words.
  const keyReasons: string[] = [];
  for (const m of triggered.slice(0, 5)) {
    if (keyReasons.length >= 3) break;
    const quotes = extractQuotes(m.detail || "");
    if (quotes.length === 0) continue;
    const quoteStr = joinQuotes(quotes, l);
    const themeKey = themeOf(m.number);
    const why = themeKey ? REASON_WHY[l][themeKey] : null;
    if (!why) continue;
    keyReasons.push(`${quoteStr} — ${why}`);
  }

  // If we couldn't build 3 quote-anchored reasons, leave it at what we have
  // rather than falling back to parameter names (per the requirement).
  return { explanation, keyReasons };
}