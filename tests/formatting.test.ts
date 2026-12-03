import { test } from 'node:test';
import assert from 'node:assert/strict';
import { formatMinutes } from '../src/utils/formatTime';
import {
  minutesToLabel,
  checkAvailability,
} from '../src/utils/availability';

test('formatMinutes: 0 returns 00:00', () => {
  assert.equal(formatMinutes(0), '00:00');
});

test('formatMinutes: 540 returns 09:00', () => {
  assert.equal(formatMinutes(540), '09:00');
});

test('formatMinutes: 660 returns 11:00', () => {
  assert.equal(formatMinutes(660), '11:00');
});

test('formatMinutes: 1439 returns 23:59', () => {
  assert.equal(formatMinutes(1439), '23:59');
});

test('formatMinutes: 1440 wraps to 00:00 (no 24:00 special case)', () => {
  assert.equal(formatMinutes(1440), '00:00');
});

test('formatMinutes: rounds to nearest minute', () => {
  assert.equal(formatMinutes(540.4), '09:00');
  assert.equal(formatMinutes(540.5), '09:01');
});

test('formatMinutes: NaN produces NaN:NaN', () => {
  // Math.round(NaN) = NaN, NaN toString = 'NaN'
  const result = formatMinutes(NaN);
  assert.ok(result.includes('NaN'));
});

test('minutesToLabel: 0 returns 00:00', () => {
  assert.equal(minutesToLabel(0), '00:00');
});

test('minutesToLabel: 540 returns 09:00', () => {
  assert.equal(minutesToLabel(540), '09:00');
});

test('minutesToLabel: 1440 returns 24:00 (special case)', () => {
  assert.equal(minutesToLabel(1440), '24:00');
});

test('minutesToLabel: 1439 returns 23:59', () => {
  assert.equal(minutesToLabel(1439), '23:59');
});

test('minutesToLabel: NaN produces NaN:NaN (delegates to formatMinutes)', () => {
  const result = minutesToLabel(NaN);
  assert.ok(result.includes('NaN'));
});

test('AC1: start equal to current time is rejected', () => {
  const result = checkAvailability({
    start: 0,
    end: 1,
    currentTime: 0,
    roomBlocked: false,
    existingBookings: [],
  });

  assert.equal(result.available, false);
  assert.ok(
    result.reasons.some((reason) =>
      reason.includes('after the current time'),
    ),
  );
});

test('AC1: end=1440 is accepted for a valid 120-minute slot', () => {
  const result = checkAvailability({
    start: 1320,
    end: 1440,
    currentTime: 540,
    roomBlocked: false,
    existingBookings: [],
  });

  assert.equal(result.available, true);
  assert.deepEqual(result.reasons, []);
  assert.equal(minutesToLabel(1440), '24:00');
});