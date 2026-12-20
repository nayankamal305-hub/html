import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
import vm from 'node:vm';

const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
if (!scriptMatch) throw new Error('no inline script found');

// Cards parsed from the real markup
const cards = [...html.matchAll(/<a class="card" href="([^"]+)">\s*<h2>([^<]*)<\/h2>\s*<p>([^<]*)<\/p>/g)]
  .map(m => ({ href: m[1], title: m[2], desc: m[3] }));

function el(text = '') {
  const handlers = {};
  return {
    textContent: text,
    hidden: false,
    addEventListener(type, fn) { handlers[type] = fn; },
    fire(type, event) { handlers[type] && handlers[type](event); },
    handlers,
  };
}

const cardEls = cards.map(c => { const e = el(`${c.title} ${c.desc}`); e.href = c.href; return e; });
const input = el(''); input.value = '';
const empty = el('No app matches that search.'); empty.hidden = true;
const count = el('');
const form = el('');
const byId = { q: input, empty, count, 'search-form': form };

const sandbox = { document: { getElementById: id => byId[id], querySelectorAll: () => cardEls }, console };
vm.createContext(sandbox);
vm.runInContext(scriptMatch[1], sandbox);

const results = {};
function search(value) {
  input.value = value;
  input.fire('input', {});
  return cardEls.filter(c => !c.hidden).map(c => c.href.replace('apps/', '').replace('/', ''));
}

const checks = [];
function check(name, cond, detail) { checks.push({ name, pass: !!cond, detail }); }

check('all cards parsed', cards.length === 16, `${cards.length} cards`);
check('css hides filtered cards', /a\.card\[hidden\]\s*\{\s*display:\s*none/.test(html), 'a.card[hidden] rule present');
check('input wired', typeof input.handlers.input === 'function', 'input handler registered');

results.empty = search('');
check('empty query shows all', results.empty.length === 16, results.empty.length + ' shown');
check('count cleared on empty query', count.textContent === '', JSON.stringify(count.textContent));

results.upi = search('upi');
check('"upi" finds both UPI apps', results.upi.length === 2 && results.upi.includes('upi-safety-checker') && results.upi.includes('upi-suraksha-check'), results.upi.join(','));
check('count line updates', count.textContent === '2 of 16 apps', JSON.stringify(count.textContent));

results.bill = search('bill');
check('"bill" finds 3 apps', results.bill.length === 3, results.bill.join(','));

results.hindi = search('बिल');
check('Hindi query matches', results.hindi.includes('bill-buddy'), results.hindi.join(','));

results.multi = search('offline tracker');
const multiWordCards = cardEls.filter(c => !c.hidden);
const everyMultiWordMatchContainsBothTerms = multiWordCards.every(c => {
  const text = c.textContent.toLowerCase().replace(/\\s+/g, ' ');
  return text.includes('offline') && text.includes('tracker');
});
check(
  'multi-word query requires every term in every result',
  results.multi.length > 0 && everyMultiWordMatchContainsBothTerms,
  results.multi.join(',')
);

results.none = search('zzz');
check('no match hides all', results.none.length === 0, results.none.length + ' shown');
check('no-results message shown', empty.hidden === false, 'empty.hidden=' + empty.hidden);

results.again = search('');
check('clearing restores all', results.again.length === 16, results.again.length + ' shown');
check('no-results message hidden again', empty.hidden === true, 'empty.hidden=' + empty.hidden);

// Escape key clears the field
input.value = 'zzz'; input.fire('input', {});
input.fire('keydown', { key: 'Escape' });
check('Escape clears search', input.value === '' && cardEls.every(c => !c.hidden), 'all ' + cardEls.length + ' visible');

const failed = checks.filter(c => !c.pass);
for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}  (${c.detail})`);
console.log(`\n${checks.length - failed.length}/${checks.length} passed`);
process.exit(failed.length ? 1 : 0);
