import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterRooms } from '../src/utils/roomFiltering';
import { ROOMS } from '../src/data/fixtures';
import type { Room } from '../src/types/room';

const cloneRooms = (): Room[] =>
  ROOMS.map((r) => ({
    ...r,
    equipment: [...r.equipment],
    bookings: r.bookings.map((b) => ({ ...b })),
  }));

test('F1. exact capacity accepted: 8 attendees includes room-102', () => {
  const result = filterRooms(ROOMS, 8, []);
  const ids = result.map((r) => r.id);
  assert.ok(ids.includes('room-102'));
});

test('F1. insufficient capacity rejected: 9 attendees excludes room-102', () => {
  const result = filterRooms(ROOMS, 9, []);
  const ids = result.map((r) => r.id);
  assert.ok(!ids.includes('room-102'));
});

test('F2. all selected equipment required: room with only one of two required items is excluded', () => {
  const result = filterRooms(ROOMS, 1, ['Whiteboard', 'Projector']);
  const ids = result.map((r) => r.id);
  assert.ok(ids.includes('room-102'));
  assert.ok(!ids.includes('room-101'), 'room-101 has Whiteboard but not Projector');
});

test('F2. empty equipment selection imposes no equipment restriction', () => {
  const result = filterRooms(ROOMS, 1, []);
  assert.equal(result.length, ROOMS.length);
  assert.deepEqual(result.map((r) => r.id), ROOMS.map((r) => r.id));
});

test('F2. no matches returns empty array', () => {
  const result = filterRooms(ROOMS, 1, ['Computers', 'Projector', 'Whiteboard']);
  // room-103 has all three but is blocked — filterRooms includes blocked rooms
  const ids = result.map((r) => r.id);
  assert.ok(ids.includes('room-103'));
  // Now test truly no matches: equipment that no room has
  const noMatch = filterRooms(ROOMS, 1, ['Nonexistent']);
  assert.deepEqual(noMatch, []);
});

test('F1. invalid attendees: zero returns empty', () => {
  const result = filterRooms(ROOMS, 0, []);
  assert.deepEqual(result, []);
});

test('F1. invalid attendees: negative returns empty', () => {
  const result = filterRooms(ROOMS, -5, []);
  assert.deepEqual(result, []);
});

test('F1. invalid attendees: fractional returns empty', () => {
  const result = filterRooms(ROOMS, 3.5, []);
  assert.deepEqual(result, []);
});

test('F1. invalid attendees: NaN returns empty', () => {
  const result = filterRooms(ROOMS, NaN, []);
  assert.deepEqual(result, []);
});

test('F1. invalid attendees: Infinity returns empty', () => {
  const result = filterRooms(ROOMS, Infinity, []);
  assert.deepEqual(result, []);
});

test('filtering preserves room order', () => {
  const result = filterRooms(ROOMS, 1, []);
  assert.deepEqual(
    result.map((r) => r.id),
    ROOMS.map((r) => r.id),
  );
});

test('filtering does not mutate rooms array', () => {
  const rooms = cloneRooms();
  const snapshot = JSON.stringify(rooms);
  filterRooms(rooms, 4, ['Whiteboard']);
  assert.equal(JSON.stringify(rooms), snapshot);
});

test('filtering does not mutate nested equipment arrays', () => {
  const rooms = cloneRooms();
  const equipSnapshot = JSON.stringify(rooms.map((r) => r.equipment));
  filterRooms(rooms, 4, ['Whiteboard']);
  assert.equal(JSON.stringify(rooms.map((r) => r.equipment)), equipSnapshot);
});

test('filtering does not mutate nested bookings arrays', () => {
  const rooms = cloneRooms();
  const bookingsSnapshot = JSON.stringify(rooms.map((r) => r.bookings));
  filterRooms(rooms, 4, ['Whiteboard']);
  assert.equal(JSON.stringify(rooms.map((r) => r.bookings)), bookingsSnapshot);
});
