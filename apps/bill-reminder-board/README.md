# Bill Reminder Board

A privacy-first, offline-friendly bill tracker for rent, EMIs, subscriptions and utility bills.

## Features
- Add bills with amount, due date, category and autopay flag
- Due-soon and overdue summaries
- Mark paid, snooze by 7 days, search and filter
- Export/import JSON backup
- Local-only storage; no account, analytics or server
- Installable PWA shell

## Local setup
Serve this folder over HTTP because the app uses ES modules:
```bash
python3 -m http.server 8080
```
Open http://localhost:8080.

## Tests
```bash
npm test
```

## Privacy and limitations
Data is stored in this browser's localStorage. Clearing browser data removes it. The app does not send notifications; use your device calendar for alerts. Imported JSON is normalized before display.

## Deployment
Static files can be hosted on GitHub Pages, Netlify or Cloudflare Pages. No environment variables are required.