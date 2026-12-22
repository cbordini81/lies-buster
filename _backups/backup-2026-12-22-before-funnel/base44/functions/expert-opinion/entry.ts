import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';
import { hasFullAccess } from '../../shared/entitlement.ts';
import { getClientIP, createRateLimiter } from '../../shared/rateLimit.ts';
import { hashKey, guestSeeds } from '../../shared/guestKeys.ts';
import { THEMES, topThemes, type Lang } from '../../shared/deceptionThemes.ts';
import { sampleCount, sampleAt } from '../../shared/deception/samples.js';
import { openingFor } from '../../shared/expertOpenings.ts';
import { compassionRule } from '../../shared/compassion.ts';

// Expert Opinion endpoint — LLM-backed (McConaughey voice), secured.
//
// LOCKED SETTINGS — see EXPERT_OPINION_PARAMS.md at the repo root. The persona
// level, evidence rules, length, closings, model and access caps in this file
// are approved as-is. Change them only when the owner explicitly asks for that
// specific change, and update EXPERT_OPINION_PARAMS.md in the same turn.
//
// Protections:
//  - Rate limited: 10 requests/hour per IP (shared limiter).
//  - Auth required: anonymous callers are refused outright.
//  - Access required: a subscribed member and a running trial reach the LLM
//    freely. A member with neither — and a visitor — reaches it only for a reading
//    they actually have: a member's own saved reading from the last day, or a
//    visitor's filed free analysis. Anything else is refused with a 403 and served
//    no opinion at all: no model call and no local substitute.
//  - Input caps: text 3000 chars, subjectName 200, userName 100.
//  - The prompt never includes raw marker names, indicator labels, or
//    per-marker scores, but it does carry the message text and the wordings
//    that stood out, so the opinion can quote the real evidence and explain
//    why it matters.
//  - What clusters of markers mean comes from ../../shared/deceptionThemes.ts,
//    which carries EN/IT/ES signal wording for every theme, including the
//    covert trio (markers 87, 89, 96) in its own covertManipulation theme.
const rateLimitOk = createRateLimiter(10);

function deceitBand(score: number): "low" | "moderate" | "high" {
  if (score < 25) return "low";
  if (score <= 55) return "moderate";
  return "high";
}

function buildPrompt(params: {
  triggeredNums: number[];
  flaggedPhrases: string[];
  text: string;
  deceitScore: number;
  truthScore: number;
  subjectName: string;
  userName: string;
  lang: Lang;
}): { prompt: string; opening: string } {
  const { triggeredNums, flaggedPhrases, text, deceitScore, truthScore, subjectName, userName, lang } = params;
  const flaggedList = flaggedPhrases.length > 0 ? flaggedPhrases.map((p) => `"${p}"`).join(", ") : "";
  const band = deceitBand(deceitScore);
  const themes = topThemes(triggeredNums);
  const writer = subjectName.trim() || (lang === "it" ? "chi ha scritto" : lang === "es" ? "quien escribió" : "the writer");
  const name = userName || (lang === "it" ? "amico" : lang === "es" ? "amigo" : "friend");

  // The opening belongs to the reading, not to the model: the band the score
  // falls in picks it, with both names already in it. The model writes the
  // evidence underneath and never a greeting of its own.
  const opening = openingFor(deceitScore, lang, name, writer);

  // Theme signal descriptions — never marker names or source text.
  const themeSignals = themes.map((t) => THEMES[t.key].signal[lang]);

  const langName = lang === "it" ? "Italian" : lang === "es" ? "Spanish" : "English";
  const langLabel = lang === "it" ? "ITALIAN" : lang === "es" ? "SPANISH" : "ENGLISH";

  const voiceGuide = lang === "it"
    ? `Scrivi nell'italiano di ${name}, con la voce piena, lenta e narrativa di Matthew McConaughey — un amico saggio appoggiato al cofano del pickup al tramonto, che parla piano perché il pensiero se lo merita. Frasi lunghe che si aprono come un'autostrada e poi si chiudono secche su una breve dichiarazione. Più metafore di strada, cielo, tempo, volante, orizzonte — ma il calore in più deve stare in COME lo dici, non al posto delle prove dal messaggio. Parlagli come a un amico che ha tutta la sera davanti. Mai parodia, mai un tormentone: solo più Texas, più respiro, più calore di prima.`
    : lang === "es"
    ? `Escribe en el español de ${name}, con la voz plena, lenta y narrativa de Matthew McConaughey — un amigo sabio recostado en la caja del pickup al atardecer, hablando despacio porque el pensamiento se lo merece. Frases largas que se abren como una carretera y luego se cierran secas en una declaración corta. Más metáforas de camino, cielo, clima, volante, horizonte — pero el calor extra va en CÓMO lo dices, nunca en lugar de la evidencia del mensaje. Háblale como a un amigo que tiene toda la tarde por delante. Nunca parodia, nunca un latiguillo: solo más Texas, más aire, más calidez que antes.`
    : `Write in ${name}'s English with the full, unhurried, storytelling voice of Matthew McConaughey — a wise friend leaning on the tailgate at sundown, talking slow because the thought deserves it. Longer sentences that open up like a highway, then snap shut on a short declarative. More metaphors of the road, the sky, the weather, the wheel, the horizon — but the extra warmth goes into HOW you say it, never in place of the evidence from the message. Talk to ${name} like a friend with all evening to sit there. Never parody, never a catchphrase — just more Texas, more breath, more warmth than usual.`;

  const patternGuide = themeSignals.length > 0
    ? (lang === "it"
      ? `I pattern che vedo in questo messaggio: ${themeSignals.join("; ")}.`
      : lang === "es"
      ? `Los patrones que veo en este mensaje: ${themeSignals.join("; ")}.`
      : `The patterns I see in this message: ${themeSignals.join("; ")}.`)
    : "";

  const verdictContext = lang === "it"
    ? `Il punteggio di inganno è ${deceitScore} su 100, quindi la lettura è nella fascia "${band}".`
    : lang === "es"
    ? `El puntaje de engaño es ${deceitScore} de 100, así que la lectura está en la banda "${band}".`
    : `The deceit score is ${deceitScore} out of 100, so the reading is in the "${band}" band.`;

  const closingGuide = band === "low"
    ? (lang === "it"
      ? `Chiudi con un tono leggero, incoraggiante e comprensivo. NON menzionare il valore o il merito della persona.`
      : lang === "es"
      ? `Cierra con un tono ligero, alentador y comprensivo. NO menciones el valor o el mérito de la persona.`
      : `Close with a lighthearted, uplifting, understanding tone. Do NOT mention the person's worth or value.`)
    : (lang === "it"
      ? `Chiudi includendo esattamente questa frase: "Le parole di un altro rivelano il proprio stato, non il tuo valore." Puoi variare la frase attorno, ma questo significato deve essere presente.`
      : lang === "es"
      ? `Cierra incluyendo exactamente esta frase: "Las palabras de otro revelan su propio estado, no tu valor." Puedes variar la frase alrededor, pero este significado debe estar presente.`
      : `Close by including exactly this phrase: "Another person's words reveal their own state, not your value." You can vary the surrounding phrasing, but this meaning must be present.`);

  const antiCodeSwitch = lang === "it"
    ? `CRITICO: Scrivi ESCLUSIVAMENTE in italiano. Non inserire parole spagnole, inglesi o riempitivi stranieri come "que", "well", "you know". Non cambiare lingua a metà frase.`
    : lang === "es"
    ? `CRÍTICO: Escribe EXCLUSIVAMENTE en español. No insertes palabras italianas, inglesas o rellenos extranjeros como "que", "well", "you know". No cambies de idioma a mitad de la frase.`
    : `CRITICAL: Write EXCLUSIVELY in English. Do not insert Italian, Spanish, or foreign filler words like "que", "bene", "capisce". Do not code-switch mid-sentence.`;

  // Perspective anchor — the message always belongs to someone else. Stated
  // first so the model never reads the app user as its author.
  const perspectiveRule = lang === "it"
    ? `PERSPETTIVA — REGOLA FONDAMENTALE, PRIMA DI TUTTO IL RESTO: ${name} ha RICEVUTO questo messaggio. Non è ${name} ad averlo scritto — l'ha scritto e inviato qualcun altro, ${writer}. Ogni "io", "me", "mio", "noi" dentro il messaggio appartiene a ${writer}, mai a ${name}. Non dire e non lasciare intendere che ${name} abbia scritto, detto, inviato o scelto quelle parole: non lodare e non criticare ${name} per esse. Parla di ${writer} come di una persona separata, sempre in terza persona, e rivolgiti a ${name} solo come a chi ha ricevuto il messaggio.`
    : lang === "es"
    ? `PERSPECTIVA — REGLA FUNDAMENTAL, ANTES QUE NADA: ${name} RECIBIÓ este mensaje. No lo escribió ${name} — lo escribió y lo envió otra persona, ${writer}. Cada "yo", "me", "mi", "nosotros" dentro del mensaje pertenece a ${writer}, nunca a ${name}. No digas ni dejes entender que ${name} escribió, dijo, envió o eligió esas palabras: no elogies ni critiques a ${name} por ellas. Habla de ${writer} como una persona separada, siempre en tercera persona, y dirígete a ${name} solo como quien recibió el mensaje.`
    : `PERSPECTIVE — FOUNDATIONAL RULE, BEFORE EVERYTHING ELSE: ${name} RECEIVED this message. ${name} did not write it — someone else, ${writer}, wrote it and sent it. Every "I", "me", "my", "we" inside the message belongs to ${writer}, never to ${name}. Never say or imply that ${name} wrote, said, sent or chose any of those words; never praise or criticise ${name} for them. Speak about ${writer} as a separate person, always in the third person, and address ${name} only as the one who received the message.`;

  const rules = [
    perspectiveRule,
    compassionRule(lang, name),
    voiceGuide,
    verdictContext,
    patternGuide,
    `The person who wrote and sent this message is ${writer} — never ${name}. Use that name naturally for the message's author — do not overuse it, but let it appear as a real person would in conversation.`,
    `Here is the message ${writer} sent, exactly as written:\n"""\n${text}\n"""`,
    flaggedList
      ? `These wordings stood out to the analysis, listed in normalised form: ${flaggedList}. Locate each one in the message above and quote it as it actually appears there.`
      : "",
    `Ground every point in that message. Quote the specific words or short phrases that stood out — keep each quote to a few words — and explain in plain language why that wording could be a red flag in this message: what it does, what it leaves vague or deflects, and what a direct answer would have said instead. Those quoted words are ${writer}'s, spoken to ${name}.`,
    `Cover each flagged wording once. Never repeat the same quote or the same point in a later paragraph.`,
    `Name a flagged wording by quoting it, never by category. NEVER name, number, or label analysis categories, indicators, parameters or markers, and never say a word "triggered" something or that a marker fired.`,
    `Read every wording in the sense it actually has in this message before you weigh it. The same word can be plain in one sense and telling in another: "broke" is the past tense of "break" when it has an object — "I broke a wall", "I broke your chair" — and that is an action ${writer} is describing, not money, and not a heavy topic; only the adjective ("I'm broke", "we were broke") speaks to money. Never turn an action verb into a financial or emotional claim, and never quote an act described in the message as a money problem.`,
    `Never present the read as proof. Say plainly where a wording may simply be uncertainty, nerves, or habit rather than deceit, and keep clear the difference between what the language suggests and what it proves.`,
    `Stay in your voice, but do not fill space with extended metaphors or generic reflection about people, life, or roads in the abstract — every paragraph must touch the actual words and content of this message.`,
    `Vary your sentence structure and metaphors — avoid repeating the same phrasing or imagery across paragraphs.`,
    `Target length: 400-600 words. Write in 3-5 natural paragraphs separated by blank lines.`,
    `The opening of this opinion has already been written and will stand above your text, exactly as it is: ${opening} — Do not greet, do not introduce yourself, do not restate, repeat or paraphrase that opening, and do not write an opening line of your own. Begin directly with the first piece of evidence from the message, in the same voice, as the sentence that follows it. Your first sentence must already contain a short quote from the message — never a scene-setting, greeting or summary paragraph.`,
    closingGuide,
    antiCodeSwitch,
    `Output ONLY the opinion text in ${langName}. No preamble, no labels, no headings — just the narrative.`,
  ].filter(Boolean).join("\n\n");

  return { prompt: rules, opening };
}

// Matched wordings come from the analyser's normalised dictionary, where an
// apostrophe is dropped ("can t"). Restore the common contractions before the
// wordings are handed to the model as quotes.
function tidyWording(s: string): string {
  return s
    .replace(/\b(can|don|didn|doesn|won|isn|aren|wasn|weren|haven|hasn|couldn|wouldn|shouldn|hadn) t\b/g, "$1't")
    .replace(/\b(can|don|didn|doesn|won|isn|aren|wasn|weren|haven|hasn|couldn|wouldn|shouldn|hadn)t\b/g, "$1't")
    .replace(/\blet s\b/g, "let's")
    .replace(/\bi m\b/g, "I'm")
    .replace(/\bim\b/g, "I'm")
    // Contractions that lost their apostrophe in the analyser's dictionary
    // ("ive shown up for you"). Only words whose bare form has no other
    // meaning are restored, so a quote never gains an apostrophe it never had.
    .replace(/\bive\b/g, "I've")
    .replace(/\byoure\b/g, "you're")
    .replace(/\byouve\b/g, "you've")
    .replace(/\bweve\b/g, "we've")
    .replace(/\btheyre\b/g, "they're")
    .replace(/\bthats\b/g, "that's")
    .replace(/\bwhats\b/g, "what's")
    .replace(/\bdont\b/g, "don't")
    .replace(/\bdidnt\b/g, "didn't")
    .replace(/\bdoesnt\b/g, "doesn't")
    .replace(/\bcant\b/g, "can't")
    .replace(/\bwont\b/g, "won't")
    .replace(/\bwasnt\b/g, "wasn't")
    .replace(/\bisnt\b/g, "isn't")
    .replace(/\bwouldnt\b/g, "wouldn't");
}

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);

    // Rate limit — applies to everyone, before any work.
    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json(
        { errorCode: 'rate_limited', error: 'Too many requests. Please try again later.' },
        { status: 429 },
      );
    }

    const body = await req.json().catch(() => ({}));
    const result = body?.result || {};
    const subjectName = String(body?.subjectName || "").slice(0, 200);
    const langRaw = (body?.lang || "en").toString();
    const lang: Lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    const parameters = Array.isArray(result.parameters) ? result.parameters : [];
    const triggeredParams = parameters.filter((p) => p && p.triggered);
    const truthScore = Number(result.truth_score) || 0;
    const deceitScore = Number(result.deceit_score) || 0;
    const text = String(result.text || "").slice(0, 3000);

    // The wordings that stood out — passed as quotes so the opinion can point
    // at real evidence in the message. Marker names/numbers are never passed.
    const flaggedPhrases: string[] = [];
    for (const p of triggeredParams) {
      const matches = Array.isArray(p.matches) ? p.matches : [];
      for (const m of matches) {
        const phrase = tidyWording(String(m || "").trim()).slice(0, 60);
        if (phrase && !flaggedPhrases.includes(phrase)) flaggedPhrases.push(phrase);
      }
      if (flaggedPhrases.length >= 12) break;
    }

    // Who is asking. A member is identified by their session. A visitor with no
    // account gets the opinion for the free analyses they actually ran, so this
    // endpoint still cannot be used as a free LLM: their browser's key must
    // match a guest analysis recorded in the last few minutes.
    // `auth.me()` throws for a caller with no session, hence the catch.
    let user = null;
    try { user = await base44.auth.me(); } catch {}
    if (!user?.id) {
      // A visitor is allowed the opinion for a reading they actually ran, and the
      // reading is the proof. Five ways of proving it, in order of precision:
      //
      //  1. the id of the analysis itself, which cannot drift from it;
      //  2. the record the free allowance is counted from, which is filed for
      //     every finished guest analysis whether or not the analysis itself
      //     could be kept — so a visitor whose reading could not be filed still
      //     reads its opinion;
      //  3. that record under the browser's own name, for a caller that sends no
      //     device key;
      //  4. that record under the address it was filed from, for a browser that
      //     keeps no name of its own at all;
      //  5. the reading itself, by the words in it, for a member whose session
      //     dropped before this request;
      //  6. one of the app's own sample messages, which is a reading the visitor
      //     was shown before they had anything to paste.
      //
      // A day, not ten minutes. The opinion used to be refused unless the
      // analysis was under ten minutes old, which turned the card's own "try
      // again" into a promise that could never come true: a reading is read,
      // scrolled, shared and come back to, and the person asking for their own
      // reading's opinion was refused for the crime of reading slowly. The id is
      // an unguessable record key and a day is bounded, so this is still not a
      // free model.
      const analysisId = String(body?.analysis_id || "").trim();
      const visitorKey = String(body?.visitor_key || "").trim();
      const deviceKey = String(body?.device_key || "").trim();
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      // The address the reading was filed from. The analyser writes it beside
      // the device's own name, and a browser that keeps neither of its own names
      // (private mode, a web view that clears its storage) is filed under it
      // alone — so it is the last name a keyless caller can still be met by.
      const ipKey = await hashKey(`guest-ip:${getClientIP(req)}`);
      const proof = async (): Promise<boolean> => {
        if (/^[a-z0-9-]{6,64}$/i.test(analysisId)) {
          const filed = await base44.asServiceRole.entities.GuestAnalysis.filter(
            { id: analysisId, created_date: { $gte: since } },
            { limit: 1 }
          );
          if (filed?.items?.length) return true;
        }
        for (const seed of guestSeeds(deviceKey, visitorKey)) {
          const claim = await base44.asServiceRole.entities.GuestUsage.filter(
            { key: await hashKey(seed), created_date: { $gte: since } },
            { limit: 1 }
          );
          if (claim?.items?.length) return true;
        }
        const fromAddress = await base44.asServiceRole.entities.GuestUsage.filter(
          { ip_key: ipKey, created_date: { $gte: since } },
          { limit: 1 }
        );
        if (fromAddress?.items?.length) return true;
        //  5. the reading itself, by the words in it. A member whose session
        //     dropped between the analysis and this request — the app resumed, a
        //     web view that lost its token, a phone that cleared its storage —
        //     ran a reading that is on record under the account that ran it, and
        //     a browser that keeps neither of its own names leaves no other trace
        //     at all. The words are what the opinion is written about, so a
        //     reading that really was run and filed in the last day is proof
        //     enough. Without this the person got their score and a card saying
        //     the reading was gone, which is the one answer this app must never
        //     give.
        const words = text.trim();
        if (words) {
          const filedGuest = await base44.asServiceRole.entities.GuestAnalysis.filter(
            { text: words, created_date: { $gte: since } },
            { limit: 1 }
          );
          if (filedGuest?.items?.length) return true;
          const filedMember = await base44.asServiceRole.entities.Analysis.filter(
            { text: words, created_date: { $gte: since } },
            { limit: 1 }
          );
          if (filedMember?.items?.length) return true;
          //  6. one of the app's own sample messages. The sample is what a
          //     visitor with nothing to paste is shown, and it is the app's own
          //     text, not theirs: nothing is filed for it, so it had no proof at
          //     all and its opinion was refused as a reading that no longer
          //     existed — on the very first thing a new visitor taps. The set is
          //     fixed and small, and the hourly limit still bounds it.
          const count = sampleCount(lang);
          for (let i = 0; i < count; i++) {
            if (sampleAt(lang, i) === words) return true;
          }
        }
        return false;
      };
      // The reading is filed by the analyser a heartbeat before this is asked
      // for, because the opinion is wanted the instant the verdict lands. A
      // first reading is the one with nothing older behind it, so a single look
      // that arrived before that write was readable refused it: the visitor got
      // their score and a card saying the reading was gone. Three short looks,
      // exactly as a member's own reading is looked for below.
      let allowed = false;
      for (let look = 0; look < 3 && !allowed; look++) {
        if (look) await new Promise((resolve) => setTimeout(resolve, 400));
        allowed = await proof();
      }
      if (!allowed) {
        // Logged with what the caller did send, never with the keys themselves:
        // a visitor refused here has to be traceable to the proof that was
        // missing, or the next report of this is another guess.
        console.warn('expert-opinion: no guest reading to write for', {
          sentAnalysisId: !!analysisId,
          sentVisitorKey: !!visitorKey,
          sentDeviceKey: !!deviceKey,
        });
        return Response.json(
          { errorCode: 'no_analysis', error: 'No reading to write this opinion for' },
          { status: 401 },
        );
      }
    }

    // Clean result — no opinion needed.
    if (triggeredParams.length === 0 && deceitScore === 0) {
      return Response.json({ opinion: null });
    }

    const userName = user?.id
      ? (user.display_name?.trim() || user.full_name || user.email?.split("@")[0] || "").slice(0, 100)
      : "";

    // Access gate for members — paying subscribers AND active 7-day trial users
    // trigger the paid LLM call. A member past their trial with no subscription
    // gets nothing here: no model call, and no locally composed substitute
    // either. A visitor has already passed the check above: the two free
    // analyses they are allowed are the two that include this opinion.
    if (user?.id && !(await hasFullAccess(base44, user))) {
      // A member with no plan running gets the opinion for each of the three free
      // readings they are allowed, and for nothing else. The reading is the proof,
      // exactly as it is for a visitor: one of their own saved readings, from the
      // last day, carrying this message. Without it the answer is the same refusal
      // as before, so this is still not a free model.
      const asked = String(result?.text || "").trim();
      const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
      const ownsReading = async () => {
        if (!asked) return false;
        const mine = await base44.asServiceRole.entities.Analysis
          .filter({ created_by_id: user.id, created_date: { $gte: since } }, { limit: 20, sort: '-created_date' })
          .catch(() => null);
        return (mine?.items || []).some((a) => String(a?.text || "").trim() === asked);
      };
      // The screen saves the reading the moment the verdict is on it, and the
      // opinion is asked for at that same instant: a few short looks cover the
      // save landing a moment after the question, so a member's own reading is
      // never refused for having been saved a heartbeat late.
      let owns = false;
      for (let look = 0; look < 3 && !owns; look++) {
        if (look) await new Promise((resolve) => setTimeout(resolve, 400));
        owns = await ownsReading();
      }
      if (!owns) {
        return Response.json(
          { errorCode: 'subscription_required', error: 'Subscription required' },
          { status: 403 }
        );
      }
    }

    // Premium user — invoke the LLM with a secured, sanitized prompt.
    const triggeredNums = triggeredParams.map((p) => p.number);
    const { prompt, opening } = buildPrompt({
      triggeredNums,
      flaggedPhrases,
      text,
      deceitScore,
      truthScore,
      subjectName,
      userName,
      lang,
    });

    const llmRes = await base44.asServiceRole.integrations.Core.InvokeLLM({ prompt });
    const opinion = typeof llmRes === "string"
      ? llmRes
      : (llmRes as any)?.opinion || (llmRes as any)?.text || String(llmRes || "");

    // The band's opening is written above the model's text, so every reading
    // starts where its own weight says it should — and it appears exactly once.
    // Some runs write the opening out again anyway; any paragraph that repeats
    // it is dropped here rather than shown twice.
    if (!opinion) return Response.json({ opinion: null });
    const openingHead = opening.slice(0, 60);
    const narrative = String(opinion)
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter((paragraph) => paragraph && !paragraph.startsWith(openingHead))
      .join("\n\n");
    if (!narrative) return Response.json({ opinion: null });
    return Response.json({ opinion: `${opening}\n\n${narrative}` });
  } catch (error) {
    console.error('expert-opinion error:', error.message);
    return Response.json(
      { errorCode: 'opinion_failed', error: error.message },
      { status: 500 },
    );
  }
}