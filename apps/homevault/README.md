# HomeVault

HomeVault is an offline-first household inventory and warranty tracker for appliances, electronics, furniture, vehicles and other belongings.

## Features

- Add item name, category, purchase date, optional warranty date, price, location and notes.
- Automatic warranty status: active, expiring within 30 days, expired, or no warranty date.
- Search and status filtering.
- Summary of item count, active warranties, urgent warranties and estimated value.
- Copy item details for a service-centre call.
- JSON backup export.
- Responsive mobile UI.

## Privacy and safety

- Data is stored only in this browser's localStorage.
- Do not save passwords, full card numbers, Aadhaar numbers, or other sensitive secrets.
- Warranty dates and estimates are reminders, not proof of coverage. Confirm claims with the seller or manufacturer.

## Stack

Vanilla HTML, CSS and JavaScript modules. No backend, account, analytics or external API.

## Local setup

Serve the repository with any static server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/apps/homevault/`.

## Environment variables

None.

## Tests

```bash
npm test
```

## Deployment

The parent gallery deploys from `main` through `.github/workflows/deploy-gallery.yml`. After merging this app into `main`, the app is available at:

`https://nayankamal305-hub.github.io/html/apps/homevault/`

The URL should be opened and verified after the gallery workflow completes.
