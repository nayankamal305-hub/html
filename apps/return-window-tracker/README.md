# Return Window Tracker

A privacy-first, mobile-friendly offline app for tracking return windows for online purchases.

## Features
- Add item, store, purchase date, return-window days, notes
- Urgent/open/expired/returned/kept status
- Local-only browser storage
- JSON backup export
- Accessible labels, validation, empty state, responsive layout
- No account, backend, analytics, payment data, or external API

## Stack
Vanilla HTML, CSS, JavaScript ES modules, browser LocalStorage and Web APIs.

## Local setup
Serve the repository over HTTP because ES modules and PWA manifests are best tested from a local server:
```bash
cd apps/return-window-tracker
python3 -m http.server 8080
```
Open http://localhost:8080

## Tests
```bash
npm test
```

## Deployment
This folder is intended to be included in the repository's gallery deployment. A live URL must be verified after the GitHub Pages workflow completes; do not infer it from the branch URL.

## Privacy
Only order metadata entered by the user is stored in this browser profile. Avoid entering card numbers, OTPs, or sensitive account credentials.
