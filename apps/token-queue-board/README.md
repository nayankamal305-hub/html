# Token Queue Board

Offline-first token queue manager for clinics, shops and service counters.

## Features
- Issue numbered tokens with optional customer name and service
- Priority queue support
- Call next token or any waiting token
- Filter, remove mistakes, reset the day
- Browser-only localStorage storage
- Responsive and keyboard-friendly UI

## Run locally
Because this app uses ES modules, serve it over HTTP:

```bash
cd apps/token-queue-board
python -m http.server 8000
```
Open http://localhost:8000/.

## Test
```bash
npm test
```

## Deployment
Static app suitable for GitHub Pages or another static host. No secrets or environment variables are required.

## Privacy
Queue data stays in the browser on the device. Avoid entering sensitive medical details on shared devices.
