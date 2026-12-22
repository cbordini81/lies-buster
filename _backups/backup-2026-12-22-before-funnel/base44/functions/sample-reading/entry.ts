// The sample reading behind "See a sample reading".
//
// It runs the same engine as deceptionAnalyze, but on the app's own message
// rather than the visitor's. So it is free in every sense: it spends none of the
// visitor's two free analyses, it is never recorded as something a visitor
// brought, and there is nothing to abuse — only a language and a place in the
// rotation come in, and nothing a caller sends is ever analysed here.
import { analyzeText } from "../../shared/deception/engine.js";
import { scoreAnalysis } from "../../shared/deception/score.js";
import { sampleAt, sampleCount } from "../../shared/deception/samples.js";

const LANGS = new Set(["en", "it", "es"]);

export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const lang = LANGS.has(body.lang) ? body.lang : "en";

    // Where the rotation stands is sent by the browser, so every tap brings the
    // next message even when a freshly started instance answers it. Anything
    // odd simply wraps round to a message in the list.
    const count = sampleCount(lang);
    const text = sampleAt(lang, body.index);
    const index = count ? ((Math.trunc(Number(body.index)) || 0) % count + count) % count : 0;
    const analyzed = analyzeText(text, lang);
    const result = { ...analyzed, ...scoreAnalysis(analyzed.parameters, lang) };

    return Response.json({ text, result, index, count });
  } catch (error) {
    console.error("sample-reading failed", error?.message);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}