import { test } from 'node:test';
import assert from 'node:assert/strict';
import { filterRooms } from '../src/utils/roomFiltering';
import { checkAvailability } from '../src/utils/availability';
import { ROOMS, CURRENT_TIME } from '../src/data/fixtures';
import type { Room } from '../src/types/room';

function findRoom(rooms: Room[], id: string): Room {
  const room = rooms.find((r) => r.id === id);
  assert.ok(room, `room ${id} should exist`);
  return room;
}

test('integration: 11:00–12:00 room-101 is available', () => {
  const filtered = filterRooms(ROOMS, 1, []);
  const room = findRoom(filtered, 'room-101');
  const result = checkAvailability({
    start: 660,
    end: 720,
    currentTime: CURRENT_TIME,
    roomBlocked: room.blocked,
    existingBookings: room.bookings,
  });
  assert.equal(result.available, true);
  assert.deepEqual(result.reasons, []);
});

test('integration: 11:00–12:00 room-102 is unavailable (overlaps 11:00–12:00 booking)', () => {
  const filtered = filterRooms(ROOMS, 1, []);
  const room = findRoom(filtered, 'room-102');
  // room-102 has booking 660–720
  const result = checkAvailability({
    start: 660,
    end: 720,
    currentTime: CURRENT_TIME,
    roomBlocked: room.blocked,
    existingBookings: room.bookings,
  });
  assert.equal(result.available, false);
  assert.ok(result.reasons.some((s) => s.includes('Overlaps existing booking')));
});

test('integration: room-103 is unavailable because it is blocked despite no bookings', () => {
  const filtered = filterRooms(ROOMS, 1, []);
  const room = findRoom(filtered, 'room-103');
  assert.equal(room.bookings.length, 0);
  assert.equal(room.blocked, true);
  const result = checkAvailability({
    start: 660,
    end: 720,
    currentTime: CURRENT_TIME,
    roomBlocked: room.blocked,
    existingBookings: room.bookings,
  });
  assert.equal(result.available, false);
  assert.ok(result.reasons.some((s) => s.includes('blocked')));
});

test('integration: results use the selected room data, not shared EXISTING_BOOKINGS', () => {
  const filtered = filterRooms(ROOMS, 1, []);
  const room102 = findRoom(filtered, 'room-102');
  const room104 = findRoom(filtered, 'room-104');

  const r102 = checkAvailability({
    start: 660,
    end: 720,
    currentTime: CURRENT_TIME,
    roomBlocked: room102.blocked,
    existingBookings: room102.bookings,
  });
  // room-102 has a booking at 660–720, so should overlap
  assert.equal(r102.available, false);

  const r104 = checkAvailability({
    start: 660,
    end: 720,
    currentTime: CURRENT_TIME,
    roomBlocked: room104.blocked,
    existingBookings: room104.bookings,
  });
  // room-104 has a booking at 780–840, so 660–720 should be available
  assert.equal(r104.available, true);
  assert.deepEqual(r104.reasons, []);
});

test('integration: room bookings remain deeply unchanged after availability check — AC5', () => {
  const filtered = filterRooms(ROOMS, 1, []);
  const room = findRoom(filtered, 'room-102');
  const snapshot = JSON.stringify(room.bookings);
  checkAvailability({
    start: 660,
    end: 720,
    currentTime: CURRENT_TIME,
    roomBlocked: room.blocked,
    existingBookings: room.bookings,
  });
  assert.equal(JSON.stringify(room.bookings), snapshot);
  assert.equal(room.bookings.length, 1);
  assert.equal(room.bookings[0].start, 660);
  assert.equal(room.bookings[0].end, 720);
  assert.equal(room.bookings[0].label, 'Existing Booking');
});

test('integration: blocked room with no bookings still rejected — F3', () => {
  const filtered = filterRooms(ROOMS, 1, []);
  const room = findRoom(filtered, 'room-103');
  assert.equal(room.blocked, true);
  assert.equal(room.bookings.length, 0);
  const result = checkAvailability({
    start: 700,
    end: 760,
    currentTime: CURRENT_TIME,
    roomBlocked: room.blocked,
    existingBookings: room.bookings,
  });
  assert.equal(result.available, false);
  assert.ok(result.reasons.some((s) => s.includes('blocked')));
  assert.ok(!result.reasons.some((s) => s.includes('Overlaps')));
});
