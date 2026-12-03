import type { Room } from '@/types/room';

export type { Room };

/**
 * Filter rooms by attendee count and required equipment.
 *
 * Rules:
 * - Capacity must be >= attendees.
 * - A room must contain ALL required equipment items.
 * - An empty equipment selection imposes no equipment restriction.
 * - Invalid attendees (non-finite, non-integer, or less than 1) return no matches.
 * - Blocked rooms may match these filters; their blocked status is handled
 *   separately by checkAvailability at the availability-check stage.
 * - Room order is preserved.
 * - Inputs are not mutated.
 */
export function filterRooms(
  rooms: Room[],
  attendees: number,
  requiredEquipment: string[],
): Room[] {
  if (!Number.isFinite(attendees) || !Number.isInteger(attendees) || attendees < 1) {
    return [];
  }

  return rooms.filter(
    (room) =>
      room.capacity >= attendees &&
      requiredEquipment.every((item) => room.equipment.includes(item)),
  );
}
