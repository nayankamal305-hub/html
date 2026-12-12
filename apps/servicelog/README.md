# ServiceLog

Private, offline-first vehicle maintenance tracker for bikes, scooters, and cars.

## Features
- Log service name, vehicle, date, odometer, cost, and notes.
- See record count, vehicle count, and total spend.
- Search history and see next-due odometer information.
- Export a JSON backup.
- No login, backend, analytics, network requests, or payment data.

## Stack
Vanilla HTML/CSS/JavaScript ES modules, LocalStorage, browser Blob downloads, and a web app manifest.

## Local setup
Open `index.html` in a modern browser, or run a static server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` from the app directory.

## Environment variables
None.

## Testing
```bash
npm test
```

## Privacy and security
Data stays in the browser's LocalStorage. User-entered text is inserted with DOM `textContent` for the history view. This app does not collect phone numbers, vehicle registration numbers, or payment credentials.

## Deployment
This app is intended for the repository's GitHub Pages gallery. Merge the branch into `main`, allow the gallery workflow to run, and verify the generated Pages URL before sharing it.
