// Accessibility floor for every page in the gallery: each form control needs a
// name a screen reader can read, and each page needs a language and a title.
// Placeholders alone are not a name: they vanish as soon as someone types.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const checks = [];
const check = (name, cond, detail = '') => checks.push({ name, pass: !!cond, detail });

const pages = ['index.html', 'backup.html'];
for (const app of fs.readdirSync(path.join(root, 'apps'))) {
  const file = path.join('apps', app, 'index.html');
  if (fs.existsSync(path.join(root, file))) pages.push(file);
}

function controlsIn(html) {
  return [...html.matchAll(/<(input|select|textarea)\b[^>]*>/g)].map((m) => ({
    tag: m[0],
    at: m.index,
    type: (m[0].match(/type=["']([^"']+)["']/) || [])[1] || ''
  }));
}

function hasName(html, control) {
  const tag = control.tag;
  if (/aria-label(?:ledby)?=/.test(tag)) return true;

  const id = (tag.match(/\bid=["']([^"']+)["']/) || [])[1];
  if (id) {
    const escaped = id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`<label[^>]*\\bfor=["']${escaped}["']`, 'i').test(html)) return true;
  }

  // A control wrapped in a label element counts too.
  const before = html.slice(0, control.at);
  return before.lastIndexOf('<label') > before.lastIndexOf('</label>');
}

for (const page of pages) {
  const html = fs.readFileSync(path.join(root, page), 'utf8');

  check(`${page}: declares a language`, /<html[^>]+lang=["'][a-z-]+["']/i.test(html));
  check(`${page}: has a title`, /<title>[^<]{3,}<\/title>/i.test(html));

  const controls = controlsIn(html).filter((c) => c.type !== 'hidden');
  const unnamed = controls.filter((c) => !hasName(html, c));
  check(`${page}: every control has a name`, unnamed.length === 0, unnamed.map((c) => c.tag.slice(0, 60)).join(' | '));

  const images = [...html.matchAll(/<img\b[^>]*>/g)].map((m) => m[0]);
  const unlabelledImages = images.filter((img) => !/\balt=/.test(img));
  check(`${page}: every image has alt text`, unlabelledImages.length === 0, unlabelledImages.join(' | '));
}

const failed = checks.filter((c) => !c.pass);
for (const c of checks) {
  if (!c.pass) console.log(`FAIL  ${c.name}${c.detail ? `  (${c.detail})` : ''}`);
}
console.log(`${checks.length - failed.length}/${checks.length} checks passed across ${pages.length} pages`);
process.exit(failed.length ? 1 : 0);
