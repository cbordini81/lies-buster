// The sample reading behind "See a sample reading".
//
// It runs the same engine as deceptionAnalyze, but on the app's own message
// rather than the visitor's. So it is free in every sense: it spends none of the
// visitor's two free analyses, it is never recorded as something a visitor
// brought, and there is nothing to abuse — only a language comes in, and nothing
// a caller sends is ever analysed here.
import { analyzeText } from "../../shared/deception/engine.js";
import { scoreAnalysis } from "../../shared/deception/score.js";
import { nextSample } from "../../shared/deception/samples.js";

const LANGS = new Set(["en", "it", "es"]);

export default async function (req: Request): Promise<Response> {
  try {
    const body = await req.json().catch(() => ({}));
    const lang = LANGS.has(body.lang) ? body.lang : "en";

    const text = nextSample(lang);
    const analyzed = analyzeText(text, lang);
    const result = { ...analyzed, ...scoreAnalysis(analyzed.parameters, lang) };

    return Response.json({ text, result });
  } catch (error) {
    console.error("sample-reading failed", error?.message);
    return Response.json({ error: error?.message }, { status: 500 });
  }
}