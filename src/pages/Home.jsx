import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { ShieldCheck, ShieldAlert, ScanLine, RotateCcw, Sparkles } from "lucide-react";
import AnalysisResults from "@/components/AnalysisResults";

const SAMPLE = "I was at home the entire evening. I didn't see anyone, I didn't speak to anyone, and I certainly didn't go anywhere near the building. I swear on my life. Why would I even do something like that? I barely even know the guy, honestly.";

export default function Home() {
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const runAnalysis = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const prompt = `You are an expert forensic linguist and deception analyst. Analyze the following text message or email and assess the likelihood that the author is being deceitful.

Text to analyze:
"""
${text}
"""

Evaluate the text across these deception-detection parameters, scoring each from 0 to 100 where 0 = strongly indicates truthfulness and 100 = strongly indicates deception. Provide a short justification for each score:

1. Evasive Language — avoidance of direct answers, deflection, subject changes.
2. Hedging & Qualifiers — excessive qualifiers ("maybe", "I think", "sort of") that weaken commitment.
3. Over-Specificity — unnecessary, implausible detail meant to artificially bolster credibility.
4. Inconsistent Pronoun Usage — dropping or shifting first-person pronouns, distancing from the statement.
5. Contradictions or Logical Gaps — internal inconsistencies or implausible claims.
6. Distancing & Minimization — passive voice, euphemisms, minimizing responsibility.
7. Defensive Posturing — preemptive denial, challenging the questioner, protesting too much.
8. Emotional Incongruence — tone or affect that doesn't match the content of the message.
9. Unnatural Temporal Flow — disordered, repetitive, or rehearsed recounting of events.

Then provide:
- "truth_score": overall estimated probability (0-100) that the text is TRUTHFUL (0 = certainly lying, 100 = certainly truthful).
- "deceit_score": 100 minus the truth score.
- "summary": a 2-3 sentence plain-language verdict.
- "confidence": your confidence in the assessment (0-100).

Return ONLY the structured JSON.`;

      const schema = {
        type: "object",
        properties: {
          parameters: {
            type: "array",
            items: {
              type: "object",
              properties: {
                name: { type: "string" },
                score: { type: "number" },
                explanation: { type: "string" },
              },
              required: ["name", "score", "explanation"],
            },
          },
          truth_score: { type: "number" },
          deceit_score: { type: "number" },
          summary: { type: "string" },
          confidence: { type: "number" },
        },
        required: ["parameters", "truth_score", "deceit_score", "summary", "confidence"],
      };

      const res = await base44.integrations.Core.InvokeLLM({
        prompt,
        response_json_schema: schema,
      });
      setResult(res);
    } catch (e) {
      setError(e?.message || "Analysis failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setText("");
    setResult(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center shadow-sm">
            <ScanLine className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 leading-none">Veritas</h1>
            <p className="text-xs text-slate-500 mt-0.5">Deception analysis for text & email</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 py-8">
        {/* Intro */}
        <div className="mb-7">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 leading-tight">
            Is the writer telling the truth?
          </h2>
          <p className="mt-2 text-slate-500 text-[15px] leading-relaxed">
            Paste a text message or email below. Veritas analyzes it across nine linguistic and psychological parameters and estimates the likelihood that the author is being truthful or deceitful.
          </p>
        </div>

        {/* Input card */}
        <Card className="p-5 shadow-sm border-slate-200/80 rounded-2xl">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the message or email you want to analyze…"
            className="min-h-[180px] resize-y border-0 focus-visible:ring-0 text-[15px] leading-relaxed text-slate-800 placeholder:text-slate-400"
            disabled={loading}
          />
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{text.length} characters</span>
              {!text && !result && (
                <button
                  onClick={() => setText(SAMPLE)}
                  className="text-xs text-slate-500 hover:text-slate-900 underline underline-offset-2 decoration-slate-300"
                >
                  Try a sample
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              {(text || result) && (
                <Button variant="ghost" size="sm" onClick={reset} disabled={loading} className="text-slate-500 hover:text-slate-900">
                  <RotateCcw className="w-4 h-4 mr-1.5" /> Clear
                </Button>
              )}
              <Button
                onClick={runAnalysis}
                disabled={loading || !text.trim()}
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-full"
              >
                {loading ? (
                  <><Sparkles className="w-4 h-4 mr-2 animate-pulse" /> Analyzing…</>
                ) : (
                  <><ShieldCheck className="w-4 h-4 mr-2" /> Analyze</>
                )}
              </Button>
            </div>
          </div>
        </Card>

        {/* Error */}
        {error && (
          <div className="mt-5 flex items-start gap-2.5 p-4 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">
            <ShieldAlert className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading skeleton */}
        {loading && !result && (
          <div className="mt-6 space-y-3">
            <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="h-16 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="h-16 rounded-2xl bg-slate-100 animate-pulse" />
          </div>
        )}

        {/* Results */}
        {result && !loading && <AnalysisResults result={result} />}
      </main>

      <footer className="max-w-3xl mx-auto px-5 py-8 text-center">
        <p className="text-xs text-slate-400 leading-relaxed">
          Veritas provides a linguistic analysis for informational purposes only. It is not a lie detector and should not be used as evidence in legal, employment, or personal decisions.
        </p>
      </footer>
    </div>
  );
}