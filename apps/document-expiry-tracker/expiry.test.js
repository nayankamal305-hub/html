import assert from 'node:assert/strict';
import { daysUntil, statusFor, sortDocuments, summary } from './expiry.js';

const today = new Date(2026, 10, 30);
assert.equal(daysUntil('2026-11-30', today), 0);
assert.equal(statusFor(-1), 'expired');
assert.equal(statusFor(15), 'urgent');
assert.equal(statusFor(60), 'soon');
assert.equal(statusFor(120), 'valid');
const docs = [{ expiry: '2027-01-20' }, { expiry: '2026-12-01' }, { expiry: '2026-11-01' }];
assert.deepEqual(sortDocuments(docs, today).map(x => x.expiry), ['2026-11-01', '2026-12-01', '2027-01-20']);
assert.deepEqual(summary(docs, today), { total: 3, expired: 1, urgent: 1, soon: 1, valid: 0 });
console.log('7 expiry checks passed');