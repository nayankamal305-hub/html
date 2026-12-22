# Personal Apps

Small, privacy-first tools. Everything runs offline in the browser; nothing leaves the device.

**Live gallery: https://nayankamal305-hub.github.io/html/**

| App | Path |
| --- | --- |
| Bill Buddy | [apps/bill-buddy](./apps/bill-buddy/) |
| Bill Reminder Board | [apps/bill-reminder-board](./apps/bill-reminder-board/) |
| Document Expiry Tracker | [apps/document-expiry-tracker](./apps/document-expiry-tracker/) |
| Emergency Info Card | [apps/emergency-info-card](./apps/emergency-info-card/) |
| FeeFlow | [apps/feeflow](./apps/feeflow/) |
| Khata Lite | [apps/khata-lite](./apps/khata-lite/) |
| Ration Budget Planner | [apps/ration-budget-planner](./apps/ration-budget-planner/) |
| SettleMate | [apps/settlemate](./apps/settlemate/) |
| MeterMate | [apps/metermate](./apps/metermate/) |
| Mandi Price Notes | [apps/mandi-price-notes](./apps/mandi-price-notes/) |
| Return Window Tracker | [apps/return-window-tracker](./apps/return-window-tracker/) |
| Water Tank Reminder | [apps/water-tank-reminder](./apps/water-tank-reminder/) |
| Scholarship Deadline Planner | [apps/scholarship-deadline-planner](./apps/scholarship-deadline-planner/) |
| Token Queue Board | [apps/token-queue-board](./apps/token-queue-board/) |
| UPI Safety Checker | [apps/upi-safety-checker](./apps/upi-safety-checker/) |
| UPI Suraksha Check | [apps/upi-suraksha-check](./apps/upi-suraksha-check/) |
| Khet Ledger | [apps/khet-ledger](./apps/khet-ledger/) |

## How publishing works

`main` is the single deploy source. `.github/workflows/deploy-gallery.yml` runs every
app's tests, assembles `index.html`, `sw.js` and `apps/` and deploys it to GitHub Pages.
Each app is served at `/html/apps/<app>/`.

`backup.html` saves everything the apps keep in this browser into one JSON file and
restores it again, for a phone change or cleared browser data. It is linked from the
gallery footer, and the gallery itself now has a manifest and icons so it can be added
to a home screen.

`sw.js` is one shared service worker for the whole gallery. Pages are fetched from the
network first and kept in the cache as the offline fallback, so a page you opened once
still works without a network. Bump `CACHE_NAME` in `sw.js` when old cached copies must
be thrown away.

To publish a new app: add `apps/<app>/` to `main` (merge its build branch) and push.
The old per-branch `deploy-<app>.yml` workflows are retired: they deployed one app as
the whole site and replaced everything else.
