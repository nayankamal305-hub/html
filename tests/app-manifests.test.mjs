// Checks that every app in the gallery can actually be installed:
// a linked manifest, an icon at 192 and 512 px that exists on disk, and the
// head tags a phone uses for a home-screen shortcut.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const appsDir = path.join(root, 'apps');
const problems = [];
const apps = fs.readdirSync(appsDir).filter(name => fs.statSync(path.join(appsDir, name)).isDirectory());

function pngSize(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 24 || buf.toString('hex', 0, 8) !== '89504e470d0a1a0a') return null;
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
}

for (const app of apps) {
  const dir = path.join(appsDir, app);
  const htmlPath = path.join(dir, 'index.html');
  const manifestPath = path.join(dir, 'manifest.webmanifest');
  if (!fs.existsSync(htmlPath)) { problems.push(`${app}: no index.html`); continue; }
  if (!fs.existsSync(manifestPath)) { problems.push(`${app}: no manifest.webmanifest`); continue; }

  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  } catch (error) {
    problems.push(`${app}: manifest is not valid JSON (${error.message})`);
    continue;
  }

  for (const field of ['name', 'short_name', 'start_url', 'display', 'theme_color']) {
    if (!manifest[field]) problems.push(`${app}: manifest is missing ${field}`);
  }
  if (manifest.display && manifest.display !== 'standalone' && manifest.display !== 'fullscreen' && manifest.display !== 'minimal-ui') {
    problems.push(`${app}: manifest display is ${manifest.display}`);
  }

  const start = path.join(dir, (manifest.start_url || '').replace(/^\.?\//, '') || 'index.html');
  const startFile = fs.existsSync(start) && fs.statSync(start).isDirectory() ? path.join(start, 'index.html') : start;
  if (!fs.existsSync(startFile)) problems.push(`${app}: start_url ${manifest.start_url} does not resolve to a file`);

  const icons = Array.isArray(manifest.icons) ? manifest.icons : [];
  const sized = new Map();
  for (const icon of icons) {
    if (!icon.src) { problems.push(`${app}: an icon has no src`); continue; }
    const file = path.join(dir, icon.src.replace(/^\.?\//, ''));
    if (!fs.existsSync(file)) { problems.push(`${app}: icon file ${icon.src} does not exist`); continue; }
    if (icon.src.endsWith('.png')) {
      const size = pngSize(file);
      if (!size) { problems.push(`${app}: ${icon.src} is not a PNG`); continue; }
      const declared = (icon.sizes || '').split(' ').find(s => /^\d+x\d+$/.test(s));
      if (declared && declared !== `${size.width}x${size.height}`) {
        problems.push(`${app}: ${icon.src} says ${declared} but is ${size.width}x${size.height}`);
      }
      sized.set(size.width, icon.src);
    }
  }
  for (const need of [192, 512]) {
    if (!sized.has(need)) problems.push(`${app}: no ${need}x${need} PNG icon`);
  }

  const html = fs.readFileSync(htmlPath, 'utf8');
  if (!/<link[^>]+rel=["']manifest["']/i.test(html)) problems.push(`${app}: index.html does not link the manifest`);
  if (!/<meta[^>]+name=["']theme-color["']/i.test(html)) problems.push(`${app}: index.html has no theme-color`);
  const touch = html.match(/<link[^>]+rel=["']apple-touch-icon["'][^>]*href=["']([^"']+)["']/i);
  if (!touch) {
    problems.push(`${app}: index.html has no apple-touch-icon`);
  } else if (!fs.existsSync(path.join(dir, touch[1].replace(/^\.?\//, '')))) {
    problems.push(`${app}: apple-touch-icon ${touch[1]} does not exist`);
  }
}


// --- the gallery itself ---------------------------------------------------
const rootManifestPath = path.join(root, 'manifest.webmanifest');
if (!fs.existsSync(rootManifestPath)) {
  problems.push('gallery root: no manifest.webmanifest');
} else {
  let rootManifest;
  try {
    rootManifest = JSON.parse(fs.readFileSync(rootManifestPath, 'utf8'));
  } catch (error) {
    problems.push(`gallery root: manifest is not valid JSON (${error.message})`);
  }
  if (rootManifest) {
    for (const field of ['name', 'short_name', 'start_url', 'display', 'theme_color']) {
      if (!rootManifest[field]) problems.push(`gallery root: manifest is missing ${field}`);
    }
    const rootIcons = new Map();
    for (const icon of rootManifest.icons || []) {
      const file = path.join(root, (icon.src || '').replace(/^\.?\//, ''));
      if (!fs.existsSync(file)) { problems.push(`gallery root: icon file ${icon.src} does not exist`); continue; }
      const size = pngSize(file);
      if (!size) { problems.push(`gallery root: ${icon.src} is not a PNG`); continue; }
      rootIcons.set(size.width, icon.src);
    }
    for (const need of [192, 512]) {
      if (!rootIcons.has(need)) problems.push(`gallery root: no ${need}x${need} PNG icon`);
    }
    const rootHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    if (!/<link[^>]+rel=["']manifest["']/i.test(rootHtml)) problems.push('gallery root: index.html does not link the manifest');
    if (!/<link[^>]+rel=["']apple-touch-icon["']/i.test(rootHtml)) problems.push('gallery root: index.html has no apple-touch-icon');
  }
}
console.log('checked gallery root');

for (const app of apps) console.log(`checked ${app}`);
if (problems.length) {
  console.error(`\n${problems.length} problem(s):`);
  for (const p of problems) console.error('  ' + p);
  process.exit(1);
}
console.log(`\nAll ${apps.length} app manifests are installable.`);
