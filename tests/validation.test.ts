import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getAttendeesError } from '../src/utils/attendeesValidation';

test('getAttendeesError: empty string returns error message', () => {
  assert.equal(getAttendeesError(''), 'Enter the number of attendees.');
});

test('getAttendeesError: whitespace-only string returns error message', () => {
  assert.equal(getAttendeesError('   '), 'Enter the number of attendees.');
});

test('getAttendeesError: valid positive integer returns undefined', () => {
  assert.equal(getAttendeesError('1'), undefined);
  assert.equal(getAttendeesError('8'), undefined);
  assert.equal(getAttendeesError(' 20 '), undefined);
});

test('getAttendeesError: zero returns error message', () => {
  assert.equal(getAttendeesError('0'), 'At least 1 attendee is required.');
});

test('getAttendeesError: negative returns error message', () => {
  assert.equal(getAttendeesError('-5'), 'At least 1 attendee is required.');
});

test('getAttendeesError: fractional returns error message', () => {
  assert.equal(getAttendeesError('3.5'), 'Attendees must be a whole number.');
});

test('getAttendeesError: non-numeric string returns error message', () => {
  assert.equal(getAttendeesError('abc'), 'Enter a valid number.');
});

test('getAttendeesError: Infinity string returns error message', () => {
  // Number('Infinity') is Infinity, which is not finite
  assert.equal(getAttendeesError('Infinity'), 'Enter a valid number.');
});
