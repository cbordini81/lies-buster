// Fraud and scam detection.
//
// The marker engine reads interpersonal deception — denial, blame-shifting,
// gaslighting, reality denial. It has no idea what a scam text is, and that is
// not a small gap: a textbook parcel-fee fraud came back at 4.2, "leans
// truthful", while a gaslighter scored 69. The engine was measuring the wrong
// thing, because a scam is written in flat, transactional, polite language.
//
// This reads the other half. A fraud message is built from a small set of
// shapes, and the shapes are what carry the meaning:
//
//   a payment demanded · a deadline · a consequence · an authority claimed ·
//   a link · credentials asked for · an account threatened · a prize offered
//
// Each shape is scored on its own and the score is the sum. No single shape is
// enough on its own — "I'll pay you back tomorrow" contains a payment and is
// not a scam — so the bands start above the heaviest single weight. An innocent
// message has to come back at zero, or the app is just noise.

const APOS = /['`´’‘‛′]/g;

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(APOS, "")
    .replace(/[^a-z0-9 ]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function has(text, phrase) {
  const p = norm(phrase);
  if (!p) return false;
  return text.includes(" " + p + " ") || text.startsWith(p + " ") || text.endsWith(" " + p) || text === p;
}

// The shapes a fraud takes. Weight is how much one shape alone tells you.
const SHAPES = [
  {
    id: "untraceable",
    weight: 26,
    label: "Untraceable payment",
    phrases: [
      "gift card", "gift cards", "itunes card", "apple card", "google play card",
      "steam card", "amazon card", "ebay card", "voucher code", "bitcoin", "btc",
      "crypto", "cryptocurrency", "usdt", "ethereum", "western union", "moneygram",
      "wire transfer", "bank transfer", "transfer the money", "send the money",
      // The same instruments, in the other two languages the app reads.
      "carta regalo", "buono regalo", "postepay", "ricarica postepay",
      "criptovaluta", "criptovalute", "bonifico", "bonifico bancario",
      "tarjeta regalo", "vale regalo", "criptomoneda", "criptomonedas",
      "transferencia", "transferencia bancaria",
    ],
  },
  {
    id: "credentials",
    weight: 24,
    label: "Asking for your details",
    phrases: [
      "confirm your details", "confirm your information", "confirm your identity",
      "verify your identity", "verify your account", "verify your details",
      "update your payment", "update your card", "update your billing",
      "update your details", "card details", "card number", "your cvv", "cvv",
      "your pin", "your password", "enter your password", "re enter your",
      "date of birth", "your full name and address", "confirm your card",
      "sign in to verify", "log in to verify", "login to verify",
      "validate your account",
      "conferma i tuoi dati", "conferma la tua identita", "verifica la tua identita",
      "verifica il tuo account", "verifica i tuoi dati", "aggiorna i tuoi dati",
      "dati della carta", "numero della carta", "codice cvv", "il tuo pin",
      "la tua password", "data di nascita",
      "confirma tus datos", "confirma tu identidad", "verifica tu identidad",
      "verifica tu cuenta", "actualiza tus datos", "datos de la tarjeta",
      "numero de tarjeta", "tu pin", "tu contrasena", "fecha de nacimiento",
    ],
  },
  {
    id: "payment",
    weight: 22,
    label: "Payment demand",
    phrases: [
      "pay", "payment", "paying", "paid", "fee", "fees", "surcharge",
      "outstanding", "outstanding balance", "balance due", "amount due",
      "redelivery fee", "customs fee", "handling fee", "clearance fee",
      "release fee", "admin fee", "settle", "remit", "invoice attached",
      "small fee", "unpaid", "owe", "owing",
      "paga", "pagare", "pagamento", "pagamenti", "tariffa", "tassa", "tasse",
      "saldo dovuto", "importo dovuto", "spese doganali", "non pagato", "debito",
      "pago", "pagar", "pago pendiente", "tarifa", "tasa", "tasas",
      "saldo pendiente", "importe pendiente", "gastos de aduana", "no pagado",
      "deuda",
    ],
  },
  {
    id: "urgency",
    weight: 20,
    label: "Countdown pressure",
    phrases: [
      "urgent", "urgently", "final notice", "final warning", "last chance",
      "last warning", "act now", "act immediately", "immediately", "right away",
      "within 24 hours", "within 48 hours", "within 12 hours", "within 2 hours",
      "within 24 hrs", "within 48 hrs", "within 72 hours", "within 7 days",
      "expires today", "expiring", "expires", "today only", "time is running out",
      "dont delay", "do not delay", "before midnight", "deadline", "asap",
      "hurry", "limited time", "final reminder", "second notice",
      "urgente", "avviso finale", "ultimo avviso", "ultima possibilita",
      "entro 24 ore", "entro 48 ore", "entro 12 ore", "entro 72 ore",
      "entro 7 giorni", "scade oggi", "in scadenza", "affrettati", "subito",
      "immediatamente", "non rimandare", "tempo limitato",
      "aviso final", "ultimo aviso", "ultima oportunidad", "dentro de 24 horas",
      "en 24 horas", "en 48 horas", "en 72 horas", "caduca hoy", "caduca",
      "date prisa", "ahora mismo", "inmediatamente", "no lo dejes",
      "tiempo limitado",
    ],
  },
  {
    id: "threat",
    weight: 20,
    label: "Threat of loss",
    phrases: [
      "failure to", "if you do not", "if you dont", "if we do not receive",
      "will result in", "will be returned to sender", "returned to sender",
      "return to sender", "will be disposed", "will be destroyed",
      "legal action", "further action", "permanently", "permanently blocked",
      "will be charged", "you will be charged", "penalty", "fine", "consequences",
      "cannot be undone", "avoid", "to avoid", "risk losing", "you will lose",
      "arrested", "you will be arrested", "will be arrested", "police action",
      "in caso contrario", "se non paghi", "se non rispondi", "ti verra addebitato",
      "verra addebitato", "sanzione", "multa", "conseguenze", "arresto",
      "verrai arrestato", "segnalato alle autorita", "bloccato permanentemente",
      "en caso contrario", "si no pagas", "se te cobrara", "sancion", "multa",
      "consecuencias", "arresto", "seras detenido", "denunciado",
      "bloqueado permanentemente",
    ],
  },
  {
    id: "suspension",
    weight: 18,
    label: "Account-threat",
    phrases: [
      "suspended", "will be suspended", "has been suspended", "will be closed",
      "has been closed", "will be limited", "has been limited", "restricted",
      "deactivated", "will be deactivated", "terminated", "will be terminated",
      "unusual activity", "suspicious activity", "unrecognised login",
      "unrecognized login", "unrecognised activity", "unrecognized activity",
      "security alert", "we noticed a login", "locked", "will be locked",
      "on hold", "temporarily blocked",
      "sospeso", "sospesa", "sospesi", "sospese", "verra sospeso",
      "bloccato", "bloccata", "limitato", "limitata", "disattivato",
      "disattivata", "attivita sospetta", "attivita insolita",
      "accesso non riconosciuto", "avviso di sicurezza",
      "suspendido", "suspendida", "sera suspendido", "bloqueado", "bloqueada",
      "limitado", "limitada", "desactivado", "desactivada",
      "actividad sospechosa", "actividad inusual",
      "inicio de sesion no reconocido", "alerta de seguridad",
    ],
  },
  {
    id: "lure",
    weight: 18,
    label: "Prize or refund lure",
    phrases: [
      "you have won", "youve won", "you won", "congratulations", "congrats",
      "claim your", "claim now", "you are eligible", "youre eligible",
      "you have been selected", "youve been selected", "selected to receive",
      "lottery", "prize", "free gift", "exclusive offer", "refund of",
      "refund is ready", "your refund", "rebate", "compensation",
      "you are owed", "unclaimed",
      "hai vinto", "complimenti", "hai diritto a", "sei stato selezionato",
      "sei stata selezionata", "premio", "regalo gratuito", "offerta esclusiva",
      "rimborso", "il tuo rimborso", "risarcimento", "non riscosso",
      "has ganado", "enhorabuena", "tienes derecho a", "has sido seleccionado",
      "premio", "regalo gratis", "oferta exclusiva", "reembolso",
      "tu reembolso", "compensacion", "no reclamado",
    ],
  },
  {
    id: "authority",
    weight: 14,
    label: "Claimed authority",
    phrases: [
      "australia post", "auspost", "usps", "dhl", "fedex", "ups", "royal mail",
      "parcel", "parcels", "package", "packages", "courier", "delivery",
      "customs", "border force", "ato", "australian taxation office",
      "tax office", "irs", "hmrc", "inland revenue", "medicare", "centrelink",
      "mygov", "service nsw", "commonwealth bank", "commbank", "westpac", "anz",
      "nab", "paypal", "apple id", "netflix", "amazon", "microsoft", "telstra",
      "optus", "linkt", "e toll", "etoll", "transurban", "energy australia",
      "origin energy", "agl", "your bank", "the bank",
      "posta", "poste italiane", "corriere", "corrieri", "pacco", "pacchi",
      "spedizione", "dogana", "agenzia delle entrate", "inps", "banca",
      "unicredit", "intesa sanpaolo", "il tuo conto",
      "correos", "mensajeria", "paquete", "paquetes", "envio", "aduana",
      "agencia tributaria", "hacienda", "seguridad social", "banco",
      "santander", "bbva", "caixabank", "tu cuenta",
    ],
  },
  {
    id: "link",
    weight: 14,
    label: "Link to click",
    phrases: [
      "click here", "click the link", "click this link", "click below",
      "tap here", "tap the link", "follow this link", "open the link",
      "visit the link", "use the link below", "link below",
      "clicca qui", "clicca il link", "haz clic aqui", "haz clic en el enlace",
    ],
  },
];

// A bare address is the same shape as "click here": the message wants you off
// the app and onto a page it controls.
const LINK_RE = /\bhttps?:\/\/|\bwww\.|\b[a-z0-9][a-z0-9-]{0,40}\.(com|net|org|au|ly|xyz|top|info|ru|cn|co|io|app|site|online|shop|link|click)\b/i;

const SHORTENERS = /\b(bit\.ly|tinyurl|t\.co|goo\.gl|ow\.ly|cutt\.ly|rb\.gy|is\.gd|shorturl|rebrand\.ly|tiny\.cc)\b/i;

const SUMMARIES = {
  en: {
    high: "This is not a lie told by someone who knows you — it is a scam. It demands payment, sets a deadline and threatens a consequence, which is the shape of a fraud message. Do not pay, do not click, and do not reply.",
    moderate: "Parts of this follow the pattern of a fraud message: a payment or a link, dressed up with a deadline. Treat anything it asks you to pay or click with suspicion.",
  },
  it: {
    high: "Non è una bugia detta da qualcuno che ti conosce: è una truffa. Chiede un pagamento, impone una scadenza e minaccia una conseguenza. Non pagare, non cliccare, non rispondere.",
    moderate: "Una parte di questo messaggio segue lo schema di una truffa: un pagamento o un link, con una scadenza. Tratta con sospetto tutto ciò che ti chiede di pagare o aprire.",
  },
  es: {
    high: "No es una mentira de alguien que te conoce: es una estafa. Exige un pago, impone un plazo y amenaza con una consecuencia. No pagues, no hagas clic, no respondas.",
    moderate: "Parte de este mensaje sigue el patrón de una estafa: un pago o un enlace, con un plazo. Desconfía de todo lo que te pida pagar o abrir.",
  },
};

/**
 * Reads a message for the shapes a fraud takes.
 *
 * Returns a score, a band, and the shapes that fired — the shapes are named the
 * way a person would name them, because they are what the reader is shown.
 */
export function detectScam(rawText, lang = "en") {
  const raw = String(rawText || "");
  const text = " " + norm(raw) + " ";

  const signals = [];
  let score = 0;

  for (const shape of SHAPES) {
    const hit = shape.phrases.find((p) => has(text, p));
    if (!hit) continue;
    signals.push({ id: shape.id, label: shape.label, weight: shape.weight, match: hit });
    score += shape.weight;
  }

  // An address, or a shortened one, counts as the link shape whether or not the
  // message also says "click here" — but only once.
  const hasLinkShape = signals.some((s) => s.id === "link");
  if (!hasLinkShape && (LINK_RE.test(raw) || SHORTENERS.test(raw))) {
    signals.push({ id: "link", label: "Link to click", weight: 14, match: "a link" });
    score += 14;
  }

  score = Math.min(100, score);

  // Two shapes is where a message stops reading like a person and starts
  // reading like a form letter. One shape alone never reaches a band.
  const band = score >= 55 ? "high" : score >= 35 ? "moderate" : "none";
  const summary = band === "none" ? "" : SUMMARIES[lang]?.[band] || SUMMARIES.en[band];

  return { score, band, signals, summary };
}