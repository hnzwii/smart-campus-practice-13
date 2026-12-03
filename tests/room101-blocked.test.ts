import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CURRENT_TIME, ROOMS } from '../src/data/fixtures';
import { checkAvailability } from '../src/utils/availability';

test('T3: Study Room 101 is unavailable when blocked', () => {
  const room = ROOMS.find((entry) => entry.id === 'room-101');
  assert.ok(room, 'Study Room 101 must exist in the fixtures');
  assert.equal(room.blocked, false);
  assert.equal(CURRENT_TIME, 540);
  assert.deepEqual(room.bookings, [
    { start: 600, end: 660, label: 'Existing Booking' },
  ]);

  const input = {
    start: 555, // 09:15
    end: 585, // 09:45
    currentTime: CURRENT_TIME, // 09:00
    roomBlocked: room.blocked,
    existingBookings: room.bookings,
  };

  const result = checkAvailability({ ...input, roomBlocked: true });

  assert.equal(result.available, false);
  assert.equal(result.reasonCode, 'ROOM_BLOCKED');
});