// Runs the deception engine. The marker lists, the severity weights and the
// scoring live only in base44/shared/deception and are bundled into this
// function — never into the browser. The app sends text, this answers with the
// finished result.
// engine build: blame-naming (65) + sacrifice ledger (83)
import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { analyzeText } from "../../shared/deception/engine.js";
import { createRateLimiter, getClientIP } from "../../shared/rateLimit.ts";

const LANGS = new Set(["en", "it", "es"]);
const MAX_CHARS = 20000;

// A visitor with no account uses the analyser too — it is the app's opening
// screen, and nothing is asked of them until they want to keep a result — so
// the anonymous path is capped per hour instead of being refused outright.
const allowGuest = createRateLimiter(40);

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth
      .me()
      .catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user && !allowGuest(getClientIP(req))) {
      return Response.json(
        { error: "Too many analyses from this connection. Please try again later." },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const text = typeof body.text === "string" ? body.text : "";
    const lang = LANGS.has(body.lang) ? body.lang : "en";

    if (!text.trim()) return Response.json({ error: "text is required" }, { status: 400 });
    if (text.length > MAX_CHARS) return Response.json({ error: "text is too long" }, { status: 413 });

    return Response.json(analyzeText(text, lang));
  } catch (error) {
    console.error("deceptionAnalyze failed", error?.message);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}