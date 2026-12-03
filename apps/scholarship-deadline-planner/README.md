# Scholarship Deadline Planner

Offline-first scholarship tracker for students.

## Features
- Add scholarship, provider, deadline, amount, documents and notes
- Due-soon, overdue and applied states
- Search, filter, delete and mark applied
- JSON export/import backup
- Local-only storage; no backend or analytics

## Local run
Because the app uses ES modules:
\`\`\`bash
python3 -m http.server 8000
\`\`\`
Open \`http://localhost:8000/apps/scholarship-deadline-planner/\`.

## Test
\`\`\`bash
npm test
\`\`\`

## Deploy
Deploy the folder to GitHub Pages, Netlify or Cloudflare Pages. No environment variables are required.

## Privacy
Do not store passwords, OTPs or sensitive identity numbers in notes.