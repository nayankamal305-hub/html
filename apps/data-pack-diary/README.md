# DataPack Diary

A privacy-first, mobile-friendly tracker for SIM, broadband, and OTT recharge validity.

## Features
- Track provider, plan name, price, recharge date, validity, and auto-renew flag.
- Automatic active, renew-soon, urgent, and expired status.
- Filter plans and export a JSON backup.
- LocalStorage-only; no phone numbers, accounts, analytics, or external APIs.

## Stack
Vanilla HTML/CSS/JavaScript ES modules, LocalStorage, Blob downloads, and a PWA manifest.

## Local setup
Serve this directory with a static server because ES modules are used:

    python3 -m http.server 8080

Open http://localhost:8080.

## Environment variables
None.

## Tests
    npm test

The test suite covers normalization, expiry dates, remaining days, status buckets, and summary totals.

## Deployment
Static client-only app. The repository's main branch GitHub Pages workflow publishes every app under /html/apps/<app>/ after the branch is merged to main. No secrets are required.

## Privacy and safety
All entered data stays in the current browser's LocalStorage unless exported. Validity is an estimate; provider billing rules and grace periods can differ.