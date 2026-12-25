import { Check, ExternalLink, Loader2, Zap } from "lucide-react";

// Step two: the switch itself.
//
// Agreeing used to close the card and drop the person into Android's settings
// with nothing said, which is where a feature goes to be abandoned — the list
// of services, a sub-page, a switch, all unnamed. This screen stays open behind
// the settings page and says the three taps in order, then watches the phone
// until the switch is really on.
export default function ChipGuide({ text, enabled, onOpen, onDone, onSkip }) {
  if (enabled) {
    return (
      <div className="text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/15">
          <Check className="h-6 w-6 text-emerald-400" />
        </div>
        <h2
          id="one-tap-disclosure-title"
          className="mt-3 text-base font-semibold tracking-tight text-white"
        >
          {text.doneTitle}
        </h2>
        <p className="mt-1 text-[13px] leading-relaxed text-neutral-400">{text.doneLead}</p>
        <button
          type="button"
          onClick={onDone}
          className="mt-4 w-full rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-4 py-3 text-[14px] font-semibold text-neutral-950 active:scale-95"
        >
          {text.done}
        </button>
      </div>
    );
  }

  return (
    <>
      <div className="flex items-start gap-3">
        <Zap className="mt-0.5 h-5 w-5 shrink-0 text-gold-light" />
        <div className="min-w-0">
          <h2
            id="one-tap-disclosure-title"
            className="text-base font-semibold tracking-tight text-white"
          >
            {text.guideTitle}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-neutral-400">{text.guideLead}</p>
        </div>
      </div>

      <ol className="mt-4 space-y-2">
        {text.guideSteps.map((step, index) => (
          <li key={step} className="flex gap-2.5 text-[13px] leading-relaxed text-neutral-300">
            <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gold/15 text-[11px] font-semibold text-gold-light">
              {index + 1}
            </span>
            <span>{step}</span>
          </li>
        ))}
      </ol>

      <p className="mt-4 flex items-center gap-2 text-[12px] text-neutral-500">
        <Loader2 className="h-3.5 w-3.5 animate-spin" />
        {text.waiting}
      </p>

      <div className="mt-4 flex flex-col gap-2">
        <button
          type="button"
          onClick={onOpen}
          className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-b from-gold-light via-gold to-gold-deep px-4 py-3 text-[14px] font-semibold text-neutral-950 active:scale-95"
        >
          <ExternalLink className="h-4 w-4" />
          {text.openAgain}
        </button>
        <button
          type="button"
          onClick={onSkip}
          className="w-full rounded-lg border border-neutral-800 px-4 py-2.5 text-[13px] font-medium text-neutral-400 active:scale-95"
        >
          {text.skip}
        </button>
      </div>
    </>
  );
}