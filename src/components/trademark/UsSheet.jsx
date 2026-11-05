import React from "react";
import { Image } from "@/components/ui/image";
import { Sheet, Section, LogTable, Callout, Bullets, TickList } from "@/components/trademark/PackPieces";
import { BRAND } from "@/components/trademark/packContent";
import LogoDownload from "@/components/trademark/LogoDownload";
import { US_BASIS, US_FEES, US_CLASSES, US_HANDOVER, US_TIMELINE, US_DOCKET } from "@/components/trademark/usContent";

// The United States brief. It is written as a handover pack rather than a
// walkthrough, because an applicant outside the US is legally required to be
// represented by a US-licensed attorney — so the value here is having every
// answer that attorney will ask for on one page.
export default function UsSheet() {
  return (
    <Sheet
      id="sheet-9"
      kicker="Lies Buster · Trade mark filing pack · United States"
      page="9 / 10"
      title="Filing in the United States"
      subtitle="A US-licensed attorney is legally required for an applicant based in Australia — so this sheet is the brief you hand over, not a portal walkthrough."
    >
      <Section n="1" title="The rule that changes the approach">
        <Callout strong>
          Applicants domiciled outside the United States must be represented by an attorney licensed in the US. There is
          no self-filing route from Australia — not directly, and not through the Madrid Protocol either. Budget a few
          hundred to a couple of thousand dollars per application on top of the official fees, and ask for a flat fee.
        </Callout>
        <p>
          Everything below is what that attorney will ask you for, in the order they will ask it. Getting it together
          first is what keeps the fee down.
        </p>
      </Section>

      <Section n="2" title="Which filing basis applies">
        <div className="space-y-2">
          {US_BASIS.map((b) => (
            <div key={b.key} className="border border-neutral-300 p-3">
              <p className="text-[12px] font-semibold">
                Section {b.key} <span className="font-normal text-neutral-500">— {b.title}</span>
              </p>
              <p className="text-[11px] mt-0.5">{b.detail}</p>
              <p className="text-[10.5px] text-neutral-600 mt-1">{b.catch}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section n="3" title="Classes, and the wording the USPTO accepts">
        <div className="space-y-2">
          {US_CLASSES.map((c) => (
            <div key={c.number} className="border border-neutral-300 p-3">
              <p className="text-[12px] font-semibold">Class {c.number}</p>
              <p className="text-[11px] mt-0.5">
                <span className="text-neutral-500">Search the Trademark ID Manual for: </span>
                {c.search.join(" · ")}
              </p>
              <p className="text-[11px] mt-1">
                <span className="text-neutral-500">Suggested identification: </span>
                <span className="italic">“{c.identification}”</span>
              </p>
              <p className="text-[10.5px] text-neutral-600 mt-1">{c.note}</p>
            </div>
          ))}
        </div>
        <Callout>
          Every term taken from the ID Manual saves $200 a class. Typing your own wording into the free-form box
          triggers that surcharge on top of the $350 base fee.
        </Callout>
      </Section>

      <Section n="4" title="Official fees">
        <LogTable head={["Filing", "Fee (USD)"]} rows={US_FEES.map((f) => [f.label, f.fee])} />
        <p className="text-[10.5px] text-neutral-600">
          Two classes, two applications, filed cleanly from the ID Manual: $700 in official fees per application, so
          $1,400 for the word mark and the logo together — before the attorney's fee.
        </p>
      </Section>

      <Section n="5" title="What to hand over">
        <div className="flex items-start gap-4">
          <div className="border border-neutral-300 p-2 bg-neutral-900 w-36 h-36 flex items-center justify-center shrink-0">
            <Image src={BRAND.logoUrl} alt="Lies Buster logo" className="w-full h-full" fittingType="fit" />
          </div>
          <div className="space-y-1.5 text-[11px]">
            <p>
              <strong>The original master file</strong> is the artwork above — not a store screenshot, not a downscaled
              copy. It goes to the attorney as it stands, alongside the word mark in plain capitals.
            </p>
            <p className="text-neutral-600 break-all">{BRAND.logoUrl}</p>
            <p>
              The USPTO accepts JPG or PNG. File it in black and white with no colour claim, which covers the mark in
              any colour later. The binary detail in the crack is the fragile part: if it does not read cleanly,
              hand over a simplified single-colour version instead.
            </p>
            <LogoDownload className="mt-1" />
          </div>
        </div>
        <TickList items={US_HANDOVER} />
      </Section>

      <Section n="6" title="Dates after filing">
        <LogTable head={["When", "What happens"]} rows={US_TIMELINE.map((t) => [t.when, t.what])} />
      </Section>

      <Section n="7" title="Madrid, or file direct?">
        <p>
          Australia is a Madrid Protocol member, so one international application through IP Australia can designate
          the United States. It saves paperwork across many countries, but the US still requires its own licensed
          attorney, and a Madrid registration carries a Section 71 declaration instead of a Section 8.
        </p>
        <Bullets items={[
          "Two marks, two classes, one country — direct US filing is simpler and no more expensive.",
          "Filing across five or more countries — Madrid through IP Australia is worth the complexity.",
          "Either way, the six-month priority window from your Australian filing is the deadline that matters.",
        ]} />
      </Section>

      <Section n="8" title="US docket">
        <LogTable head={["Item", "Date / number"]} rows={US_DOCKET} />
      </Section>

      <Callout>
        The United States will not register a mark nobody has used. If the app is not yet selling there, file on intent
        to use — but the registration only completes once real US sales exist.
      </Callout>
    </Sheet>
  );
}