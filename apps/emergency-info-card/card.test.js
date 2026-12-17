import assert from 'node:assert/strict';
import { normalizePhone, telHref, validateCard, buildShareText } from './card.js';

assert.equal(normalizePhone('+91 98765-43210'), '+919876543210');

// tap-to-dial links
assert.equal(telHref('+91 90000 00000'), 'tel:+919000000000');
assert.equal(telHref('98765-43210'), 'tel:9876543210');
assert.equal(telHref('  '), '');
assert.equal(telHref(undefined), '');
assert.equal(telHref('+'), '');

assert.deepEqual(validateCard({}), ['Name is required', 'Blood group is required', 'Primary contact name is required', 'Primary contact phone is required']);
assert.deepEqual(validateCard({ name: 'Asha', bloodGroup: 'B+', primaryContact: { name: 'Ravi', phone: '+91 90000 00000' } }), []);

const text = buildShareText({ name: 'Asha', bloodGroup: 'B+', primaryContact: { name: 'Ravi', relation: 'Brother', phone: '9000000000' } });
assert.match(text, /EMERGENCY INFO/);
assert.match(text, /Ravi/);

console.log('13 assertions passed');
