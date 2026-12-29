const { calendar, parse, shift, opening, fits } = require('./frontend/public/daymark/time');
const assert = require('node:assert/strict');
const today = '2026-12-31';
assert.equal(shift(today, 1), '2027-01-01');
assert.equal(shift('2024-02-28', 1), '2024-02-29');
const t = parse('Gym tomorrow at 6pm for 45m', today, today);
assert.deepEqual(t, {
  name: 'Gym',
  start: 1080,
  len: 45,
  category: 2,
  done: false,
  day: '2027-01-01',
});
assert.equal(parse('Study at 12am for 1h', today, today).start, 0);
assert.equal(parse('Lunch at 12pm', today, today).start, 720);
assert.equal(parse('Call at 9:15 am', today, today).start, 555);
assert.throws(() => parse('Read at 25:99', today, today));
const busy = [
  { start: 480, len: 60, id: 'a' },
  { start: 555, len: 180, id: 'b' },
];
assert.equal(opening(busy, 15), 540);
assert.equal(opening(busy, 16), 735);
assert.equal(opening(busy, 60, 1185), null);
assert.equal(fits(busy, 540, 15), true);
assert.equal(fits(busy, 540, 16), false);
assert.equal(fits(busy, 480, 60, 'a'), true);
assert.equal(fits([], 1430, 15), false);
const ics = calendar(today, [
  { id: 'a', name: 'Hello, friend; ' + 'é'.repeat(80), start: 1380, len: 60 },
]);
assert.match(ics, /DTEND:20270101T000000/);
assert.ok(ics.split('\r\n').every((l) => Buffer.byteLength(l) <= 75));
assert.ok(ics.includes('Hello\\, friend\\;'));
console.log('Calendar checks passed');
