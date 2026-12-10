# ChoreMate

A privacy-first household chore planner for phones and desktops.

## Features
- One-time, daily, and weekly chores
- Assignment, due dates, priorities, search, and filters
- Completing recurring chores advances the next due date
- Local-only storage and no network calls
- Accessible empty states and confirmation before clearing data

## Stack
Vanilla HTML/CSS/JavaScript ES modules, LocalStorage, and a PWA manifest.

## Local setup
Run a static server from this folder:
python3 -m http.server 8080
Then open http://localhost:8080.

## Test
npm test

## Privacy and security
No account, analytics, API, or server. Data is stored only in this browser. User-entered text is rendered with textContent rather than HTML interpolation.

## Deployment
This app can be served as a static site. Verify the public URL after the repository deployment workflow completes.