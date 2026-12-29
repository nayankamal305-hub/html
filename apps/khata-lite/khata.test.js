const assert = require('node:assert/strict');
const path = require('node:path');

require(path.join(__dirname, 'khata.js'));
const { validEntries, filterByMonth, sortNewest, totals, monthKeys, csv, replaceEntry } = globalThis.Khata;

// --- loading --------------------------------------------------------------
const good = { id: 'a', kind: 'expense', amount: 250, category: 'Food', date: '2026-12-10', note: 'Groceries' };
assert.deepEqual(validEntries([good]).length, 1);
assert.deepEqual(validEntries('nope'), []);
assert.deepEqual(validEntries(null), []);
assert.deepEqual(validEntries([{ ...good, kind: 'transfer' }]), [], 'unknown kind is dropped');
assert.deepEqual(validEntries([{ ...good, date: '10-12-2026' }]), [], 'bad date is dropped');
assert.deepEqual(validEntries([{ ...good, amount: '250' }]), [], 'string amount is dropped');
assert.deepEqual(validEntries([{ ...good, id: 7 }]), [], 'numeric id is dropped');

// --- filtering and order --------------------------------------------------
const entries = [
  { id: 'a', kind: 'expense', amount: 250, category: 'Food', date: '2026-12-10', note: 'x' },
  { id: 'b', kind: 'income', amount: 1200, category: 'Salary', date: '2026-11-05', note: 'y' },
  { id: 'c', kind: 'expense', amount: 0.1, category: 'Travel', date: '2026-12-10', note: 'z' }
];
assert.deepEqual(filterByMonth(entries, '2026-12').map((e) => e.id), ['a', 'c']);
assert.deepEqual(filterByMonth(entries, '2026-11').map((e) => e.id), ['b']);
assert.deepEqual(filterByMonth(entries, 'all').map((e) => e.id), ['a', 'b', 'c']);
assert.deepEqual(sortNewest(entries).map((e) => e.id), ['c', 'a', 'b'], 'newest first, same-day ties by id descending');
assert.deepEqual(entries.map((e) => e.id), ['a', 'b', 'c'], 'sorting does not mutate the input');

// --- same-day order -------------------------------------------------------
const sameDay = [
  { id: 'z', kind: 'expense', amount: 10, category: 'Food', date: '2026-12-10', createdAt: 1000 },
  { id: 'a', kind: 'expense', amount: 20, category: 'Food', date: '2026-12-10', createdAt: 3000 },
  { id: 'm', kind: 'expense', amount: 30, category: 'Food', date: '2026-12-10', createdAt: 2000 }
];
assert.deepEqual(sortNewest(sameDay).map((e) => e.id), ['a', 'm', 'z'], 'same day: last entered first');
assert.deepEqual(
  sortNewest([{ ...sameDay[0], createdAt: undefined }, sameDay[1], sameDay[2]]).map((e) => e.id),
  ['a', 'm', 'z'],
  'an entry saved before createdAt existed does not jump to the top'
);
assert.deepEqual(
  sortNewest(replaceEntry(sameDay, 'm', { ...sameDay[2], amount: 35 })).map((e) => e.id),
  ['a', 'm', 'z'],
  'editing an entry keeps its place in the day'
);

// --- totals ---------------------------------------------------------------
assert.deepEqual(totals(entries), { income: 1200, expense: 250.1, balance: 949.9 });
assert.deepEqual(totals([]), { income: 0, expense: 0, balance: 0 });
assert.deepEqual(
  totals([{ kind: 'expense', amount: 0.1 }, { kind: 'expense', amount: 0.2 }]),
  { income: 0, expense: 0.3, balance: -0.3 },
  'float addition stays at paise'
);
assert.deepEqual(
  totals([{ kind: 'income', amount: 1000 }, { kind: 'expense', amount: 1000 }]),
  { income: 1000, expense: 1000, balance: 0 }
);

// --- month list -----------------------------------------------------------
assert.deepEqual(monthKeys(entries, '2026-12'), ['2026-12', '2026-11']);
assert.deepEqual(monthKeys([], '2026-12'), ['2026-12'], 'current month always offered');
assert.deepEqual(monthKeys([{ date: '2026-01-31' }], '2026-12'), ['2026-12', '2026-01']);

// --- csv ------------------------------------------------------------------
const text = csv(entries);
const lines = text.split('\r\n');
assert.equal(lines[0], '"Date","Type","Category","Note","Amount INR"');
assert.equal(lines[1], '"2026-11-05","income","Salary","y","1200"');
assert.equal(lines.length, 4, 'header plus three rows, oldest first');

const tricky = csv([{ id: 'x', kind: 'expense', amount: 5, category: 'Food', date: '2026-12-01', note: 'Tea, "special" — 2' }]);
assert.match(tricky, /"Tea, ""special"" — 2"/, 'commas and quotes are escaped');

// --- editing an entry -----------------------------------------------------
const list = [
  { id: 'a', kind: 'expense', amount: 250, category: 'Food', date: '2026-12-10', note: 'x' },
  { id: 'b', kind: 'income', amount: 1200, category: 'Salary', date: '2026-11-05', note: 'y' }
];
const edited = replaceEntry(list, 'a', { ...list[0], amount: 300, note: 'fixed' });
assert.equal(edited[0].amount, 300);
assert.equal(edited[0].note, 'fixed');
assert.equal(edited[1], list[1], 'other entries are untouched');
assert.equal(list[0].amount, 250, 'the original list is not mutated');
assert.deepEqual(replaceEntry(list, 'missing', { id: 'missing' }), list, 'unknown id changes nothing');
assert.equal(totals(edited).expense, 300);

console.log('32 assertions passed');
