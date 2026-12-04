# SettleMate

Offline-first shared-expense splitter for roommates, trips, flatmates and families in India.

## Features
- Add people and expenses
- Choose who paid and who participated
- Automatic net balances and simplified settlement plan
- INR formatting using en-IN
- Local-only storage in the browser
- Clipboard copy for settlement instructions
- Responsive accessible UI

## Stack
Vanilla HTML, CSS and JavaScript. No backend, account or analytics.

## Run locally
Serve the folder over HTTP because the app uses separate scripts:

```bash
python -m http.server 8000
```
Open http://localhost:8000.

## Test
```bash
npm test
```

## Deployment
This is a static app and can be deployed with GitHub Pages, Netlify or Cloudflare Pages. Publish the project folder as the site root.

## Privacy and limitations
Data stays in localStorage on the current browser. Clearing site data removes it. The app does not verify payments or connect to UPI/bank accounts; users should confirm settlements themselves.
