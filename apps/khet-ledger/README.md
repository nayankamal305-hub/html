# Khet Ledger

Khet Ledger is an offline-first crop expense notebook for farmers and small agricultural households. It records farm input costs by crop and category, then calculates total spending and cost per acre when area is supplied.

## Features
- Record crop, expense category, date, amount in INR, land area in acres, and notes.
- Filter by crop and search crop/category/date/note.
- Dashboard totals and cost-per-acre estimate.
- Category spending breakdown.
- Export a spreadsheet-friendly CSV or a JSON backup; restore a JSON backup with validation and confirmation.
- Mobile-friendly, keyboard-accessible forms and tables.
- All records stay in browser LocalStorage; no account, analytics, network API, or backend.

## Stack
Vanilla HTML/CSS, JavaScript ES modules, browser LocalStorage and Blob downloads. No runtime dependencies.

## Local setup
Use a static server because the app uses ES modules:

```bash
cd apps/khet-ledger
python3 -m http.server 8080
```

Open http://localhost:8080.

## Environment variables
None.

## Tests
```bash
npm test
node --check app.js
node --check logic.mjs
```

The logic tests cover input validation, normalization, crop-specific totals, category totals, cost per acre, search, and CSV escaping.

## Deployment
This is a static client-only app. The repository gallery copies the complete `apps/` directory to GitHub Pages when its deployment workflow runs on `main`. The app path is `/html/apps/khet-ledger/`. It can also be hosted on any static host; preserve the relative asset paths. No server secrets are required.

## Privacy and limitations
Records are stored only in this browser profile. Export a backup before clearing site data or changing devices. Cost per acre is a simple recorded-expense estimate, not a profit, tax, subsidy, or crop-yield calculation. Amounts are user-entered and are not verified against receipts.
