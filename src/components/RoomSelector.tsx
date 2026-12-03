import { Lock, Users } from 'lucide-react';
import type { Room } from '@/types/room';

type RoomSelectorProps = {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelect: (id: string) => void;
};

export default function RoomSelector({
  rooms,
  selectedRoomId,
  onSelect,
}: RoomSelectorProps) {
  if (rooms.length === 0) {
    return (
      <div className="rounded-xl border border-slate-200 bg-campus-bg p-6 text-center">
        <p className="text-sm text-slate-500">No rooms match your requirements.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2" role="radiogroup" aria-label="Select a room">
      {rooms.map((room) => {
        const isSelected = room.id === selectedRoomId;
        return (
          <label
            key={room.id}
            className={`block rounded-lg border-2 p-3 cursor-pointer transition-all ${
              isSelected
                ? 'border-campus-blue bg-campus-blue/5'
                : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          >
            <div className="flex items-start gap-3">
              <input
                type="radio"
                name="room"
                value={room.id}
                checked={isSelected}
                onChange={() => onSelect(room.id)}
                className="mt-1 w-4 h-4 text-campus-blue focus:ring-campus-blue border-slate-300"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-semibold text-slate-900">{room.name}</span>
                  {room.blocked && (
                    <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-semibold">
                      <Lock className="w-3 h-3" />
                      Blocked
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <span className="flex items-center gap-1 text-xs text-slate-500">
                    <Users className="w-3.5 h-3.5" />
                    {room.capacity} seats
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {room.equipment.map((item) => (
                      <span
                        key={item}
                        className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 text-xs font-medium"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </label>
        );
      })}
    </div>
  );
}
