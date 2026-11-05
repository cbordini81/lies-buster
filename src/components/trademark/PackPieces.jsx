import React from "react";

// The printable sheet every page of the pack is built on. It is deliberately
// light-on-white whatever the app theme is doing: the pack is meant to be
// printed or saved as a PDF, and a dark screen would waste ink and read badly
// on paper.
export function Sheet({ id, kicker, page, title, subtitle, children }) {
  return (
    <section id={id} className="tm-sheet bg-white text-neutral-900 border border-neutral-300 shadow-sm rounded-sm px-6 py-7 sm:px-10 sm:py-10 mb-8 scroll-mt-4">
      <header className="flex items-start justify-between gap-4 border-b border-neutral-300 pb-3 mb-6">
        <div>
          <p className="text-[9px] font-semibold tracking-[0.22em] uppercase text-neutral-500">
            {kicker || "Lies Buster · Trade mark filing pack · Australia"}
          </p>
          <h2 className="mt-1.5 text-lg font-semibold tracking-tight leading-tight">{title}</h2>
          {subtitle && <p className="text-[11px] text-neutral-600 mt-1 leading-snug max-w-lg">{subtitle}</p>}
        </div>
        <span className="text-[10px] font-mono text-neutral-400 shrink-0 pt-0.5">{page}</span>
      </header>
      <div className="space-y-6 text-[12.5px] leading-relaxed">{children}</div>
    </section>
  );
}

export function Section({ n, title, children }) {
  return (
    <div className="space-y-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-neutral-900 border-b border-neutral-200 pb-1">
        {n && <span className="text-neutral-400 mr-2">{n}</span>}
        {title}
      </h3>
      <div className="space-y-2 text-neutral-800">{children}</div>
    </div>
  );
}

// A ruled line to write on by hand, or to type over before printing.
export function Field({ label, hint, wide }) {
  return (
    <div className={wide ? "sm:col-span-2" : ""}>
      <p className="text-[9.5px] font-semibold uppercase tracking-[0.12em] text-neutral-500">{label}</p>
      <div className="mt-6 border-b border-dotted border-neutral-400" />
      {hint && <p className="text-[10px] text-neutral-500 mt-1 leading-snug">{hint}</p>}
    </div>
  );
}

export function LogTable({ head, rows = [], blank = 0 }) {
  return (
    <table className="w-full border-collapse text-[11px]">
      <thead>
        <tr>
          {head.map((h) => (
            <th key={h} className="text-left font-semibold uppercase tracking-wider text-[9px] text-neutral-500 border-b border-neutral-300 pb-1.5 pr-3">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={i} className="align-top">
            {row.map((cell, j) => (
              <td key={j} className="border-b border-neutral-200 py-1.5 pr-3 text-neutral-800">
                {cell}
              </td>
            ))}
          </tr>
        ))}
        {Array.from({ length: blank }).map((_, i) => (
          <tr key={`blank-${i}`}>
            {head.map((h, j) => (
              <td key={j} className="border-b border-dotted border-neutral-300 py-3 pr-3" />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function Callout({ children, strong }) {
  return (
    <div className={`border-l-2 pl-3 py-1.5 text-[11.5px] leading-relaxed ${strong ? "border-neutral-900 bg-neutral-50" : "border-neutral-300"}`}>
      {children}
    </div>
  );
}

export function Bullets({ items }) {
  return (
    <ul className="space-y-1">
      {items.map((item) => (
        <li key={item} className="flex gap-2">
          <span className="text-neutral-400 shrink-0">—</span>
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}

export function TickList({ items }) {
  return (
    <ul className="space-y-2">
      {items.map((item) => (
        <li key={item} className="flex gap-2.5 items-start">
          <span className="mt-0.5 h-3 w-3 border border-neutral-500 shrink-0 print:border-neutral-700" />
          <span>{item}</span>
        </li>
      ))}
    </ul>
  );
}