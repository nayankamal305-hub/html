// Every app page must offer a way back to the gallery: someone who lands on an
// app from a shared link otherwise has no route to the other apps.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
const check = (name, cond, detail = '') => checks.push({ name, pass: !!cond, detail });

const apps = fs.readdirSync(path.join(root, 'apps'))
  .filter((app) => fs.existsSync(path.join(root, 'apps', app, 'index.html')));

for (const app of apps) {
  const file = path.join(root, 'apps', app, 'index.html');
  const html = fs.readFileSync(file, 'utf8');

  const link = html.match(/<a[^>]+href=["']([^"']+)["'][^>]*>\s*(?:&larr;|←)[^<]*All apps[^<]*<\/a>/i);
  if (!link) {
    check(`${app}: links back to the gallery`, false, 'no "← All apps" link');
    continue;
  }

  const resolved = path.posix
    .normalize(path.posix.join('apps', app, link[1]))
    .replace(/\/$/, '')
    .replace(/^\.\//, '');
  check(`${app}: link resolves to the gallery root`, resolved === '.', `${link[1]} -> ${resolved || '(root)'}`);
  check(`${app}: link is inside a labelled nav`, /<nav[^>]+aria-label=["']Gallery["']/i.test(html));
}

const failed = checks.filter((c) => !c.pass);
for (const c of checks) {
  if (!c.pass) console.log(`FAIL  ${c.name}${c.detail ? `  (${c.detail})` : ''}`);
}
console.log(`${checks.length - failed.length}/${checks.length} checks passed across ${apps.length} apps`);
process.exit(failed.length ? 1 : 0);
