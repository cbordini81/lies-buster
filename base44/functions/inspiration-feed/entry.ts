import { createClientFromRequest } from 'npm:@base44/sdk@0.8.52';

// --- Rate limiting: 10 calls per IP per hour, best-effort in-memory ---
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const ipHits = new Map<string, number[]>();

function getClientIP(req: Request): string {
  const headers = req.headers;
  const fwd = headers.get('x-forwarded-for');
  if (fwd) return fwd.split(',')[0].trim();
  const real = headers.get('x-real-ip');
  if (real) return real.trim();
  const cf = headers.get('cf-connecting-ip');
  if (cf) return cf.trim();
  return 'unknown';
}

function rateLimitOk(ip: string): boolean {
  const now = Date.now();
  const hits = (ipHits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  if (hits.length >= MAX_PER_WINDOW) {
    ipHits.set(ip, hits);
    return false;
  }
  hits.push(now);
  ipHits.set(ip, hits);
  return true;
}

export default async function(req) {
  try {
    const clientIP = getClientIP(req);
    if (!rateLimitOk(clientIP)) {
      return Response.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    }

    const base44 = createClientFromRequest(req);

    const body = await req.json().catch(() => ({}));
    const text = String(body?.text || "").slice(0, 1200);
    const truthScore = Number(body?.truth_score) || 0;
    const deceitScore = Number(body?.deceit_score) || 0;
    const langRaw = (body?.lang || "en").toString();
    const lang = langRaw === "it" ? "it" : langRaw === "es" ? "es" : "en";

    if (!text || text.trim().length < 12) {
      return Response.json({ quotes: [] });
    }

    const verdict = lang === "it"
      ? `Punteggio verità ${truthScore}/100, inganno ${deceitScore}/100.`
      : lang === "es"
        ? `Puntuación de verdad ${truthScore}/100, engaño ${deceitScore}/100.`
        : `Truth score ${truthScore}/100, deceit ${deceitScore}/100.`;

    const prompt = lang === "it"
      ? `Sei una guida saggia e compassionevole, e scrivi con l'anima dei grandi cantautori. Lasciati ispirare dallo spirito lirico di artisti come U2, Queen, blink-182, Good Charlotte, INXS, Tiziano Ferro, Vasco Rossi, John Lennon, Amy Winehouse e Nirvana: la loro capacità di trasformare dolore in inno, dubbio in coraggio, solitudine in appartenenza. Leggi questo messaggio scritto all'utente e genera 4 brevi citazioni ispirazionali originali che rispondono al tono emotivo e ai temi del messaggio, con quella stessa voce cruda, poetica e diretta. Ogni citazione deve offrire conforto, chiarezza o forza interiore, in massimo 18 parole. Restituisci anche un tema di 2-4 parole per ciascuna.\n\nMessaggio:\n"""\n${text}\n"""\n\n${verdict}`
      : lang === "es"
        ? `Eres una guía sabia y compasiva, y escribes con el alma de los grandes cantautores. Inspírate en el espíritu lírico de artistas como U2, Queen, blink-182, Good Charlotte, INXS, Tiziano Ferro, Vasco Rossi, John Lennon, Amy Winehouse y Nirvana: su capacidad de transformar dolor en himno, duda en coraje, soledad en pertenencia. Lee este mensaje escrito al usuario y genera 4 citas inspiracionales originales y breves que respondan al tono emocional y a los temas del mensaje, con esa misma voz cruda, poética y directa. Cada cita debe ofrecer consuelo, claridad o fuerza interior, en máximo 18 palabras. Devuelve también un tema de 2-4 palabras para cada una.\n\nMensaje:\n"""\n${text}\n"""\n\n${verdict}`
        : `You are a wise, compassionate guide, and you write with the soul of the great songwriters. Draw inspiration from the lyrical spirit of artists like U2, Queen, blink-182, Good Charlotte, INXS, Tiziano Ferro, Vasco Rossi, John Lennon, Amy Winehouse, and Nirvana: their gift for turning pain into anthem, doubt into courage, loneliness into belonging. Read this message written to the user and generate 4 short original inspirational quotes that respond to the emotional tone and themes of the message, in that same raw, poetic, direct voice. Each quote should offer comfort, clarity, or inner strength, in 18 words or fewer. Also return a 2-4 word theme for each.\n\nMessage:\n"""\n${text}\n"""\n\n${verdict}`;

    const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          quotes: {
            type: "array",
            items: {
              type: "object",
              properties: {
                text: { type: "string" },
                theme: { type: "string" },
              },
              required: ["text", "theme"],
            },
          },
        },
        required: ["quotes"],
      },
    });

    const list = Array.isArray(res?.quotes) ? res.quotes.filter((q) => q && q.text) : [];
    return Response.json({ quotes: list.slice(0, 4) });
  } catch (error) {
    console.error('inspiration-feed error:', error.message);
    return Response.json({ error: error.message }, { status: 500 });
  }
}