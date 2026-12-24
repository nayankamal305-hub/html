// Page wiring: every script a page loads must exist, every helper file must
// actually be loaded, and two loaded scripts must not declare the same name in
// a way the browser refuses (a `function` in one file plus a `const`/`let` for
// the same name in another kills the whole script with a SyntaxError).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
const check = (name, cond, detail = '') => checks.push({ name, pass: !!cond, detail });

const apps = fs.readdirSync(path.join(root, 'apps'))
  .filter((app) => fs.existsSync(path.join(root, 'apps', app, 'index.html')));

function scriptSrcs(html) {
  return [...html.matchAll(/<script[^>]+src=["']([^"']+)["']/g)].map((m) => m[1]);
}

function moduleImports(source) {
  return [...source.matchAll(/from\s*["']\.\/([^"']+)["']/g)].map((m) => m[1]);
}

function functionNames(source) {
  return new Set([...source.matchAll(/(?:^|[;}\s])function\s+([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]));
}

function lexicalNames(source) {
  const names = new Set();
  for (const m of source.matchAll(/\b(?:const|let)\s+([A-Za-z_$][\w$]*)\s*=/g)) names.add(m[1]);
  for (const m of source.matchAll(/\b(?:const|let)\s*\{([^}]*)\}\s*=/g)) {
    m[1].split(',').forEach((part) => {
      const name = part.split(':').pop().trim();
      if (/^[A-Za-z_$][\w$]*$/.test(name)) names.add(name);
    });
  }
  return names;
}

for (const app of apps) {
  const dir = path.join(root, 'apps', app);
  const html = fs.readFileSync(path.join(dir, 'index.html'), 'utf8');
  const srcs = scriptSrcs(html);

  // 1. every script the page asks for exists
  for (const src of srcs) {
    if (/^https?:/.test(src)) continue;
    check(`${app}: ${src} exists`, fs.existsSync(path.join(dir, src.replace(/^\.?\//, ''))));
  }

  // 2. every helper file in the folder is either loaded or imported
  const loaded = srcs.map((src) => path.basename(src));
  const sources = loaded.map((file) => {
    const full = path.join(dir, file);
    return { file, text: fs.existsSync(full) ? fs.readFileSync(full, 'utf8') : '' };
  });
  const imported = new Set(sources.flatMap((s) => moduleImports(s.text).map((p) => path.basename(p))));
  const helpers = fs.readdirSync(dir).filter((f) => f.endsWith('.js') && !f.endsWith('.test.js') && f !== 'sw.js');
  for (const helper of helpers) {
    check(`${app}: ${helper} is loaded or imported`, loaded.includes(helper) || imported.has(helper));
  }

  // 3. no name declared as a function in one loaded script and as const/let in another
  const seen = new Map();
  for (const source of sources) {
    for (const name of functionNames(source.text)) {
      seen.set(name, { ...(seen.get(name) || {}), fn: source.file });
    }
    for (const name of lexicalNames(source.text)) {
      seen.set(name, { ...(seen.get(name) || {}), lex: source.file });
    }
  }
  const clashes = [...seen.entries()].filter(([, where]) => where.fn && where.lex && where.fn !== where.lex);
  check(`${app}: no name declared twice across scripts`, clashes.length === 0,
    clashes.map(([name, w]) => `${name} (${w.fn} + ${w.lex})`).join(', '));
}

// 4. no two pages may share a title, or bookmarks, tabs and search results
//    cannot be told apart (two apps once shipped with the same one).
const titles = new Map();
const titlePages = ['index.html', 'backup.html', ...apps.map((app) => path.join('apps', app, 'index.html'))];
for (const page of titlePages) {
  const file = path.join(root, page);
  if (!fs.existsSync(file)) continue;
  const html = fs.readFileSync(file, 'utf8');
  const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1];
  if (!title) continue;
  const key = title.trim().toLowerCase();
  if (titles.has(key)) {
    check(`title "${title}" is unique`, false, `${titles.get(key)} and ${page}`);
  } else {
    titles.set(key, page);
    check(`title "${title}" is unique`, true);
  }
}

const failed = checks.filter((c) => !c.pass);
for (const c of checks) {
  if (!c.pass) console.log(`FAIL  ${c.name}${c.detail ? `  (${c.detail})` : ''}`);
}
console.log(`${checks.length - failed.length}/${checks.length} checks passed across ${apps.length} apps`);
process.exit(failed.length ? 1 : 0);
