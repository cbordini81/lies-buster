// The United States filing brief.
// USPTO fees and requirements as published on 5 November 2026 (trademark fee
// information page and the Trademark ID Manual). The fee figures are printed
// with that date so a later change is visible rather than silent.

export const US_BASIS = [
  {
    key: "1(a)",
    title: "Use in commerce — the app is already sold there",
    detail:
      "If the app is live on the US App Store or Google Play, you can claim use in commerce today. You file with a specimen and two dates: first use anywhere, and first use in the United States.",
    catch: "Each class needs its own specimen, and both dates have to be exact days.",
  },
  {
    key: "1(b)",
    title: "Intent to use — not on sale there yet",
    detail:
      "File now to lock the date without proving use. A Notice of Allowance follows, and you file the Statement of Use once the app is actually selling in the US.",
    catch: "The statement of use costs $150 per class, and each six-month extension costs $125 per class.",
  },
  {
    key: "44(d)",
    title: "Priority on the Australian filing",
    detail:
      "Inside six months of your Australian filing date, the US application keeps that earlier date. Miss the window and the US queue starts from the day you file there instead.",
    catch: "Priority is claimed on the form, not granted automatically.",
  },
];

export const US_FEES = [
  { label: "Base application, per class", fee: "$350" },
  { label: "Free-form text instead of the ID Manual, per class", fee: "+$200" },
  { label: "Missing required information, per class", fee: "+$100" },
  { label: "Statement of use, or amendment to allege use, per class", fee: "$150" },
  { label: "Extension of time to file the statement of use, per class", fee: "$125" },
  { label: "Section 8 declaration of use, year 5–6, per class", fee: "$325" },
  { label: "Combined Section 8 and Section 9 renewal, year 10, per class", fee: "$650" },
];

export const US_CLASSES = [
  {
    number: 9,
    search: ["downloadable computer software", "downloadable mobile applications"],
    identification:
      "Downloadable computer software for analysing written communications for indicators of deception",
    note: "US practice wants a purpose clause: software “for” something specific. Vague wording draws an objection.",
  },
  {
    number: 42,
    search: ["software as a service (SaaS)", "providing temporary use of online non-downloadable software"],
    identification:
      "Software as a service (SaaS) featuring software for analysing written communications for indicators of deception",
    note: "Class 42 in the US covers the hosted service. This is the class that protects the web app itself.",
  },
  {
    number: 45,
    search: ["astrology consultation", "providing information in the field of astrology"],
    identification: "Astrology consultation",
    note: "Add only if readings are sold as a service. Each class adds $350 and needs its own specimen.",
  },
];

export const US_HANDOVER = [
  "The words LIES BUSTER, exactly as filed in Australia",
  "The logo file — the 1920-pixel original, plus a single-colour version if you have one",
  "Your Australian application number and filing date, so priority is claimed inside six months",
  "Classes 9 and 42, with the identification wording on this sheet",
  "A screenshot of the US App Store or Google Play listing, dated, showing the mark and the app",
  "First use anywhere, and first use in the US, written as exact dates",
  "The owner's legal name and ACN/ABN, matching the Australian application exactly",
];

export const US_TIMELINE = [
  { when: "6–8 months", what: "Usual wait for a first office action" },
  { when: "3 months", what: "Standard window to answer an office action (extendable to 6 for a fee)" },
  { when: "30 days", what: "Publication for opposition, once approved" },
  { when: "About 3 months", what: "From publication to the registration certificate, if no opposition" },
  { when: "6 months", what: "From the Notice of Allowance to file the statement of use (extendable to 36 months in total)" },
  { when: "Year 5–6", what: "Section 8 declaration of use, or the registration is cancelled" },
  { when: "Year 10, then every 10", what: "Renewal under Section 9" },
];

export const US_DOCKET = [
  ["US attorney engaged", ""],
  ["Word mark — US serial number", ""],
  ["Word mark — filed on", ""],
  ["Filing basis claimed", ""],
  ["Priority claimed — Australian filing date", ""],
  ["Logo — US serial number", ""],
  ["Office action received", ""],
  ["Response due", ""],
  ["Statement of use due", ""],
  ["Registration date / number", ""],
  ["Section 8 due", ""],
];