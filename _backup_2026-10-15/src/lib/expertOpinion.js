import { base44 } from "@/api/base44Client";

const THEMES = {
  emotionalManipulation: { label: { en: "emotional manipulation", it: "manipolazione emotiva", es: "manipulación emocional" }, nums: [5, 24, 37, 39, 40, 36] },
  defensiveness: { label: { en: "defensiveness and evasion", it: "difensività ed evasione", es: "defensividad y evasión" }, nums: [27, 31, 32, 34, 46] },
  overAssertion: { label: { en: "over-asserted sincerity", it: "sincerità troppo rivendicata", es: "sinceridad demasiado reivindicada" }, nums: [26, 30, 38] },
  aggression: { label: { en: "aggression or hostility", it: "aggressività o ostilità", es: "agresividad u hostilidad" }, nums: [1, 16, 18, 45] },
  inconsistency: { label: { en: "internal inconsistency", it: "incoerenza interna", es: "incoherencia interna" }, nums: [41, 42, 43, 25] },
  overExplanation: { label: { en: "over-explanation", it: "spiegazione eccessiva", es: "explicación excesiva" }, nums: [33, 15, 17] },
  dismissiveGaslighting: { label: { en: "dismissive or gaslighting language", it: "linguaggio sminuente o gaslighting", es: "lenguaje minimizador o gaslighting" }, nums: [47, 48, 49, 50, 10, 13] },
};

export function buildFallbackOpinion(parameters, subjectName, lang) {
  const writer = subjectName?.trim() || (lang === "it" ? "chi ha scritto" : lang === "es" ? "quien escribió" : "the writer");
  const triggered = new Set((parameters || []).filter((p) => p.triggered).map((p) => p.number));
  if (triggered.size === 0) {
    if (lang === "it")
      return `Questo messaggio si legge pulito. Niente esitazioni, niente contraddizioni, nessun segno che ${writer} stia cercando di pilotare come vedi le cose — il linguaggio è diretto e coerente, e questo vale la pena notarlo. Un messaggio che non ti chiede di leggere tra le righe è un messaggio che ti affida la verità. Prendilo per quello che dice, e lascialo essere semplice.`;
    if (lang === "es")
      return `Este mensaje se lee limpio. Sin titubeos, sin contradicciones, sin señales de que ${writer} esté intentando dirigir cómo ves las cosas — el lenguaje es directo y coherente, y eso vale la pena notarlo. Un mensaje que no te pide leer entre líneas es un mensaje que te confía la verdad. Tómalo por lo que dice, y déjalo ser simple.`;
    return `This one reads clean. No hedging, no contradiction, no sign that ${writer} is working to steer how you see things — the language is direct and consistent, and that's worth noticing. A message that doesn't ask you to read between the lines is a message that trusts you with the truth. Take it at face value, and let it be easy.`;
  }
  const themeHits = [];
  for (const theme of Object.values(THEMES)) {
    const count = theme.nums.filter((n) => triggered.has(n)).length;
    if (count > 0) themeHits.push({ label: theme.label[lang], count });
  }
  themeHits.sort((a, b) => b.count - a.count);
  const top = themeHits.slice(0, 2).map((t) => t.label);
  const n = triggered.size;
  const lead = lang === "it"
    ? (n <= 3 ? "Un paio di segnali sottili sono emersi" : n <= 9 ? "Un leggero gruppo di segnali è apparso" : n <= 16 ? "Un pattern costante di segnali è presente" : n <= 25 ? "Un pattern forte e coordinato di segnali è presente" : n <= 32 ? "Una densità pesante di segnali è presente" : "Una concentrazione travolgente di segnali è presente")
    : lang === "es"
      ? (n <= 3 ? "Un par de señales sutiles surgieron" : n <= 9 ? "Un ligero grupo de señales apareció" : n <= 16 ? "Un patrón constante de señales está presente" : n <= 25 ? "Un patrón fuerte y coordinado de señales está presente" : n <= 32 ? "Una densidad pesada de señales está presente" : "Una concentración abrumadora de señales está presente")
      : (n <= 3 ? "A couple of subtle markers surfaced" : n <= 9 ? "A light cluster of markers appeared" : n <= 16 ? "A steady pattern of markers is present" : n <= 25 ? "A strong, coordinated pattern of markers is present" : n <= 32 ? "A heavy density of markers is present" : "An overwhelming concentration of markers is present");
  const body = top.length === 0
    ? (lang === "it" ? "c'è qualcosa nel wording che ti chiede di rallentare e guardare due volte." : lang === "es" ? "hay algo en el wording que te pide frenar y mirar dos veces." : "there's something in the wording that asks you to slow down and look twice.")
    : top.length === 1
      ? (lang === "it" ? `il segnale dominante è ${top[0]}.` : lang === "es" ? `la señal dominante es ${top[0]}.` : `the dominant signal is ${top[0]}.`)
      : (lang === "it" ? `i segnali dominanti sono ${top[0]} e ${top[1]}.` : lang === "es" ? `las señales dominantes son ${top[0]} y ${top[1]}.` : `the dominant signals are ${top[0]} and ${top[1]}.`);
  if (lang === "it")
    return `${lead}, e ${body} Non è un verdetto su di te — è una lettura della strada che ${writer} sta percorrendo. Il wording sta facendo qualcosa, e ora puoi vedere cosa. Leggilo chiaro, mantieni la tua posizione, e ricorda: ciò che qualcun altro ti invia dice più di dove si trova quella persona che di dove ti trovi tu.`;
  if (lang === "es")
    return `${lead}, y ${body} No es un veredicto sobre ti — es una lectura del camino que ${writer} está recorriendo. El wording está haciendo algo, y ahora puedes ver qué. Léelo claro, mantén tu posición, y recuerda: lo que alguien más te envía dice más sobre dónde está esa persona que sobre dónde estás tú.`;
  return `${lead}, and ${body} That's not a verdict on you — it's a read on the road ${writer} is traveling. The wording is doing something, and now you can see what. Read it clear, hold your ground, and remember: what someone else sends your way says more about where they are than about where you stand.`;
}

const _opinionCache = new Map();
const _whyCache = new Map();
const sig = (result, lang) => `${(result?.text || "").length}-${result?.truth_score}-${result?.deceit_score}-${lang}`;

export async function fetchExpertOpinion(result, subjectName, lang) {
  const key = sig(result, lang);
  if (!_opinionCache.has(key)) {
    _opinionCache.set(key, _fetchExpertOpinion(result, subjectName, lang).catch((e) => { _opinionCache.delete(key); throw e; }));
  }
  return _opinionCache.get(key);
}

async function _fetchExpertOpinion(result, subjectName, lang) {
  const triggeredParams = (result.parameters || []).filter((p) => p.triggered);
  if (triggeredParams.length === 0) {
    return buildFallbackOpinion(result.parameters, subjectName, lang);
  }

  try {
    const res = await base44.functions.invoke("expert-opinion", {
      result: { text: result?.text || "", parameters: result?.parameters || [], truth_score: result?.truth_score, deceit_score: result?.deceit_score },
      subjectName,
      lang,
    });
    if (res?.data?.opinion) return res.data.opinion;
  } catch (_) {}
  return buildFallbackOpinion(result.parameters, subjectName, lang);
}

export async function fetchWhyVerdict(result, lang) {
  const key = sig(result, lang);
  if (!_whyCache.has(key)) {
    _whyCache.set(key, _fetchWhyVerdict(result, lang));
  }
  return _whyCache.get(key);
}

async function _fetchWhyVerdict(result, lang) {
  try {
    const res = await base44.functions.invoke("explain-deception", {
      text: result?.text || "",
      parameters: result?.parameters || [],
      verdict: result?.truth_score >= 50 ? "truthful" : "deceitful",
      deceitScore: result?.deceit_score ?? 0,
      truthScore: result?.truth_score ?? 0,
      lang,
    });
    return res.data;
  } catch (_) {
    return null;
  }
}