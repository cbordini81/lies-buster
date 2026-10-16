// Local deterministic "Why is this verdict?" composer — Angela's voice.
// Angela: grounded, direct, kind and compassionate — with the plainspoken
// warmth, practical wisdom, gentle humor and no-nonsense directness of a
// straight-talking advisor. She names what the wording DOES, plainly, asks
// the quiet question behind it, and separates the reader's worth from the
// writer's behavior. Key reasons quote the ACTUAL words from the message
// (extracted from each marker's detail) and explain why those words matter
// — they never name the parameter. EN/IT/ES. No LLM, no external research.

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
    // Drop pure generic labels that aren't the writer's words.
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
// Angela + straight-talk qualities: plain language, a quiet rhetorical
// question, practical wisdom, gentle where it counts. Names what the
// wording does, never claims it proves deceit.
const SIGNALS_DEEP: Record<Lang, { [theme: string]: string }> = {
  en: {
    emotionalManipulation: "That wording isn't reporting what happened — it's managing how you feel about it. When someone reaches for your emotions instead of the facts, that's a choice, and it's worth asking what the choice is for.",
    defensiveness: "That language is pushing back before there's anything to push back against. When the guards go up that fast, ask yourself what they're guarding — people with nothing to hide rarely work this hard to hide it.",
    overAssertion: "When someone works that hard to tell you they're honest, notice the work. Sincerity that needs a sales pitch usually has a reason it needs one; the clean truth tends to just sit there.",
    aggression: "That tone isn't talking, it's overwhelming. Hostility can be a way to shut the door before the questions come through it. Notice whether you feel smaller after reading it — that's information.",
    inconsistency: "That message doesn't line up with itself. When the words contradict each other, something's being papered over, and the patch is usually right where the truth is leaking out.",
    overExplanation: "That's more detail than the moment calls for. People who remember what happened give you what you asked for; people who build it tend to give you everything. Volume isn't the same as honesty.",
    dismissiveGaslighting: "That wording shrinks you and your read of things. When someone needs you to doubt yourself, ask whose reality that serves — because it usually isn't yours.",
  },
  it: {
    emotionalManipulation: "Quel wording non racconta cosa è successo — sta gestendo come ti senti al riguardo. Quando qualcuno punta alle tue emozioni invece che ai fatti, è una scelta, e vale la pena chiedersi a cosa serva.",
    defensiveness: "Quel linguaggio reagisce prima che ci sia qualcosa contro cui reagire. Quando le difese si alzano così in fretta, chiediti cosa stanno proteggendo — chi non ha nulla da nascondere raramente lavora così tanto per nasconderlo.",
    overAssertion: "Quando qualcuno lavora così tanto per dirti che è onesto, nota il lavoro. La sincerità che ha bisogno di un pitch di solito ha un motivo per cui le serve; la verità pulita tende a stare semplicemente lì.",
    inconsistency: "Quel messaggio non torna con se stesso. Quando le parole si contraddicono, qualcosa viene coperto, e la toppa di solito è proprio dove la verità sta filtrando.",
    overExplanation: "Sono più dettagli di quanti il momento ne richieda. Chi ricorda cosa è successo ti dà quello che hai chiesto; chi lo costruisce tende a darti tutto. Il volume non è la stessa cosa dell'onestà.",
    dismissiveGaslighting: "Quel wording ti rimpicciolisce e sminuisce la tua lettura delle cose. Quando qualcuno ha bisogno che tu dubiti di te stesso, chiedi a chi serva quella realtà — perché di solito non è la tua.",
    aggression: "Quel tono non sta parlando, sta sopraffacendo. L'ostilità può essere un modo per chiudere la porta prima che le domande entrino. Nota se ti senti più piccolo dopo averlo letto — è un'informazione.",
  },
  es: {
    emotionalManipulation: "Ese wording no cuenta lo que pasó — está manejando cómo te sientes al respecto. Cuando alguien va a por tus emociones en lugar de los hechos, es una elección, y vale la pena preguntarse para qué.",
    defensiveness: "Ese lenguaje reacciona antes de que haya algo contra lo que reaccionar. Cuando las defensas suben tan rápido, pregúntate qué están protegiendo — quien no tiene nada que ocultar rara vez trabaja tanto para ocultarlo.",
    overAssertion: "Cuando alguien trabaja tanto para decirte que es honesto, nota el esfuerzo. La sinceridad que necesita un discurso de venta suele tener un motivo para necesitarlo; la verdad limpia tiende a simplemente estar ahí.",
    inconsistency: "Ese mensaje no cuadra consigo mismo. Cuando las palabras se contradicen, algo se está tapando, y el parche suele estar justo donde la verdad se filtra.",
    overExplanation: "Son más detalles de los que el momento requiere. Quien recuerda lo que pasó te da lo que pediste; quien lo construye tiende a darte todo. El volumen no es lo mismo que honestidad.",
    dismissiveGaslighting: "Ese wording te hace más pequeño y resta tu lectura de las cosas. Cuando alguien necesita que dudes de ti mismo, pregunta para quién es esa realidad — porque normalmente no es la tuya.",
    aggression: "Ese tono no está hablando, está abrumando. La hostilidad puede ser una forma de cerrar la puerta antes de que las preguntas entren. Nota si te sientes más pequeño al leerlo — eso es información.",
  },
};

// ─── Concise "why those words matter" (key reasons) ───────────────────
// Used after the quoted words. Direct, plain, one quiet question where it
// lands. Never names the parameter.
const REASON_WHY: Record<Lang, { [theme: string]: string }> = {
  en: {
    emotionalManipulation: "that wording is steering your feelings, not stating the facts — and that's a choice worth noticing.",
    defensiveness: "that language is deflecting before there's anything to defend against — ask what it's guarding.",
    overAssertion: "that's sincerity working too hard to sell itself, which often points the other way.",
    aggression: "that tone overwhelms rather than communicates, and that can be its purpose.",
    inconsistency: "that wording contradicts itself, and the contradiction is where to look.",
    overExplanation: "that's more detail than the moment needs, which can mean building rather than recalling.",
    dismissiveGaslighting: "that wording shrinks your read of things — when someone needs you to doubt yourself, ask whose reality that serves.",
  },
  it: {
    emotionalManipulation: "quel wording sta pilotando i tuoi sentimenti, non dichiarando i fatti — ed è una scelta che vale la pena notare.",
    defensiveness: "quel linguaggio devia prima che ci sia qualcosa da cui difendersi — chiediti cosa sta proteggendo.",
    overAssertion: "è sincerità che lavora troppo per vendersi, il che spesso indica il contrario.",
    aggression: "quel tono sopraffà invece di comunicare, e questo può essere il suo scopo.",
    inconsistency: "quel wording si contraddice, e la contraddizione è dove guardare.",
    overExplanation: "sono più dettagli di quanti il momento ne richieda, il che può significare costruire piuttosto che ricordare.",
    dismissiveGaslighting: "quel wording sminuisce la tua lettura delle cose — quando qualcuno ha bisogno che tu dubiti di te stesso, chiedi a chi serva quella realtà.",
  },
  es: {
    emotionalManipulation: "ese wording dirige tus sentimientos, no declara los hechos — y es una elección que vale la pena notar.",
    defensiveness: "ese lenguaje se desvía antes de que haya algo de lo que defenderse — pregunta qué está protegiendo.",
    overAssertion: "es sinceridad que trabaja demasiado para venderse, lo que a menudo apunta al contrario.",
    aggression: "ese tono abruma en lugar de comunicar, y eso puede ser su propósito.",
    inconsistency: "ese wording se contradice, y la contradicción es donde mirar.",
    overExplanation: "son más detalles de los que el momento requiere, lo que puede significar construir en lugar de recordar.",
    dismissiveGaslighting: "ese wording resta tu lectura de las cosas — cuando alguien necesita que dudes de ti mismo, pregunta para quién es esa realidad.",
  },
};

// ─── Openings — verdict-aware, direct, plain, sets up the read ────────
const OPENINGS: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "The overall verdict leans truthful — but a few markers still surfaced, and they deserve a straight look before you move on. Here's each one, plainly, and why the message still reads as sincere on the whole.",
    deceitful: "The overall verdict leans deceitful, so let's not pretty that up. Here's why — each marker that fired, the actual words behind it, what those words tend to do, and what the pattern suggests when you line them up.",
  },
  it: {
    truthful: "Il verdetto generale è sincero — ma alcuni indicatori sono emersi, e meritano uno sguardo onesto prima di andare avanti. Ecco ciascuno, chiaramente, e perché il messaggio nel complesso si legge come sincero.",
    deceitful: "Il verdetto generale è ingannevole, quindi non abbelliamolo. Ecco perché — ciascun indicatore attivato, le parole reali dietro di esso, cosa tendono a fare quelle parole e cosa suggerisce il pattern quando le metti in fila.",
  },
  es: {
    truthful: "El veredicto general es sincero — pero algunos indicadores surgieron, y merecen una mirada honesta antes de seguir. Aquí está cada uno, claramente, y por qué el mensaje en conjunto se lee como sincero.",
    deceitful: "El veredicto general es engañoso, así que no lo adornemos. Esto es por qué — cada indicador activado, las palabras reales detrás, qué tienden a hacer esas palabras y qué sugiere el patrón cuando los alineas.",
  },
};

// ─── Connectors between marker paragraphs ────────────────────────────
const CONNECTORS: Record<Lang, string[]> = {
  en: ["", "Then there's ", "There's also ", "And ", "One more worth naming — "],
  it: ["", "Poi c'è ", "C'è anche ", "E ", "Un altro da nominare — "],
  es: ["", "Luego está ", "También hay ", "Y ", "Uno más vale la pena nombrar — "],
};

// ─── Overall synthesis — connects the markers into a balanced read ───
const OVERALL: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "Line those up and the picture is this: the markers that fired are mild, and they don't tip the message into deception. The direct, consistent language around them carries more weight, so the read lands on the truthful side. A flag or two isn't a verdict — it's a flag.",
    deceitful: "Line those up and a pattern shows through. The signals aren't random — they lean the same way, and together they suggest the writer's message is doing more than simply communicating. That doesn't make it a confession, but it does make it something to read with your eyes open.",
  },
  it: {
    truthful: "Mettendoli in fila, il quadro è questo: gli indicatori attivati sono lievi, e non fanno pendere il messaggio verso l'inganno. Il linguaggio diretto e coerente che li circonda pesa di più, quindi la lettura resta sul lato sincero. Un campanello o due non sono un verdetto — sono un campanello.",
    deceitful: "Mettendoli in fila, emerge un pattern. I segnali non sono casuali — pendono nella stessa direzione, e insieme suggeriscono che il messaggio di chi ha scritto sta facendo più che comunicare semplicemente. Non lo rende una confessione, ma lo rende qualcosa da leggere con gli occhi aperti.",
  },
  es: {
    truthful: "Alineándolos, el cuadro es este: los indicadores que se activaron son leves, y no inclinan el mensaje hacia el engaño. El lenguaje directo y coherente que los rodea pesa más, así que la lectura se queda del lado sincero. Una o dos señales no son un veredicto — son una señal.",
    deceitful: "Alineándolos, se ve un patrón. Las señales no son al azar — inclinan en la misma dirección, y juntas sugieren que el mensaje de quien escribió está haciendo más que simplemente comunicar. Eso no lo convierte en una confesión, pero sí en algo que conviene leer con los ojos abiertos.",
  },
};

// ─── Compassionate closing — separates the reader's worth ────────────
const CLOSING: Record<Lang, { truthful: string; deceitful: string }> = {
  en: {
    truthful: "And here's the part to hold onto: what someone else's words reveal is about them, not about you. Read it clear, then let it be.",
    deceitful: "And here's the part that matters most: whatever the message is doing, it says something about the person who wrote it — not about you, and never about your worth. You don't earn honesty by being smaller; you just keep being you, and you let their words be theirs.",
  },
  it: {
    truthful: "E questa è la parte a cui aggrapparsi: ciò che le parole di qualcun altro rivelano riguarda loro, non te. Leggilo chiaramente, poi lascia stare.",
    deceitful: "E questa è la parte più importante: qualunque cosa stia facendo il messaggio, dice qualcosa di chi lo ha scritto — non di te, e mai del tuo valore. Non ti guadagni l'onestà facendoti più piccolo; continua a essere te stesso, e lascia che le loro parole siano loro.",
  },
  es: {
    truthful: "Y esta es la parte a la que agarrarse: lo que revelan las palabras de otra persona es sobre ellos, no sobre ti. Léelo claro, luego déjalo estar.",
    deceitful: "Y esta es la parte que más importa: sea lo que sea que haga el mensaje, dice algo de quien lo escribió — no de ti, y nunca de tu valor. No te ganas la honestidad haciéndote más pequeño; solo sigue siendo tú, y deja que sus palabras sean de ellos.",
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

  // ── Body: group markers by theme, quote all the real words for each
  // theme once, then give the deep explanation once. Avoids repeating the
  // same paragraph when several markers share a theme, and reads as one
  // connected analysis instead of a list.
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
    if (themeParagraphs.length >= 6) break;
  }

  // Markers with no theme classification — keep them visible but brief.
  const unthemed = triggered.filter((m) => !themeOf(m.number));
  for (const m of unthemed.slice(0, 2)) {
    if (themeParagraphs.length >= 6) break;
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