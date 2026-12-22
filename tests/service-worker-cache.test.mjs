// Verify that successful network responses are cached for offline use and that
// the cache write is kept alive for the fetch event's lifetime.
import fs from 'node:fs';
import vm from 'node:vm';

const source = fs.readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
const handlers = {};
const lifetime = [];
let releaseWrite;
let writes = 0;
const networkResponse = { ok: true, clone: () => ({ cachedCopy: true }) };
const cache = {
  put: () => {
    writes += 1;
    return new Promise((resolve) => { releaseWrite = resolve; });
  }
};
const context = {
  URL,
  Response: { error: () => ({ error: true }) },
  fetch: async () => networkResponse,
  caches: {
    open: async () => cache,
    match: async () => undefined,
    keys: async () => ['gallery-v2'],
    delete: async () => true
  },
  self: {
    location: { origin: 'https://gallery.example' },
    clients: { claim: async () => {} },
    skipWaiting: () => {},
    addEventListener: (name, handler) => { handlers[name] = handler; }
  }
};
vm.runInNewContext(source, context);

const checks = [];
const check = (name, condition) => checks.push({ name, pass: Boolean(condition) });
let delivered;
handlers.fetch({
  request: { method: 'GET', url: 'https://gallery.example/apps/demo/', mode: 'navigate' },
  respondWith: (promise) => { delivered = promise; },
  waitUntil: (promise) => lifetime.push(promise)
});
const result = await delivered;
await Promise.resolve();
check('network response is returned unchanged', result === networkResponse);
check('successful response starts one cache write', writes === 1);
check('cache write extends fetch event lifetime', lifetime.length === 1);
if (releaseWrite) releaseWrite();
await Promise.all(lifetime);

const failures = checks.filter((item) => !item.pass);
for (const item of checks) if (!item.pass) console.error(`FAIL ${item.name}`);
console.log(`${checks.length - failures.length}/${checks.length} service-worker cache checks passed`);
process.exit(failures.length ? 1 : 0);
