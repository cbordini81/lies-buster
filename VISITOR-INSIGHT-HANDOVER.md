# Visitor Insight — handover brief

A portable specification of the visitor-tracking capability built in Lies Buster, written so
another Base44 app (any stack: React + Base44 entities/functions) can rebuild it identically.

**How to use it:** copy everything from "PASTE FROM HERE" down into the other app's chat as one
message. The other Base will build its own copy against that app's own entities.

---

## PASTE FROM HERE

Build me the same visitor insight this app (Lies Buster) has. Requirements, exactly:

**1. Two entities, both admin-only for every operation (read, create, update, delete).**
A visitor's trail is personal data: only the app owner may read it, and only the owner's own
backend function may write it (it writes with the service role). Regular users and logged-out
visitors must have no access at all.

- `Visitor` — one row per browser. Fields: `key` (required, the random id the browser keeps),
  `ip_hash` (one-way hash of the connection address, never the address), `first_seen`,
  `last_seen`, `pageviews` (number), `sessions` (number), `country`, `region`, `city`,
  `device` (enum desktop/mobile/tablet), `browser`, `os`, `landing_path`, `last_path`,
  `referrer`, `source`, `medium`, `campaign`, `user_email` (filled once the browser signs in),
  `preview` (boolean), plus the standard `description` note field.
- `PageView` — one row per screen opened. Fields: `visitor_key` (required), `session_key`,
  `kind` (enum page_view/analysis/signup/signin/checkout, default page_view), `path` (required),
  `title`, `referrer`, `country`, `city`, `device` (enum desktop/mobile/tablet), `browser`, `os`,
  `user_email`, `preview` (boolean), plus `description`.
- Add matching enum colours in the entity schemas so the owner's data table reads at a glance.

**2. One backend function, `track-visit`, called from the browser on every screen change.**
- Accepts: `key`, `session`, `path`, `title`, `referrer`, `kind`, `preview`, `newSession`, `ua`.
- Validates `key` as 8–64 letters/digits; strips the query string and hash from `path` so the
  trail reads as pages (the campaign lives in its own fields).
- Reads the signed-in user with `auth.me()` and treats a 401 as a logged-out visitor — the app
  is public, so most people are not signed in.
- Resolves location **from the connection's own address** (a geo lookup on the IP), not from the
  edge's country header: the header describes the hop that reached the platform, which files
  everyone under the US. Keep the address only as a one-way hash.
- Derives `device`, `browser` and `os` from a user-agent string the browser sends in the body
  (the runtime strips the header).
- Upserts: if a `Visitor` with that key exists, update `last_seen`, `last_path`, increment
  `pageviews` (page views only) and `sessions` (when `newSession`), refresh geo and email;
  otherwise create the row with `first_seen`, `landing_path` and the campaign fields.
- Writes the `PageView` row for that screen.
- Rate-limits per IP and returns `{ok:true}` fast; never throw at the browser — tracking must
  never break a page.

**3. One browser-side tracker mounted once, above the router.**
- Keeps a random visitor id in `localStorage` and a random visit id in `sessionStorage`
  (16 bytes of crypto randomness each). Nothing about the person is stored in the browser.
- A visit ends after 30 minutes without a screen (`newSession` true when the gap is exceeded).
- Fires on every route change with the new path and document title.
- Excludes the builder's own windows — the framed preview (`window.self !== window.top`) and
  `preview--` / `commit--` / `preview-sandbox--` hostnames — by sending `preview: true`, so the
  owner's own browsing never looks like traffic.
- Campaign attribution, in priority order: `utm_source`/`utm_medium`/`utm_campaign`; else click
  ids (`gclid`/`gbraid`/`wbraid` → "google ads"/cpc, `fbclid` → "facebook ads", `ttclid` →
  "tiktok"); else the referring host matched against a known list (youtube, reddit, google,
  instagram, facebook, tiktok, bing, chatgpt, perplexity), falling back to the bare host.
- Wrapped in try/catch: a failed send is silent.

**4. The trail must connect to what the person did in the app, not only to pages.**
When the app records a visitor's own action (in this app, an analysis run without an account),
store the same visitor key on that record, so the owner's screen can show the message someone
typed beside the visit it came from.

**5. One owner-only screen, `Visitors`.**
- Loads the latest `Visitor` rows (server-side sort on `last_seen`, a page at a time with
  "load more", never the whole table).
- Each row: country flag or name, city, device, browser, source/campaign, how many screens and
  how many separate visits, first and last seen, the email if they signed in, and the landing
  page. A row expands into that browser's recent screens (`PageView`) and, when present, the
  messages it asked to be analysed.
- A "copy details" action per row that copies a plain-text block (all the above plus the recent
  trail) to the clipboard, so the owner can paste it into a chat with the assistant for analysis.
- A summary strip above the list: visitors today, new vs returning, top sources, top countries,
  and how many reached the analyser versus only the landing page.
- Live counters come from `count`/`aggregate` calls, not from the loaded page.
- Hide the screen from everyone but the owner: it sits behind a protected route, and the entities
  refuse non-admin reads, so a normal account that reaches the address sees nothing.

**6. Privacy rules to keep exactly.**
- Only a random id, a one-way address hash, coarse location, device/browser and the pages seen.
- No address, no name, no keystrokes, no third-party pixels beyond what the app already loads.
- Every row carries the standard `description` note so the owner can annotate a visitor.
- Give the owner a way to delete a visitor and their screens in one action (bulk delete on the
  admin screen), and say in the privacy policy that visits are recorded for security and
  improvement.

Build all of it: the two entities with their admin-only rules, the function, the tracker, the
owner screen, and the seeding of nothing (it fills itself as people arrive).

## PASTE ENDS HERE

---

## Notes for the owner (not part of the brief)

- The brief is deliberately written as *requirements*, not code: the other Base will write code
  that matches its own app's files, and a copied implementation would fight its layout.
- What the other app will NOT get: the shared `rateLimit` and `geo` helpers exist here as shared
  modules — the other Base will write equivalents in its own `base44/shared/` folder. If its
  plan has no geo lookup available it will fall back to coarse country only; tell it to say so
  rather than guess a location.
- Same privacy posture as this app: an owner-only trail, address kept as a hash, nothing about
  the person beyond what they themselves typed.
