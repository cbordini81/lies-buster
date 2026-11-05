// Everything the trade mark filing pack prints.
// Fees, timeframes and filing rules were taken from IP Australia's published
// pages on 5 November 2026 and are printed with that date, so a later change is
// visible rather than silent.

export const PREPARED_ON = "5 November 2026";

export const BRAND = {
  wordMark: "LIES BUSTER",
  trading: "Lies Buster",
  domain: "liesbuster.com",
  logoUrl: "https://base44.app/api/apps/6aafd5c24c489833c29eef62/files/mp/public/6aafd5c24c489833c29eef62/3d48282dd_lies-buster-logo-1920.png",
};

export const LINKS = [
  { label: "IP Australia online services — the filing portal", url: "https://portal.ipaustralia.gov.au/login" },
  { label: "Australian Trade Mark Search — check what is already registered", url: "https://search.ipaustralia.gov.au/trademarks/search/quick" },
  { label: "TM Checker — free similarity check on your proposed mark", url: "https://www.ipaustralia.gov.au/trade-marks/search-existing-trade-marks/tm-checker" },
  { label: "Picklist — the 60,000+ approved goods and services terms", url: "https://tmgns.search.ipaustralia.gov.au/" },
];

// Searches to run before filing, with the classes each one matters for.
export const SEARCHES = [
  { mark: "LIES BUSTER (exact)", classes: "9, 42, 45, 41", why: "Your own mark — confirm nobody else already holds it" },
  { mark: "LIE BUSTER / LIESBUSTER", classes: "9, 42, 45, 41", why: "Spelling and spacing variants are still confusingly similar" },
  { mark: "BUSTER", classes: "9, 42", why: "The distinctive word — a close mark could block you" },
  { mark: "LIES / LIE DETECTOR / LIE DETECTION", classes: "9, 42", why: "Descriptive neighbours you may need to distinguish yourself from" },
  { mark: "TRUTH BUSTER / TRUTH / TRUTHFUL", classes: "9, 42", why: "Same idea expressed another way" },
];

export const OWNER_FIELDS = [
  { label: "Owner type", hint: "Individual · company · trustee of a trust. A business name, trust or partnership cannot own a trade mark." },
  { label: "Full legal name of the owner", hint: "Exactly as it appears on your ABN/ACN record — a typo here is very hard to fix later." },
  { label: "ACN or ABN", hint: "Must belong to the same entity you named above. Do not attach a company ABN to an individual owner." },
  { label: "Address for service in Australia", hint: "Your postal address is fine. This is where IP Australia writes to you." },
  { label: "Email and phone", hint: "The address you will actually check — examination reports arrive in your portal inbox." },
  { label: "Are you using, or intending to use, the mark?", hint: "You must intend to use it for the goods and services you list. Answer: yes." },
];

export const MARKS = [
  {
    title: "Application A — the word mark",
    representation: "LIES BUSTER",
    kind: "Type the words: no logo, no colour, no styling.",
    why: "A word mark protects the name however you style it later — new colours, new layouts, a redesigned icon. This is the filing that stops a clone trading on your name in the stores.",
    file: "Nothing to upload. Type the text into the representation field.",
  },
  {
    title: "Application B — the logo",
    representation: "LIES BUSTER logo",
    kind: "Upload the artwork as a clean image file.",
    why: "The logo protects this particular combination of words and artwork, so it covers the exact look users see on the store listing and in the app.",
    file: "Upload the master artwork, ideally a plain black-and-white or single-colour version: that covers every colourway you may use later. Use the original file, never a screenshot.",
  },
];

export const CLASSES = [
  {
    number: 9,
    role: "Required — the app itself",
    covers: "The downloadable iOS and Android app, and the web app installed on a device.",
    terms: [
      "computer software",
      "application software",
      "downloadable software applications (apps)",
      "mobile phone applications (apps)",
      "computer programs (downloadable software)",
    ],
  },
  {
    number: 42,
    role: "Required — the service behind it",
    covers: "The online analysis service: software you provide over the internet rather than download.",
    terms: [
      "software as a service (SaaS)",
      "providing non-downloadable online software",
      "providing online non-downloadable software",
      "hosting of software",
      "computer software consultancy",
    ],
  },
  {
    number: 45,
    role: "Optional — add if you sell readings as a service",
    covers: "Astrology, tarot and personal-insight services offered to people, as opposed to software.",
    terms: [
      "astrological consultation",
      "astrology",
      "fortune telling",
      "providing information relating to astrology",
    ],
  },
  {
    number: 41,
    role: "Optional — add if you publish content as a product",
    covers: "Publishing articles and guides, education, community content and entertainment.",
    terms: [
      "providing online publications (non-downloadable)",
      "electronic publication of information online",
      "education services",
      "entertainment services",
    ],
  },
];

export const FEES = [
  { label: "1 class", standard: "$250", headstart: "$330 ($200 assessment + $130 submission)" },
  { label: "2 classes", standard: "$500", headstart: "$660" },
  { label: "4 classes", standard: "$1,000", headstart: "$1,320" },
  { label: "Two applications (word mark + logo), 2 classes each", standard: "$1,000", headstart: "$1,320" },
  { label: "Change the image or words after filing", standard: "Not allowed after submission", headstart: "$150" },
  { label: "Add a class after filing", standard: "$450 per class", headstart: "$200 per class" },
  { label: "Posted paper application", standard: "$450 per class", headstart: "—" },
  { label: "Refund if you get it wrong", standard: "None", headstart: "Assessment fee is not refunded" },
];

export const STEPS = [
  { n: 1, title: "Create an IP Australia account", detail: "Go to the online services portal and register with the email you actually read. Everything after this — reports, deadlines, certificates — happens in that portal inbox." },
  { n: 2, title: "Start a new trade mark application", detail: "Choose Standard application, or TM Headstart if you want an examiner's opinion before the application is locked in." },
  { n: 3, title: "Enter the owner", detail: "Copy the legal name and ACN/ABN from your ABN record exactly. This is the field that is hardest to correct afterwards." },
  { n: 4, title: "Describe the mark", detail: "For the word mark, type LIES BUSTER in capitals. For the logo, upload the artwork file. One application per mark — you cannot put both in one." },
  { n: 5, title: "Choose the classes, then the terms", detail: "Pick class 9, then search the picklist for each suggested term and select the closest match. Repeat for class 42. Picking terms from the picklist is what keeps the fee at $250 a class." },
  { n: 6, title: "Check every field before paying", detail: "Read the owner name, the mark text and the class list aloud. There is no refund and no easy edit once it is submitted." },
  { n: 7, title: "Pay and keep the number", detail: "Pay by card. The application number is issued straight away — write it in the docket on the last sheet." },
  { n: 8, title: "File the second application", detail: "Repeat for the logo. Keep the two application numbers side by side." },
];

export const TIMELINE = [
  { when: "5 business days", what: "TM Headstart only: send your changes after the examiner's feedback" },
  { when: "5 business days", what: "TM Headstart only: formalise the application (the step that starts protection)" },
  { when: "3–4 months", what: "Usual wait for examination after filing" },
  { when: "Date on your first report", what: "Deadline to answer the examination report and reach acceptance (commonly up to 15 months from filing)" },
  { when: "2 months", what: "Acceptance is advertised and open to opposition" },
  { when: "10 years", what: "Registration term measured from the filing date, then renewal" },
  { when: "6 months", what: "Window to file the same mark overseas, including the United States, claiming this filing date" },
  { when: "7 months", what: "Earliest possible filing-to-registration, even with expedited examination" },
];

export const FILING_CHECKLIST = [
  "Owner name and ACN/ABN copied from the ABN record, character for character",
  "Searches on the previous sheet done and noted, with no blocking mark found",
  "Word mark typed as LIES BUSTER; logo uploaded as a clean image file",
  "Classes 9 and 42 selected (plus 45 and 41 only if you decided to)",
  "Every goods and services term chosen from the picklist",
  "Address for service in Australia filled in",
  "Card ready — $250 per class per application",
  "Two application numbers written into the docket once paid",
];

export const EVIDENCE_HINTS = [
  "Your App Store and Google Play listings, with the date the mark first appeared",
  "The published app and liesbuster.com showing the name in the header",
  "Launch posts, emails and invoices that carry the name and a date",
  "The certificate of registration itself, once it issues",
];