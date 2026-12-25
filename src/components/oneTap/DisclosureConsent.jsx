import { ShieldCheck } from "lucide-react";

// Step one: the disclosure itself. Every declaration Play requires is here —
// what is read, what is never read, what leaves the phone, how it is turned
// off, and each data type with its purpose — said once each and in short lines,
// because the same content twice is what made this a wall nobody reads.
export default function DisclosureConsent({ text, onAgree, onCancel }) {
  return (
    <>
      <div className="flex items-start gap-3">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-gold-light" />
        <div className="min-w-0">
          <h2
            id="one-tap-disclosure-title"
            className="text-base font-semibold tracking-tight text-white"
          >
            {text.title}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-neutral-400">{text.lead}</p>
        </div>
      </div>

      <ul className="mt-4 space-y-2">
        {text.points.map(([label, detail]) => (
          <li key={label} className="text-[13px] leading-relaxed text-neutral-400">
            <span className="font-semibold text-neutral-200">{label}. </span>
            {detail}
          </li>
        ))}
      </ul>

      <div className="mt-4 rounded-xl border border-neutral-800 bg-neutral-950/60 p-3">
        <p className="text-[11.5px] font-semibold uppercase tracking-wide text-neutral-300">
          {text.dataLabel}
        </p>
        <ul className="mt-2 space-y-1.5">
          {text.dataRows.map(([label, detail]) => (
            <li key={label} className="text-[12.5px] leading-relaxed text-neutral-400">
              <span className="font-semibold text-neutral-200">{label}. </span>
              {detail}
            </li>
          ))}
        </ul>
        <p className="mt-2 text-[12px] leading-relaxed text-neutral-500">{text.note}</p>
        <a
          href="/privacy"
          className="mt-1 inline-block text-[12px] font-medium text-gold-light underline underline-offset-2"
        >
          {text.privacy}
        </a>
      </div>

      {/* Said before the tap, so the screen that follows is expected instead of
          arriving as a surprise. */}
      <p className="mt-4 rounded-lg border border-gold/30 bg-gold/5 px-3 py-2 text-[12.5px] leading-relaxed text-gold-light">
        {text.next}
      </p>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={onAgree}
          className="w-full rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-4 py-3 text-[14px] font-semibold text-neutral-950 active:scale-95"
        >
          {text.agree}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="w-full rounded-lg border border-neutral-800 px-4 py-2.5 text-[13px] font-medium text-neutral-400 active:scale-95"
        >
          {text.cancel}
        </button>
      </div>
    </>
  );
}