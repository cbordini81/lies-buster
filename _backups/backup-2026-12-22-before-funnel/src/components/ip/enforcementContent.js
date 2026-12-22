// Everything the enforcement pack prints, plus the texts to paste into a store
// complaint or send to a developer. Anything in [SQUARE BRACKETS] is a blank
// the owner fills in; the wording around it is ready to send.

export const PREPARED_ON = "5 November 2026";

export const BRAND = {
  wordMark: "LIES BUSTER",
  trading: "Lies Buster",
  domain: "liesbuster.com",
};

// The order to work through it in. Doing a store complaint before capturing
// dated evidence is the usual way a good complaint fails.
export const ORDER = [
  {
    n: 1,
    title: "Capture the evidence first",
    detail:
      "Screenshot the other listing with the date visible, and save the page itself. Every step below is weaker without a dated copy of what the other app was doing on a known day.",
  },
  {
    n: 2,
    title: "Write down your own dates",
    detail:
      "First public use of the name, and your application numbers once filed. A pending application is still useful: quote the number and the filing date and say the application is pending.",
  },
  {
    n: 3,
    title: "Send the letter to the developer",
    detail:
      "Cheaper and faster than a store complaint, and often enough on its own. The letter is on sheet 4. Send it to the developer's support address and the contact on the store listing, and keep a copy of what you sent.",
  },
  {
    n: 4,
    title: "File the store complaint",
    detail:
      "Both stores act on trade mark complaints. The paste-ready text for each is on sheets 2 and 3. A registration number moves these fastest; a pending application still gets a look when the name is identical.",
  },
  {
    n: 5,
    title: "Only then involve an attorney",
    detail:
      "If the clone ignores you and is taking revenue, a letter on a solicitor's letterhead is the next step. Australian trade mark attorneys usually quote a fixed fee for one.",
  },
];

export const APPLE_TEXT = `To: App Store Intellectual Property

I am the owner of the trade mark LIES BUSTER and I request the removal of an app that uses it without my permission.

1. MY MARK
Word mark: LIES BUSTER
Australian trade mark application: [APPLICATION NUMBER], filed [DATE], classes 9 and 42 — application pending
First public use: [DATE], in the Lies Buster app, at liesbuster.com, and on the App Store and Google Play
Owner: [FULL LEGAL NAME OR COMPANY NAME, ACN/ABN]

2. THE APP COMPLAINED OF
App name: [CLONE APP NAME]
Developer: [CLONE DEVELOPER NAME]
App Store link: [LINK]
Observed on: [DATE]

3. WHY THIS IS A TRADE MARK ISSUE
The app uses the identical name LIES BUSTER for the same kind of product — a text deception analysis app — and is offered to the same users. Someone searching the App Store for Lies Buster finds it beside my app and reasonably believes it is mine, or is connected with mine.
[ADD ANYTHING ELSE VISIBLE IN THEIR LISTING: copied icon, copied screenshots, copied description lines, a similar subtitle]

4. WHAT I AM ASKING FOR
Removal of the app from the App Store, or removal of the LIES BUSTER name and any confusingly similar branding from the app and its listing.

5. ATTACHED
Screenshot of the app complained of, dated [DATE]
Screenshot of my own listing, dated [DATE]
Trade mark application receipt or certificate
Terms of Use page showing the name and the copyright notice

Contact: [NAME], [EMAIL], [PHONE]`;

export const GOOGLE_TEXT = `To: Google Play Trust and Safety — trade mark complaint

TRADE MARK OWNER
Name: [FULL LEGAL NAME OR COMPANY NAME, ACN/ABN]
Email: [EMAIL]
Representing: the Lies Buster app (liesbuster.com)

THE MARK
LIES BUSTER, used as the name of the app and the service
Australian trade mark application [APPLICATION NUMBER], filed [DATE], classes 9 and 42 — pending
First public use: [DATE]
My Play listing: [MY PLAY STORE LINK]

THE LISTING COMPLAINED OF
App name: [CLONE APP NAME]
Package name: [com.example.clone]
Developer: [CLONE DEVELOPER]
Play link: [LINK]
Observed on: [DATE]

WHY IT INFRINGES
The listing uses the identical name LIES BUSTER for the same product category — a text deception analysis app — and targets the same users in the same store. Users searching for my app find this listing first or beside it and install it believing it is mine, or a version of mine. [ADD COPIED ICON, SCREENSHOTS OR DESCRIPTION LINES IF ANY]

REQUESTED ACTION
Remove the listing, or require the developer to remove the LIES BUSTER name and any confusingly similar branding from the app, its listing and its store metadata.

ATTACHED
Dated screenshot of the listing complained of
Dated screenshot of my own listing
Trade mark application receipt or certificate
Evidence of first use: [LIST THE DATED ITEMS FROM THE USE LOG]

I confirm the information above is accurate and that I am the owner of the mark or authorised to act for the owner.

[NAME]
[DATE]`;

export const LETTER_TEXT = `[YOUR NAME OR COMPANY NAME]
[STREET ADDRESS]
[EMAIL] · [PHONE]

[DATE]

Dear [DEVELOPER NAME OR COMPANY],

Re: Unauthorised use of the name LIES BUSTER

1. I own the name and logo used by the Lies Buster app, published on the App Store and Google Play and available at liesbuster.com. I have used the name continuously in Australia since [DATE], and I have applied to register LIES BUSTER as a trade mark in Australia (application [APPLICATION NUMBER], filed [FILING DATE], classes 9 and 42).

2. Your app, [CLONE APP NAME] ([LINK]), is published under the same name for the same kind of product, in the same stores, to the same users. A person looking for my app can reasonably conclude that yours is mine, or is connected with mine.

3. That use amounts to misleading conduct and passing off, and it interferes with my trade mark rights.

4. I require that, within 14 days of the date of this letter, you:
   (a) remove the name LIES BUSTER, and any confusingly similar name, logo or subtitle, from your app, your store listings and your marketing;
   (b) withdraw the app from sale, or republish it under a name that does not conflict with mine;
   (c) confirm in writing that you have done so and that you will not use the name again.

5. If you do not, I will file trade mark complaints with Apple and Google Play, and take the further steps needed to protect the mark.

6. All rights reserved.

Yours faithfully,

[YOUR NAME]
[POSITION, IF A COMPANY]`;

export const DOMAIN_PLAN = {
  primary: "liesbuster.com",
  buy: [
    {
      domain: "liesbuster.com.au",
      why: "The filing is Australian, and an .au registration is the one a local imitator would reach for first. Hold it, redirect it to liesbuster.com, and the Australian name is closed off.",
      note: "About $20 to $40 a year. .com.au needs an ABN or ACN, and the name must match the business — register it in the same name you file the trade mark under.",
    },
  ],
  watch: [
    "liesbuster.au",
    "liesbuster.app",
    "liesbuster.io",
    "liesbuster.co",
    "liesbuster.net",
    "lies-buster.com",
  ],
  rule:
    "Buy only the .com.au; liesbuster.com stays the address everywhere. The rest are a watch list, not a shopping list — checking them once a month is enough, and if one of them starts hosting a look-alike app, that is the moment to complain.",
};