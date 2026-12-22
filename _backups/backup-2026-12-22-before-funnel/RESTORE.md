# Backup — 22 December 2026, before the funnel rebuild

A complete copy of the app exactly as it was before the conversion work.
Everything below this folder is the untouched original.

## To undo, say: "undo"

That restores these four files from this folder:

- `src/App.jsx` — the front door was the splash page (`Landing`); the boot spinner was a plain ring.
- `src/pages/Home.jsx` — the header button for a visitor said "Sign in" and went to the login form;
  the guest limit note sent people to the login form; the profile menu's introduction item opened `/`.
- `src/components/GuestLimitNote.jsx` — the button said "Sign in".
- `src/components/analyze/VerdictStage.jsx` — a visitor got a single "Sign in to save" button after a reading.

Nothing else was touched. The backend, the entities, the database records, the native
builds and the payments were not modified.

## What changed

1. `/` now opens the analyser itself instead of the splash page.
2. A visitor is offered an account at the moment their first reading lands.
3. The header button and the out-of-free-readings note now lead to creating an account.
4. The profile menu's introduction item opens the tour page.

## To restore by hand

Copy any of the four files from this folder back over its counterpart in `src/`.
