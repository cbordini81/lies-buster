import React from "react";
import { Sheet, Section, Callout, Bullets, TickList, LogTable } from "@/components/trademark/PackPieces";
import CopyText from "@/components/ip/CopyText";
import { PREPARED_ON, BRAND, ORDER, APPLE_TEXT, GOOGLE_TEXT, LETTER_TEXT, DOMAIN_PLAN } from "@/components/ip/enforcementContent";

const KICKER = "Lies Buster · Enforcement pack";

// The five printable sheets: what to do in what order, the two store complaint
// texts, the letter to the developer, and the domain plan.
export default function EnforcementSheets() {
  return (
    <>
      {/* 1 — Cover */}
      <Sheet id="ip-1" kicker={KICKER} page="1 / 5" title="When someone copies the name" subtitle="What to do, in order, and the words to do it with. Have the trade mark pack filed first — several of these texts quote an application number.">
        <Section title="The order matters">
          <div className="space-y-2.5">
            {ORDER.map((s) => (
              <div key={s.n} className="flex gap-3">
                <span className="text-[11px] font-semibold text-neutral-400 w-4 shrink-0 pt-0.5">{s.n}</span>
                <div>
                  <p className="text-[12px] font-semibold">{s.title}</p>
                  <p className="text-[11px] text-neutral-700">{s.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="What is inside">
          <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-[11.5px]">
            <p>1 · This sheet</p>
            <p>2 · App Store complaint</p>
            <p>3 · Google Play complaint</p>
            <p>4 · Letter to the developer</p>
            <p>5 · Domains, and what to keep watching</p>
          </div>
        </Section>

        <Callout strong>
          A complaint that quotes a trade mark application number and attaches a dated screenshot is dealt with. A
          complaint that says “they copied my app” and attaches nothing usually is not. The evidence comes before the
          words.
        </Callout>

        <Callout>
          This is general information, not legal advice, prepared for the owner of {BRAND.trading} on {PREPARED_ON}. If
          the other side is earning real money from the name, a letter from an Australian trade mark attorney is worth
          the fee.
        </Callout>
      </Sheet>

      {/* 2 — Apple */}
      <Sheet id="ip-2" kicker={KICKER} page="2 / 5" title="App Store complaint" subtitle="Apple takes trade mark complaints through its intellectual property form. Paste the text below into the message field.">
        <Section n="1" title="Before you send">
          <TickList items={[
            "Screenshot of the other app's listing, with the date visible",
            "Screenshot of your own listing, dated the same day",
            "Your trade mark application number, or the certificate if it has issued",
            "The date you first published the name",
            "Their app link copied exactly, so the reviewer lands on the right listing",
          ]} />
        </Section>

        <Section n="2" title="The complaint">
          <CopyText text={APPLE_TEXT} label="Copy complaint" />
        </Section>

        <Section n="3" title="Where it goes">
          <p>
            Apple's intellectual property form: <span className="break-all">apple.com/legal/intellectual-property/</span> —
            choose “Report a concern about an app or content”, then trade mark. Complaints are reviewed by a person, and
            a pending application is read but a registration is actioned faster.
          </p>
          <Callout>
            Submit once, then leave it. Resubmitting the same complaint pushes it to the back of the queue, and repeated
            filings can be treated as abuse of the process.
          </Callout>
        </Section>
      </Sheet>

      {/* 3 — Google Play */}
      <Sheet id="ip-3" kicker={KICKER} page="3 / 5" title="Google Play complaint" subtitle="Google's trade mark complaint asks for the package name and the mark's registration details. Paste the text below.">
        <Section n="1" title="Find the package name">
          <p>
            Open the listing's Play Store page on the web and read the address: the identifier after{" "}
            <span className="font-mono text-[10.5px]">?id=</span> is the package name. Google can act on the listing
            name alone, but the package name is what removes all doubt about which app is meant.
          </p>
        </Section>

        <Section n="2" title="The complaint">
          <CopyText text={GOOGLE_TEXT} label="Copy complaint" />
        </Section>

        <Section n="3" title="Where it goes">
          <p>
            Google's Play intellectual property reporting flow: <span className="break-all">support.google.com/googleplay</span>{" "}
            → “Report a problem with an app” → intellectual property, or the Play Console's trade mark complaint form.
          </p>
          <Callout>
            Google will usually contact the developer and give them a deadline before removing anything. Expect a week or
            two, and do not take the app down early yourself — the complaint works on the live listing.
          </Callout>
        </Section>
      </Sheet>

      {/* 4 — Letter */}
      <Sheet id="ip-4" kicker={KICKER} page="4 / 5" title="Letter to the developer" subtitle="Send this before the store complaints. A developer who folds at a letter costs you nothing beyond a stamp.">
        <Section n="1" title="Who to send it to">
          <Bullets items={[
            "The support address on their store listing — that is the address they actually monitor.",
            "The developer contact in the listing itself, if a separate address is shown.",
            "Send from your own domain, keep the sent copy, and note the date here.",
          ]} />
        </Section>

        <Section n="2" title="The letter">
          <CopyText text={LETTER_TEXT} label="Copy letter" />
        </Section>

        <Section n="3" title="Record it">
          <LogTable
            head={["Sent to", "Date sent", "Reply", "Next step"]}
            blank={5}
          />
        </Section>

        <Callout>
          Keep the tone flat and factual. The letter is evidence of what you told them and when, which is why it is
          worth sending even if you expect to be ignored.
        </Callout>
      </Sheet>

      {/* 5 — Domains */}
      <Sheet id="ip-5" kicker={KICKER} page="5 / 5" title="The address, and what to watch" subtitle={`${DOMAIN_PLAN.primary} stays the address everywhere. One more domain closes the Australian version of the name.`}>
        <Section n="1" title="Buy this one">
          {DOMAIN_PLAN.buy.map((d) => (
            <div key={d.domain} className="border border-neutral-300 p-4 space-y-1.5 mb-3">
              <p className="text-[13px] font-semibold">{d.domain}</p>
              <p className="text-[11px] text-neutral-700">{d.why}</p>
              <p className="text-[10.5px] text-neutral-600">{d.note}</p>
            </div>
          ))}
          <p className="text-[11px] text-neutral-700">
            Point it at the same site as {DOMAIN_PLAN.primary} — a redirect is enough. The point is that nobody else can
            put an app there, not that it needs its own landing page.
          </p>
        </Section>

        <Section n="2" title="Watch these, don't buy them">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-1 text-[11.5px] font-mono">
            {DOMAIN_PLAN.watch.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </div>
          <p className="text-[11px] text-neutral-700 mt-3">{DOMAIN_PLAN.rule}</p>
        </Section>

        <Section n="3" title="Check these once a month">
          <TickList items={[
            "The App Store and Google Play, searching “lies buster”",
            `The .com.au and the watch-list addresses, to see whether any of them now load something`,
            "The trade mark register, so a later similar application does not slip past you",
          ]} />
        </Section>

        <Callout strong>
          The monthly check is the cheapest protection on this sheet. Most clones are only worth stopping in their
          first weeks, while a store complaint still removes them easily.
        </Callout>

        <div className="border-t border-neutral-300 pt-3 text-[10px] text-neutral-500 leading-relaxed">
          <p>
            Prepared {PREPARED_ON} for {BRAND.trading}. Wording on sheets 2 to 4 is a starting point, not legal advice.
          </p>
          <p className="mt-1">© 2026 {BRAND.trading}™. All rights reserved.</p>
        </div>
      </Sheet>
    </>
  );
}