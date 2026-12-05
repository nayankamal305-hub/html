# Water Tank Reminder

An offline-first, mobile-friendly reminder board for household water tanks and pump routines.

## Features
- One-time, daily, and weekly reminders
- High-priority flag
- Local-only storage via browser localStorage
- Delete individual reminders or clear all
- Installable manifest for mobile browsers
- No account, analytics, external API, or server storage

## Run locally
Open `index.html` directly, or serve the folder with any static server.

## Test
```bash
npm test
```

## Privacy
Reminder data stays in this browser profile. Do not use it as a safety-critical substitute for supervision around water pumps or electrical equipment.

## Deployment
This folder is designed to be served as a static site under `/html/apps/water-tank-reminder/` when the repository's main GitHub Pages workflow publishes `main`.