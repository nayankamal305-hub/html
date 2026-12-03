# Document Expiry Tracker

A private, offline-first reminder app for tracking expiry dates of IDs, vehicle papers, insurance, travel documents and other renewals.

## Features
- Add, edit and delete documents
- Categories for Identity, Vehicle, Insurance, Travel, Work and Other
- Status buckets: valid, due in 31–90 days, due within 30 days and expired
- Indian date formatting and mobile-friendly layout
- Data stored only in browser `localStorage`
- No document-number field, no analytics and no backend

## Local setup
This is a small static ES-module app. Serve the folder over HTTP:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000`.

## Test

```bash
npm test
```

The test suite checks date calculations, status buckets, sorting and summary counts.

## Deployment
The app can be deployed to GitHub Pages, Netlify or Cloudflare Pages as a static site. Point the host at this folder. No environment variables are required.

## Privacy and limitations
Data stays in this browser profile. Clearing site data or switching browsers removes it. This tool is a reminder aid, not an official document-verification service.