# MeterMate

MeterMate is an offline-first web app for recording household meter readings and estimating the next bill using configurable slab rates.

## Features
- Record dated readings for electricity, water, or gas meters.
- See latest reading, tracked count, and average daily usage.
- Estimate bill from previous/current readings, fixed charge, and three editable slabs.
- Export a JSON backup.
- Responsive, accessible, mobile-friendly layout.

## Stack
Vanilla HTML, CSS, JavaScript ES modules, LocalStorage, and browser Web APIs. No backend, account, analytics, or external API.

## Local setup
Serve this folder with any static server because ES modules are used:

    python3 -m http.server 8080

Open http://localhost:8080.

## Environment variables
None.

## Tests
Run: npm test

The test suite covers reading normalization, unit deltas, slab charges, bill totals, and average daily use.

## Deployment
This is a static client-only app. It can be deployed with GitHub Pages, Netlify, Vercel static hosting, or any static file host. No server-side secrets are required.

## Privacy and safety
All entered data stays in the current browser LocalStorage unless the user exports it. Do not use the estimate as an official bill; utility tariffs, taxes, rebates, and meter rules vary by provider.