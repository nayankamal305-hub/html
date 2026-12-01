# FeeFlow

FeeFlow is an offline-first student fee planner for tuition, hostel, exam, transport, and other recurring payments.

## Features
- Add fee name, amount, due date, and category
- Mark items paid or pending
- Automatic overdue status
- INR totals for total, paid, pending, and overdue amounts
- Filter by all, pending, overdue, or paid
- Responsive mobile-first UI
- Local-only storage via localStorage; no account or server

## Run locally
Because the app uses ES modules, serve this folder over HTTP:

```bash
python -m http.server 8000
```
Then open http://localhost:8000.

## Test

```bash
npm test
```

## Deployment
This is a static app. Deploy the folder to GitHub Pages, Netlify, Vercel static hosting, or any static web host. No environment variables are required.

## Privacy and limitations
Data is kept in the browser on the current device. Clearing browser storage removes the plan. This is a personal planning aid, not an official fee receipt or payment system.