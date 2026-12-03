import type { Room } from '@/types/room';

export function resolveSelectedRoom(
  filteredRooms: Room[],
  selectedRoomId: string,
): Room | null {
  const found = filteredRooms.find((r) => r.id === selectedRoomId);
  if (found) return found;
  return filteredRooms[0] ?? null;
}
