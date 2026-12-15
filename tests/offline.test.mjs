// Every page must register the shared service worker that lives at the site
// root, and the deploy must ship it. Otherwise "works offline" is not true for
// anyone who opens an app without a network.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
const check = (name, cond, detail = '') => checks.push({ name, pass: !!cond, detail });

const swPath = path.join(root, 'sw.js');
check('sw.js exists at the site root', fs.existsSync(swPath));
const sw = fs.existsSync(swPath) ? fs.readFileSync(swPath, 'utf8') : '';
for (const hook of ['install', 'activate', 'fetch']) {
  check(`sw.js handles ${hook}`, new RegExp(`addEventListener\\("${hook}"`).test(sw));
}
check('sw.js names a cache version', /const CACHE_NAME = "[^"]+";/.test(sw));
check('sw.js tries the network before the cache for pages', /request\.mode === "navigate"/.test(sw));

const pages = [{ file: 'index.html', depth: 0 }, { file: 'backup.html', depth: 0 }];
for (const app of fs.readdirSync(path.join(root, 'apps'))) {
  const dir = path.join(root, 'apps', app);
  if (fs.statSync(dir).isDirectory() && fs.existsSync(path.join(dir, 'index.html'))) {
    pages.push({ file: `apps/${app}/index.html`, depth: 2 });
  }
}

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page.file), 'utf8');
  const match = html.match(/serviceWorker\.register\("([^"]+)"\)/);
  if (!match) {
    check(`${page.file}: registers a service worker`, false, 'no register() call');
    continue;
  }
  const resolved = path.posix.normalize(
    path.posix.join(path.posix.dirname(page.file), match[1])
  );
  check(`${page.file}: registers the root worker`, resolved === 'sw.js', `${match[1]} -> ${resolved}`);
  check(`${page.file}: register() is guarded`, /"serviceWorker" in navigator/.test(html));
}

const workflow = fs.readFileSync(path.join(root, '.github/workflows/deploy-gallery.yml'), 'utf8');
check('deploy ships sw.js', /cp [^\n]*\bsw\.js\b[^\n]*_site/.test(workflow), 'workflow assemble step');
check('deploy runs this test', /node tests\/offline\.test\.mjs/.test(workflow));

const failed = checks.filter(c => !c.pass);
for (const c of checks) {
  if (!c.pass) console.log(`FAIL  ${c.name}${c.detail ? `  (${c.detail})` : ''}`);
}
console.log(`${checks.length - failed.length}/${checks.length} checks passed across ${pages.length} pages`);
process.exit(failed.length ? 1 : 0);
