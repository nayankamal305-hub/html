# ClassTrack

A privacy-first, mobile-friendly weekly timetable and attendance tracker for students.

## Features
- Add classes with day, time, room, and teacher
- Filter the timetable by day
- Update attendance with one tap
- Automatic attendance percentage and status label
- Today’s class count, saved class count, and JSON backup export
- Offline-first: data stays in LocalStorage

## Stack
Vanilla HTML, CSS, JavaScript ES modules, LocalStorage, browser Blob API, and a web app manifest.

## Local setup
Serve this directory with any static server because ES modules are used.

~~~bash
cd apps/classtrack
python3 -m http.server 8080
~~~
Open http://localhost:8080.

## Environment variables
None.

## Testing
~~~bash
npm test
~~~
This runs node logic.test.mjs.

## Deployment
The parent repository deploys from main through .github/workflows/deploy-gallery.yml. Merge this app into main; the app will be available under /html/apps/classtrack/.

## Privacy and safety
No network requests, account system, or sensitive identifiers are collected. Exported backups are local files controlled by the user.