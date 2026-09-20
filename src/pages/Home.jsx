import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ShieldCheck, ScanLine, RotateCcw, Sparkles } from "lucide-react";
import { analyzeText } from "@/lib/deceptionAnalyzer";
import AnalysisResults from "@/components/AnalysisResults";

const SAMPLE = "Listen, I don't even know where to start. You don't know what it's like. I have a kind heart, I really do. I was at home the whole time, I swear. Mom is sick again, and honestly the money situation is just... I can't even. You said you'd understand but you don't. Forget it. Never contact me again. I'm hurt. You hurt me. I can't believe it. Are you serious?? I thought you were different. Come on now babe, just trust me. I have a kind heart...";

export default function Home() {
  const [text, setText] = useState("");
  const [result, setResult] = useState(null);

  const runAnalysis = () => {
    if (!text.trim()) return;
    setResult(analyzeText(text));
  };

  const reset = () => {
    setText("");
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      <header className="border-b border-slate-200/70 bg-white/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-5 py-4 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-slate-900 flex items-center justify-center shadow-sm">
            <ScanLine className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-900 leading-none">Veritas</h1>
            <p className="text-xs text-slate-500 mt-0.5">Deception analysis across 25 parameters</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-5 py-8">
        <div className="mb-7">
          <h2 className="text-3xl font-semibold tracking-tight text-slate-900 leading-tight">Is the writer telling the truth?</h2>
          <p className="mt-2 text-slate-500 text-[15px] leading-relaxed">
            Paste a text message or email below. Veritas checks it against 25 specific linguistic and behavioral indicators and estimates how likely the author is being truthful or deceitful.
          </p>
        </div>

        <Card className="p-5 shadow-sm border-slate-200/80 rounded-2xl">
          <Textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Paste the message or email you want to analyze…"
            className="min-h-[180px] resize-y border-0 focus-visible:ring-0 text-[15px] leading-relaxed text-slate-800 placeholder:text-slate-400"
          />
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-slate-100">
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-400">{text.length} characters</span>
              {!text && !result && (
                <button onClick={() => setText(SAMPLE)} className="text-xs text-slate-500 hover:text-slate-900 underline underline-offset-2 decoration-slate-300">
                  Try a sample
                </button>
              )}
            </div>
            <div className="flex items-center gap-2">
              {(text || result) && (
                <Button variant="ghost" size="sm" onClick={reset} className="text-slate-500 hover:text-slate-900">
                  <RotateCcw className="w-4 h-4 mr-1.5" /> Clear
                </Button>
              )}
              <Button onClick={runAnalysis} disabled={!text.trim()} className="bg-slate-900 hover:bg-slate-800 text-white rounded-full">
                <ShieldCheck className="w-4 h-4 mr-2" /> Analyze
              </Button>
            </div>
          </div>
        </Card>

        {result && <AnalysisResults result={result} />}
      </main>

      <footer className="max-w-3xl mx-auto px-5 py-8 text-center">
        <p className="text-xs text-slate-400 leading-relaxed">
          Veritas provides a linguistic analysis for informational purposes only. It is not a lie detector and should not be used as evidence in legal, employment, or personal decisions.
        </p>
      </footer>
    </div>
  );
}