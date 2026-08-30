# Fest Desk — Campus Event Management & Registration Portal

A web-based portal for managing campus fests, workshops, seminars, and
competitions: students discover events, register with live seat-count
visibility, and get an instant confirmation slip. Organizers get a
dashboard to publish events, adjust seat limits, and review registrations.

Built for the CA1 problem statement: **"Campus Event Management &
Registration Portal — event discovery, live seat-count tracking,
registration slip generation, and over-registration prevention."**

## Features

- **Event discovery** — searchable, filterable grid of events with category
  badges, dates, venues, and a live seat-fill bar per event.
- **Live seat-count tracking** — every card and detail page shows seats
  remaining out of the total; the page re-renders instantly (including
  across open tabs) whenever a registration is made or cancelled.
- **Registration & slip generation** — a short form collects name,
  registration number, program, email, and phone, then generates a
  ticket-style confirmation slip with a unique ticket code, printable or
  savable as a PDF.
- **Over-registration prevention** — the registration function re-checks
  the live seat count and registration deadline immediately before
  committing, and rejects submissions once a seat limit or deadline is
  hit, or if the same registration number tries to register twice for one
  event.
- **My Slips lookup** — students can look up all their registrations by
  registration number and cancel one (which releases the seat back to the
  pool).
- **Organizer/Admin dashboard** — passcode-gated view to publish new
  events, edit seat limits, delete events, review/remove individual
  registrations, and export all registrations to CSV.

## Tech stack

Plain HTML, CSS, and vanilla JavaScript — no build step, no framework, so
it runs directly on GitHub Pages. Data is persisted in the browser via
`localStorage`, which acts as the "database" for this demo (see
`app.js` → the `DB` object) and is what you'd swap out for real API calls
if you later add a backend.

Event data is seed/demo content: event *categories* (AI summit, cultural
induction night, Space Day, entrepreneurship pitch day, etc.) were pulled
from the kinds of major happenings LPU covers on its own news portal,
but that portal is a news blog, not a live registration system — so the
actual dates, venues, and seat numbers here are illustrative demo values,
not scraped live data.

## Project structure

```
campus-events/
├── index.html     # app shell + routing container
├── style.css      # all styling (festival-poster visual theme)
├── app.js         # routing, seed data, registration logic, admin logic
└── README.md
```

## Running it locally

No build tools needed. Just serve the folder:

```bash
cd campus-events
python3 -m http.server 8000
# then open http://localhost:8000
```

(Opening `index.html` directly by double-clicking also works in most
browsers, since there's no server-side code.)

## Deploying to GitHub Pages

1. Create a new GitHub repository and push this folder's contents to the
   `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Fest Desk: campus event management & registration portal"
   git branch -M main
   git remote add origin https://github.com/<your-username>/<repo-name>.git
   git push -u origin main
   ```
2. In the repo, go to **Settings → Pages**.
3. Under **Build and deployment → Source**, choose **Deploy from a
   branch**, pick branch `main` and folder `/ (root)`, then **Save**.
4. Your site will be live at
   `https://<your-username>.github.io/<repo-name>/` within a minute or two.

## Admin access

The organizer dashboard is behind a demo passcode (not real
authentication — fine for a CA project, swap for real auth in
production):

```
Passcode: campus2026
```

## Notes for the viva

- `DB.register()` in `app.js` is the core over-registration guard: it
  re-reads the latest seat count and deadline right before writing, so
  it rejects a submission the moment capacity is reached rather than
  trusting whatever the UI last displayed.
- Seat state lives in `localStorage` under `fd_events_v1` and
  `fd_registrations_v1` — open DevTools → Application → Local Storage to
  show the data model live during a demo.
- The `storage` event listener at the bottom of `app.js` is what makes
  seat counts update live across multiple open tabs (e.g. two "students"
  registering at once), which is a good thing to demonstrate for the
  live seat-count requirement.
