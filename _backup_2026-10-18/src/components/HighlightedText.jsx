import React from "react";

// Renders the analyzed text with trigger words underlined in red.
export default function HighlightedText({ text, spans = [] }) {
  if (!text) return null;

  const parts = [];
  let cursor = 0;
  spans.forEach((s, i) => {
    if (s.start > cursor) {
      parts.push(<span key={`t-${i}`}>{text.slice(cursor, s.start)}</span>);
    }
    parts.push(
      <span
        key={`h-${i}`}
        className="text-rose-600 font-medium"
        style={{ textDecoration: "underline", textDecorationColor: "#f43f5e", textUnderlineOffset: "3px", textDecorationThickness: "2px" }}
      >
        {text.slice(s.start, s.end)}
      </span>
    );
    cursor = s.end;
  });
  if (cursor < text.length) {
    parts.push(<span key="tail">{text.slice(cursor)}</span>);
  }

  return <p className="text-[15px] leading-relaxed text-slate-700 whitespace-pre-wrap break-words">{parts}</p>;
}