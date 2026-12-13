# GasBook

GasBook is an offline-first LPG refill tracker for Indian households. It stores refill history in the current browser only.

## Features
- Track cylinder type, supplier, refill date, cost, interval, and note.
- Estimate the next refill date.
- See due-soon and overdue refills.
- Search history and export a JSON backup.

## Stack
Vanilla HTML/CSS/JS ES modules, LocalStorage, and a PWA manifest. No backend or external API.

## Local setup
Serve this folder with any static server because ES modules require HTTP.

python3 -m http.server 8080

Then open http://localhost:8080 from this folder.

## Tests
Run: npm test

## Privacy
No account, network requests, analytics, phone number, address, or payment credentials are collected. Data stays in the current browser profile. Exported backups contain only entries you add.

## Deployment
This folder is intended for the repository GitHub Pages gallery at /html/apps/gasbook/. Publish it by merging the branch into main, then verify the generated Pages URL.
