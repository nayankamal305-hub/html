# AutoFare Log

AutoFare Log is an offline-first mobile web app for tracking daily commute costs across auto-rickshaw, bus, metro, cab, bike, and other modes.

## Features
- Record date, mode, route, fare, trip count, and note.
- See this month's spend, total trip count, and average fare per trip.
- Search by route, mode, or note.
- Export a JSON backup.

## Stack
Vanilla HTML/CSS/JavaScript ES modules, LocalStorage, and browser download APIs. No backend, account, analytics, or external API.

## Local setup
Serve this folder with a static server because ES modules are used:

```bash
python3 -m http.server 8080
```

Open `http://localhost:8080`.

## Environment variables
None.

## Tests
```bash
npm test
```
The test suite covers normalization, totals, average fare, search, and monthly totals.

## Deployment
Static client-only app. Deploy the folder to GitHub Pages, Netlify, Vercel, or another static host. No server-side secrets are required.

## Privacy and safety
All data stays in browser LocalStorage unless the user exports it. Do not store card numbers, UPI PINs, or other secrets in notes.
