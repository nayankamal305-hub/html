# Mandi Price Notes

Offline-first personal log for vegetables, groceries, and daily essentials.

## Features
- Add item, market/shop, date, quantity, amount, and note
- Effective rupees-per-kilogram calculation
- Search by item, market, or note
- Summary cards and JSON backup export
- Responsive mobile-friendly UI
- Local-only storage

## Stack
Vanilla HTML/CSS/JavaScript ES modules, LocalStorage, Blob download, and a PWA manifest.

## Local setup
Serve the repository with any static server, for example: python3 -m http.server 8080
Open /apps/mandi-price-notes/ in the browser.

## Environment variables
None.

## Testing
Run npm test inside this app directory.

## Deployment
The parent repository deploys the whole gallery from main via GitHub Actions. Merge this app into main only after review; a branch URL is not a live app URL.

## Privacy
Do not enter sensitive personal information. Data stays in browser LocalStorage.
