import React, { useState } from "react";
import { Copy, Check } from "lucide-react";

// A paste-ready block with a copy button. The button never prints, so the
// printed sheet carries only the text itself.
export default function CopyText({ text, label = "Copy this text" }) {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      // The browser refused clipboard access; the text is still on the sheet.
    }
  };

  return (
    <div className="border border-neutral-300">
      <div className="flex items-center justify-between gap-3 border-b border-neutral-300 bg-neutral-100 px-3 py-1.5 print:hidden">
        <span className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-neutral-500">
          Paste-ready
        </span>
        <button
          onClick={copy}
          className="inline-flex items-center gap-1.5 rounded-full border border-neutral-400 bg-white px-2.5 py-0.5 text-[10.5px] font-semibold text-neutral-800 hover:bg-neutral-50 active:scale-95 transition"
        >
          {copied ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
          {copied ? "Copied" : label}
        </button>
      </div>
      <pre className="whitespace-pre-wrap break-words bg-white px-3 py-3 font-body text-[10.5px] leading-relaxed text-neutral-900">
        {text}
      </pre>
    </div>
  );
}