import React from "react";
import { Link } from "react-router-dom";
import { Download, ArrowLeft, ExternalLink } from "lucide-react";
import { Image } from "@/components/ui/image";
import { Sheet, Section, Field, LogTable, Callout, Bullets, TickList } from "@/components/trademark/PackPieces";
import UsSheet from "@/components/trademark/UsSheet";
import LogoDownload from "@/components/trademark/LogoDownload";
import {
  PREPARED_ON, BRAND, LINKS, SEARCHES, OWNER_FIELDS, MARKS, CLASSES,
  FEES, STEPS, TIMELINE, FILING_CHECKLIST, EVIDENCE_HINTS,
} from "@/components/trademark/packContent";

// Screen-only jump list. The pack is ten A4 sheets tall on screen, which made
// the later sheets hard to find, so each one is a tap away from the top.
const SHEET_INDEX = [
  { id: "sheet-1", label: "1 Cover" },
  { id: "sheet-2", label: "2 Owner" },
  { id: "sheet-3", label: "3 Searches" },
  { id: "sheet-4", label: "4 Marks" },
  { id: "sheet-5", label: "5 Classes" },
  { id: "sheet-6", label: "6 Fees" },
  { id: "sheet-7", label: "7 Filing" },
  { id: "sheet-8", label: "8 After filing" },
  { id: "sheet-9", label: "9 United States" },
  { id: "sheet-10", label: "10 Evidence" },
];

// A trade mark filing pack for IP Australia, laid out to be printed or saved as
// a PDF and worked through with pen in hand. IP Australia takes no document
// upload — the application is typed into its portal — so this pack carries the
// wording to paste, the searches to run, the fees to expect and the dates to
// diarise, rather than an application form.
export default function TradeMarkPack() {
  return (
    <div className="tm-workspace min-h-screen bg-neutral-200 px-3 py-6 sm:px-6 sm:py-10">
      <style>{`
        @media print {
          @page { size: A4; margin: 12mm; }
          html, body { background: #fff !important; }
          .tm-workspace { background: #fff !important; padding: 0 !important; }
          .tm-sheet {
            break-after: page;
            page-break-after: always;
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          .tm-sheet:last-of-type { break-after: auto; page-break-after: auto; }
        }
      `}</style>

      <div className="mx-auto max-w-3xl">
        {/* Screen-only toolbar. Never printed. */}
        <div className="print:hidden mb-6 flex flex-col sm:flex-row sm:items-center gap-3">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-neutral-700 hover:text-neutral-900">
            <ArrowLeft className="w-3.5 h-3.5" /> Back to the app
          </Link>
          <div className="sm:ml-auto flex items-center gap-2">
            <LogoDownload />
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-full bg-neutral-900 px-4 py-2 text-xs font-semibold text-white hover:bg-neutral-800 active:scale-95 transition"
            >
              <Download className="w-3.5 h-3.5" /> Download / print as PDF
            </button>
          </div>
        </div>
        <p className="print:hidden mb-4 text-[11px] text-neutral-600 leading-relaxed">
          In the print dialog choose <span className="font-semibold">Save as PDF</span> to keep a copy, or print it and
          work through it by hand. Ten A4 pages.
        </p>

        <nav className="print:hidden mb-6 flex flex-wrap gap-1.5 text-[10.5px]">
          {SHEET_INDEX.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className={`rounded-full border px-2.5 py-1 font-semibold transition ${
                s.id === "sheet-9"
                  ? "border-neutral-900 bg-neutral-900 text-white hover:bg-neutral-800"
                  : "border-neutral-400 bg-white text-neutral-800 hover:bg-neutral-100"
              }`}
            >
              {s.label}
            </a>
          ))}
        </nav>

        {/* 1 — Cover */}
        <Sheet id="sheet-1" page="1 / 10" title="Trade mark filing pack" subtitle={`${BRAND.trading} — filing the word mark and the logo with IP Australia`}>
          <div className="grid grid-cols-2 gap-x-8 gap-y-3 border border-neutral-300 p-4 text-[11.5px]">
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">Applicant</p>
              <p className="font-semibold mt-0.5">{BRAND.trading} ({BRAND.domain})</p>
            </div>
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">Prepared</p>
              <p className="mt-0.5">{PREPARED_ON}</p>
            </div>
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">Authority</p>
              <p className="mt-0.5">IP Australia — Trade Marks Office</p>
            </div>
            <div>
              <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">Applications</p>
              <p className="mt-0.5">Two: word mark + logo</p>
            </div>
          </div>

          <Section title="What this pack is">
            <p>
              A working file for registering the name <strong>{BRAND.wordMark}</strong> and its logo in Australia: the
              searches to run first, the exact wording to paste into each field, the fees, and the dates to diarise
              afterwards.
            </p>
            <Callout strong>
              IP Australia does not accept a document upload. The application is typed directly into its online
              portal, so use this pack beside the browser: copy the wording, tick off each sheet, then file.
            </Callout>
          </Section>

          <Section title="What is inside">
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-[11.5px]">
              <p>2 · Who owns the mark, and the details sheet</p>
              <p>3 · The searches to run, with a record sheet</p>
              <p>4 · The two marks to file</p>
              <p>5 · Classes and ready-to-paste terms</p>
              <p>6 · Fees, and what you will actually pay</p>
              <p>7 · The filing walkthrough, step by step</p>
              <p>8 · After you file: deadlines and docket</p>
              <p>9 · Filing in the United States</p>
              <p>10 · Evidence of use, and keeping the right alive</p>
            </div>
          </Section>

          <Section title="How to use it">
            <ol className="space-y-1.5">
              <li><strong>1.</strong> Do sheet 3 first. If a blocking mark exists, nothing else in this pack matters.</li>
              <li><strong>2.</strong> Fill in sheet 2 — the owner details are the hardest thing to correct later.</li>
              <li><strong>3.</strong> Have sheet 5 open while you file. Copy the terms into the picklist one at a time.</li>
              <li><strong>4.</strong> Write both application numbers into the docket on sheet 8 the moment they are issued.</li>
            </ol>
          </Section>

          <Callout>
            <strong>Not legal advice.</strong> This pack is general information prepared for the owner of this app, and
            fees and timeframes are as published by IP Australia on {PREPARED_ON}. A trade marks attorney can review a
            filing for a few hundred dollars and is worth it if a search turns up a close mark.
          </Callout>
        </Sheet>

        {/* 2 — Ownership */}
        <Sheet
          id="sheet-2" page="2 / 10"
          title="Who owns the trade mark"
          subtitle="Get this right before anything else — an ownership error is the one mistake IP Australia describes as very hard to fix."
        >
          <Section n="1" title="Who can own it">
            <p>
              The owner must be a legal person: you as an individual, a company, or the trustee of a trust. A
              <strong> business name cannot own a trade mark</strong>, and neither can a trust or a partnership in its
              own right — the mark belongs to the person or company behind it.
            </p>
            <Bullets items={[
              "Sole trader — the mark is owned by you personally: your full legal name.",
              "Company — the company owns it: its exact registered name with Pty Ltd, plus its ACN.",
              "Trust — the trustee owns it, written as “Jane Smith, as trustee for the Smith Trust”.",
            ]} />
          </Section>

          <Section n="2" title="Applicant details — fill in before you file">
            <div className="grid sm:grid-cols-2 gap-x-6 gap-y-5">
              {OWNER_FIELDS.map((f) => (
                <Field key={f.label} label={f.label} hint={f.hint} wide={f.label === "Full legal name of the owner"} />
              ))}
            </div>
          </Section>

          <Section n="3" title="Two checks worth thirty seconds">
            <Bullets items={[
              "The name and the ACN/ABN must point to the same entity. An individual's name with a company ABN is an inconsistency that can be used to attack the registration.",
              "Spell the owner's name letter by letter against the ABN record. If the misspelt entity does not exist, it cannot sign a transfer to fix it.",
            ]} />
          </Section>

          <Callout>
            You must reside in Australia or New Zealand — or have an agent who does — and intend to use the mark for
            the goods and services you list. Trading through {BRAND.domain} and the app stores satisfies the intention.
          </Callout>
        </Sheet>

        {/* 3 — Searches */}
        <Sheet
          id="sheet-3" page="3 / 10"
          title="Search before you file"
          subtitle="A registered mark that is confusingly similar will block the application — better found now than after paying."
        >
          <Section n="1" title="Run these searches">
            <LogTable
              head={["Search", "Classes", "Why it matters"]}
              rows={SEARCHES.map((s) => [s.mark, s.classes, s.why])}
            />
          </Section>

          <Section n="2" title="Then run TM Checker">
            <p>
              TM Checker is IP Australia's free tool: enter the mark and the class, and it flags existing marks it
              considers similar. It is a guide, not a clearance — but a clean result is a good sign before spending
              $500 on filing.
            </p>
          </Section>

          <Section n="3" title="Record what you found">
            <LogTable head={["Mark searched", "Class", "Result", "Notes"]} blank={6} />
          </Section>

          <Section n="4" title="Where to search">
            <div className="space-y-1">
              {LINKS.map((l) => (
                <p key={l.url} className="text-[11px]">
                  <span className="font-semibold">{l.label}</span>
                  <br />
                  <span className="text-neutral-600 break-all">{l.url}</span>
                </p>
              ))}
            </div>
          </Section>

          <Callout>
            Descriptiveness is the other trap. Words that merely describe the product — “lie detector”, “truth
            analyser” — are harder to register than a coined name. {BRAND.wordMark} works as a mark precisely because
            it is not a plain description.
          </Callout>
        </Sheet>

        {/* 4 — The marks */}
        <Sheet
          id="sheet-4" page="4 / 10"
          title="The two marks"
          subtitle="One application per mark. File the word mark first — it is the one that protects the name itself."
        >
          <Section n="1" title="What you are filing">
            <div className="space-y-4">
              {MARKS.map((m) => (
                <div key={m.title} className="border border-neutral-300 p-4 space-y-1.5">
                  <p className="font-semibold text-[12px]">{m.title}</p>
                  <p className="text-[11px]"><span className="text-neutral-500">Representation: </span>{m.representation}</p>
                  <p className="text-[11px]"><span className="text-neutral-500">How: </span>{m.kind}</p>
                  <p className="text-[11px]"><span className="text-neutral-500">File to upload: </span>{m.file}</p>
                  <p className="text-[11px] text-neutral-700">{m.why}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section n="2" title="The word mark, as it should appear">
            <div className="border border-neutral-400 py-8 text-center">
              <p className="text-3xl sm:text-4xl font-bold tracking-[0.12em] text-neutral-900">{BRAND.wordMark}</p>
            </div>
            <p className="text-[10.5px] text-neutral-600">
              Type it exactly like this: capitals, one space, no punctuation. Filing text in this plain form gives the
              widest protection — any colours and any future logo remain covered.
            </p>
          </Section>

          <Section n="3" title="The logo artwork on file">
            <div className="flex items-start gap-4">
              <div className="border border-neutral-300 p-2 bg-neutral-900 w-44 h-44 flex items-center justify-center shrink-0">
                <Image src={BRAND.logoUrl} alt="Lies Buster logo" className="w-full h-full" fittingType="fit" />
              </div>
              <div className="space-y-1.5 text-[11px]">
                <p>
                  Upload the <strong>original master file</strong> of this artwork — not a photo of a screen, not a
                  store-listing screenshot, not a downscaled copy.
                </p>
                <p className="text-neutral-600 break-all">{BRAND.logoUrl}</p>
                <p>
                  This is the 1920-pixel original (1.4 MB), large enough to file as it stands. The black background
                  is part of the mark, so it can stay. What an examiner will look at hardest is the fine binary
                  detail inside the crack — if that does not read cleanly at small size, file a simplified
                  single-colour version of the mask, which also covers more ground.
                </p>
                <LogoDownload className="mt-1" />
              </div>
            </div>
          </Section>

          <Callout strong>
            Filing the word mark and the logo as one combined image is a common mistake: it protects only that exact
            layout, so a clone using the name in different lettering can slip past it.
          </Callout>
        </Sheet>

        {/* 5 — Classes */}
        <Sheet
          id="sheet-5" page="5 / 10"
          title="Classes and goods and services"
          subtitle="This is what you are actually protected for. A name with no classes protects nothing."
        >
          <Section n="1" title="The four classes that could apply">
            <div className="space-y-3">
              {CLASSES.map((c) => (
                <div key={c.number} className="border border-neutral-300 p-3">
                  <p className="text-[12px] font-semibold">
                    Class {c.number} <span className="font-normal text-neutral-500">— {c.role}</span>
                  </p>
                  <p className="text-[11px] text-neutral-700 mt-0.5">{c.covers}</p>
                  <p className="text-[9.5px] font-semibold uppercase tracking-wider text-neutral-500 mt-2">
                    Search the picklist for these terms
                  </p>
                  <p className="text-[11px]">{c.terms.join(" · ")}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section n="2" title="What I would file">
            <Bullets items={[
              "Classes 9 and 42 — the minimum that actually protects the app and the service behind it.",
              "Class 45 — add it if you sell astrology or tarot readings as a service rather than as app features.",
              "Class 41 — add it only if publishing content or community output becomes a product of its own.",
            ]} />
          </Section>

          <Callout strong>
            Every term must come from the picklist to keep the fee at $250 a class. Type your term into the picklist
            search and select the closest approved match. Writing your own description instead costs $400 a class and
            invites an objection for vagueness.
          </Callout>
        </Sheet>

        {/* 6 — Fees */}
        <Sheet
          id="sheet-6" page="6 / 10"
          title="What it costs"
          subtitle={`IP Australia's published fees as at ${PREPARED_ON}. Prices are in Australian dollars, per application.`}
        >
          <Section n="1" title="Fee schedule">
            <LogTable
              head={["What you are filing", "Standard application", "TM Headstart"]}
              rows={FEES.map((f) => [f.label, f.standard, f.headstart])}
            />
          </Section>

          <Section n="2" title="Standard or Headstart?">
            <p>
              <strong>Standard</strong> is cheaper and gives you protection from the day you file, but the application
              is locked once submitted and mistakes are not refunded.
            </p>
            <p>
              <strong>TM Headstart</strong> costs $80 more per class and buys an examiner's opinion before the
              application is locked — with five business days to fix anything they flag. For a first filing done
              without an attorney, that check is usually worth the difference.
            </p>
            <Callout>
              My recommendation: <strong>Headstart for the word mark</strong> (so the examiner reads the classes and
              the mark before you commit), then file the logo the same way once the first one is through.
            </Callout>
          </Section>

          <Section n="3" title="Your likely total">
            <div className="border border-neutral-400 p-4 grid sm:grid-cols-2 gap-4 text-[11.5px]">
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">Standard route</p>
                <p className="mt-1">Word mark, 2 classes — $500</p>
                <p>Logo, 2 classes — $500</p>
                <p className="font-semibold border-t border-neutral-300 mt-1 pt-1">Total $1,000</p>
              </div>
              <div>
                <p className="text-[9px] font-semibold uppercase tracking-wider text-neutral-500">Headstart route</p>
                <p className="mt-1">Word mark, 2 classes — $660</p>
                <p>Logo, 2 classes — $660</p>
                <p className="font-semibold border-t border-neutral-300 mt-1 pt-1">Total $1,320</p>
              </div>
            </div>
            <p className="text-[10.5px] text-neutral-600">
              A mixed approach is sensible: Headstart on the word mark ($660) and standard on the logo ($500) — $1,160
              all up, and still two independent registrations.
            </p>
          </Section>
        </Sheet>

        {/* 7 — Walkthrough */}
        <Sheet id="sheet-7" page="7 / 10" title="Filing it, step by step" subtitle="About fifteen minutes per application. The form saves as you go.">
          <Section n="1" title="In the portal">
            <div className="space-y-2.5">
              {STEPS.map((s) => (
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

          <Section n="2" title="Before you press submit">
            <TickList items={FILING_CHECKLIST} />
          </Section>

          <Callout>
            Portal: <span className="break-all">{LINKS[0].url}</span>
          </Callout>
        </Sheet>

        {/* 8 — After filing */}
        <Sheet id="sheet-8" page="8 / 10" title="After you file" subtitle="Nothing further is required from you until the examination report arrives — but the dates matter.">
          <Section n="1" title="Dates">
            <LogTable head={["When", "What happens"]} rows={TIMELINE.map((t) => [t.when, t.what])} />
          </Section>

          <Section n="2" title="The docket — fill this in as you go">
            <LogTable
              head={["Item", "Date / number"]}
              rows={[
                ["Word mark — application number", ""],
                ["Word mark — filed on", ""],
                ["Word mark — classes paid for", ""],
                ["Logo — application number", ""],
                ["Logo — filed on", ""],
                ["Examination report received", ""],
                ["Response due", ""],
                ["Opposition period closes", ""],
                ["Renewal due (10 years from filing)", ""],
              ]}
            />
          </Section>

          <Callout strong>
            Diarise the date printed on your own examination report, not the estimate in this pack. Missing a deadline
            lapses the application — and the fee is not refunded.
          </Callout>

          <Section n="3" title="When it is registered">
            <Bullets items={[
              "Use ™ from today, on the store listings and in the app.",
              "Use ® only once the registration issues, and only in Australia.",
              "The registration is a legal lever: Apple and Google both act on a registered mark when a clone appears.",
            ]} />
          </Section>
        </Sheet>

        <UsSheet />

        {/* 10 — Evidence */}
        <Sheet id="sheet-10" page="10 / 10" title="Proof of use, and keeping it alive" subtitle="A registration can be challenged for non-use. A dated trail is what answers that.">
          <Section n="1" title="Keep dated proof from now on">
            <Bullets items={EVIDENCE_HINTS} />
          </Section>

          <Section n="2" title="Evidence log">
            <LogTable head={["Date", "What it shows", "Where it is kept"]} blank={8} />
          </Section>

          <Section n="3" title="Beyond Australia, when you are ready">
            <p>
              Your Australian filing date gives you six months to file the same mark in other countries and claim that
              earlier date. The United States has its own sheet — 9 — and is the one worth doing: a clone there cannot
              undercut you with an earlier date of its own.
            </p>
            <p>
              The European Union is the next market worth a filing once US revenue justifies it, and it needs no local
              attorney — an EU trade mark can be filed directly with the EUIPO from Australia.
            </p>
          </Section>

          <Section n="4" title="Watch for">
            <Bullets items={[
              "New apps in the stores using the name or a close variant — check monthly.",
              "Anyone registering liesbuster in another domain or a confusingly similar name.",
              "The renewal date, ten years out; a missed renewal is expensive to recover.",
            ]} />
          </Section>

          <div className="border-t border-neutral-300 pt-3 text-[10px] text-neutral-500 leading-relaxed">
            <p>
              Prepared {PREPARED_ON} for {BRAND.trading}. Fees, timeframes and filing requirements as published by IP
              Australia on that date. General information only, not legal advice.
            </p>
            <p className="mt-1">© 2026 Lies Buster. All rights reserved.</p>
          </div>
        </Sheet>

        <p className="print:hidden text-center text-[11px] text-neutral-600 py-4">
          <ExternalLink className="inline w-3 h-3 mr-1" />
          The filing portal opens at portal.ipaustralia.gov.au
        </p>
      </div>
    </div>
  );
}