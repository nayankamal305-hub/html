// The backup page: the export/restore logic must round-trip, reject junk
// files, and the page must be reachable from the gallery.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

const checks = [];
const check = (name, cond, detail = '') => checks.push({ name, pass: !!cond, detail });

// --- files and wiring ----------------------------------------------------
const html = read('backup.html');
const js = read('backup.js');
check('backup.html exists', html.includes('<h1>Backup and restore</h1>'));
check('backup.html loads backup.js', /<script src="\.\/backup\.js"><\/script>/.test(html));
check('backup.html has export, file input and restore controls',
  ['exportBtn', 'fileInput', 'restoreBtn'].every((id) => html.includes(`id="${id}"`)));
check('backup.html links back to the gallery', /href="\.\/"/.test(html));
check('gallery links to the backup page', read('index.html').includes('href="./backup.html"'));

// --- logic ---------------------------------------------------------------
const context = { console, Date, JSON, Object, String, Error };
vm.createContext(context);
vm.runInContext(js, context);
const Backup = context.AppsBackup;
check('backup.js exposes its helpers', !!Backup && typeof Backup.collect === 'function');
check('accepts a backup at the 10 MB limit', Backup.validateFileSize({ size: Backup.MAX_BACKUP_BYTES }) === null);
check('rejects a backup larger than 10 MB before reading', /10 MB/.test(Backup.validateFileSize({ size: Backup.MAX_BACKUP_BYTES + 1 })));
check('rejects a missing or invalid file size', typeof Backup.validateFileSize({}) === 'string');

function store(initial = {}) {
  const map = new Map(Object.entries(initial));
  return {
    get length() { return map.size; },
    key: (i) => (i < map.size ? [...map.keys()][i] : null),
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => { map.set(k, String(v)); },
    removeItem: (k) => { map.delete(k); },
    _map: map
  };
}

const source = store({
  'khata-lite:entries': '[{"amount":250}]',
  'metermate:readings': '[{"value":1234.5}]',
  'settlemate:people': '["a","b"]'
});
const payload = Backup.collect(source);
check('collect keeps every entry', payload.entries === 3 && Object.keys(payload.data).length === 3, `${payload.entries} entries`);
check('collect stamps a format and version', payload.format === 'kamal-apps-backup' && payload.version === 1);
check('collect stamps a date', typeof payload.exportedAt === 'string' && payload.exportedAt.length >= 10, payload.exportedAt);
check('summary counts entries and bytes', Backup.summarize(payload).entries === 3 && Backup.summarize(payload).bytes > 0);

const target = store({ 'old:key': 'gone' });
const restored = Backup.apply(target, JSON.parse(JSON.stringify(payload)));
check('apply replaces old data and restores every entry', restored === 3 && target._map.size === 3 && !target._map.has('old:key'), `${restored} restored, ${target._map.size} keys now`);
check('apply keeps values byte for byte', target.getItem('metermate:readings') === '[{"value":1234.5}]');


const rollbackStore = store({ 'existing:record': 'keep-me' });
const originalSetItem = rollbackStore.setItem;
rollbackStore.setItem = (key, value) => {
  if (key === 'metermate:readings') throw new Error('simulated quota error');
  originalSetItem(key, value);
};
let rollbackMessage = '';
try {
  Backup.apply(rollbackStore, payload);
} catch (error) {
  rollbackMessage = error.message;
}
check('failed restore rolls back previous browser data',
  rollbackMessage.includes('previous browser data was restored') &&
  rollbackStore._map.size === 1 && rollbackStore.getItem('existing:record') === 'keep-me',
  rollbackMessage);

const empty = Backup.collect(store());
check('empty storage collects nothing', empty.entries === 0);

// junk must be refused rather than written
const rejections = [
  ['null', null],
  ['a string', 'hello'],
  ['another app file', { format: 'something-else', version: 1, data: { a: 'b' } }],
  ['a newer version', { format: 'kamal-apps-backup', version: 2, data: { a: 'b' } }],
  ['no data', { format: 'kamal-apps-backup', version: 1 }],
  ['empty data', { format: 'kamal-apps-backup', version: 1, data: {} }],
  ['non-string values', { format: 'kamal-apps-backup', version: 1, data: { a: 5 } }]
];
for (const [label, value] of rejections) {
  const problem = Backup.validate(value);
  check(`rejects ${label}`, typeof problem === 'string' && problem.length > 0, problem || 'accepted');
  let threw = false;
  try {
    Backup.apply(store(), value);
  } catch (error) {
    threw = true;
  }
  check(`apply refuses ${label}`, threw);
}

check('file name is dated', /^apps-backup-\d{4}-\d{2}-\d{2}\.json$/.test(Backup.fileName(new Date('2026-12-15T10:00:00Z'))), Backup.fileName(new Date('2026-12-15T10:00:00Z')));

const failed = checks.filter((c) => !c.pass);
for (const c of checks) {
  if (!c.pass) console.log(`FAIL  ${c.name}${c.detail ? `  (${c.detail})` : ''}`);
}
console.log(`${checks.length - failed.length}/${checks.length} checks passed`);
process.exit(failed.length ? 1 : 0);
