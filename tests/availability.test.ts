import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAvailability } from '../src/utils/availability';
import { CURRENT_TIME } from '../src/data/fixtures';
import type { Booking } from '../src/utils/availability';

const baseExisting = (): Booking[] => [
  { start: 600, end: 660, label: 'Existing Booking' },
];

const validInput = (over: Partial<Parameters<typeof checkAvailability>[0]>) =>
  checkAvailability({
    start: 700,
    end: 760,
    currentTime: CURRENT_TIME,
    roomBlocked: false,
    existingBookings: baseExisting(),
    ...over,
  });

test('1. valid available interval', () => {
  const r = validInput({ start: 700, end: 760 });
  assert.equal(r.available, true);
  assert.deepEqual(r.reasons, []);
});

test('2. past start time (start < currentTime) — AC1', () => {
  const r = validInput({ start: 500, end: 560 });
  assert.equal(r.available, false);
  assert.ok(r.reasons.some((s: string) => s.includes('must be after the current time')));
});

test('3. start exactly equal to currentTime — AC1', () => {
  const r = validInput({ start: CURRENT_TIME, end: CURRENT_TIME + 60 });
  assert.equal(r.available, false);
  assert.ok(r.reasons.some((s: string) => s.includes('must be after the current time')));
});

test('4. reversed interval (start > end) — AC1', () => {
  const r = validInput({ start: 800, end: 760 });
  assert.equal(r.available, false);
  assert.ok(r.reasons.some((s: string) => s.includes('Start time must be before end time')));
});

test('5. zero-length interval (start === end) — AC1', () => {
  const r = validInput({ start: 800, end: 800 });
  assert.equal(r.available, false);
  assert.ok(r.reasons.some((s: string) => s.includes('Start time must be before end time')));
});

test('6. exactly 120 minutes: allowed when otherwise valid — AC2', () => {
  const r = validInput({ start: 700, end: 820 });
  assert.equal(r.available, true);
  assert.deepEqual(r.reasons, []);
});

test('7. 121 minutes: rejected — AC2', () => {
  const r = validInput({ start: 700, end: 821 });
  assert.equal(r.available, false);
  assert.equal(r.reasonCode, 'DURATION_TOO_LONG');
  assert.equal(
    r.message,
    'The requested duration exceeds the 120-minute limit. Choose a time slot of 120 minutes or less.',
  );
});

test('8. blocked room — AC3', () => {
  const r = validInput({ roomBlocked: true });
  assert.equal(r.available, false);
  assert.ok(r.reasons.some((s: string) => s.includes('blocked')));
});

test('9. overlap with existing booking — AC4', () => {
  const r = validInput({ start: 630, end: 690 });
  assert.equal(r.available, false);
  assert.ok(r.reasons.some((s: string) => s.includes('Overlaps existing booking')));
});

test('10. request ends exactly when existing booking starts: allowed — AC4', () => {
  const r = validInput({ start: 560, end: 600 });
  assert.equal(r.available, true);
  assert.deepEqual(r.reasons, []);
});

test('11. request starts exactly when existing booking ends: allowed — AC4', () => {
  const r = validInput({ start: 660, end: 720 });
  assert.equal(r.available, true);
  assert.deepEqual(r.reasons, []);
});

test('12a. input booking array and objects deeply unchanged after accepted check — AC5', () => {
  const bookings = baseExisting();
  const snapshot = JSON.stringify(bookings);
  const r = validInput({ existingBookings: bookings });
  assert.equal(r.available, true);
  assert.equal(JSON.stringify(bookings), snapshot);
  assert.equal(bookings.length, 1);
  assert.equal(bookings[0].start, 600);
  assert.equal(bookings[0].end, 660);
  assert.equal(bookings[0].label, 'Existing Booking');
});

test('12b. input booking array and objects deeply unchanged after rejected check — AC5', () => {
  const bookings = baseExisting();
  const snapshot = JSON.stringify(bookings);
  const r = validInput({ start: 630, end: 690, existingBookings: bookings });
  assert.equal(r.available, false);
  assert.equal(JSON.stringify(bookings), snapshot);
  assert.equal(bookings.length, 1);
  assert.equal(bookings[0].start, 600);
  assert.equal(bookings[0].end, 660);
  assert.equal(bookings[0].label, 'Existing Booking');
});

test('13. repeated calls with same inputs produce equal results', () => {
  const a = validInput({});
  const b = validInput({});
  assert.deepEqual(a, b);
});
