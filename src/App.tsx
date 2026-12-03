import { useEffect, useMemo, useState } from 'react';
import { Building2, Clock3, Search } from 'lucide-react';
import { checkAvailability, minutesToLabel } from '@/utils/availability';
import { ROOMS, CURRENT_TIME } from '@/data/fixtures';
import { filterRooms } from '@/utils/roomFiltering';
import { resolveSelectedRoom } from '@/utils/roomSelection';
import TimeInput from '@/components/TimeInput';
import Timeline from '@/components/Timeline';
import ResultPanel from '@/components/ResultPanel';
import RoomFilters from '@/components/RoomFilters';
import { getAttendeesError } from '@/utils/attendeesValidation';
import RoomSelector from '@/components/RoomSelector';

const EQUIPMENT_OPTIONS = Array.from(
  new Set(ROOMS.flatMap((r) => r.equipment)),
).sort();

function App() {
  const [start, setStart] = useState<number>(540);
  const [end, setEnd] = useState<number>(600);
  const [attendees, setAttendees] = useState<string>('1');
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('room-101');
  const [checked, setChecked] = useState<boolean>(false);

  const attendeesNum = Number(attendees);
  const attendeesValid = !getAttendeesError(attendees);

  const filteredRooms = useMemo(
    () => filterRooms(ROOMS, attendeesNum, selectedEquipment),
    [attendeesNum, selectedEquipment],
  );

  const selectedRoom = useMemo(
    () => resolveSelectedRoom(filteredRooms, selectedRoomId),
    [filteredRooms, selectedRoomId],
  );

  useEffect(() => {
    const found = filteredRooms.find((r) => r.id === selectedRoomId);
    if (!found) {
      setSelectedRoomId(filteredRooms[0]?.id ?? '');
      setChecked(false);
    }
  }, [filteredRooms, selectedRoomId]);

  const result = useMemo(() => {
    if (!selectedRoom) return null;
    return checkAvailability({
      start,
      end,
      currentTime: CURRENT_TIME,
      roomBlocked: selectedRoom.blocked,
      existingBookings: selectedRoom.bookings,
    });
  }, [start, end, selectedRoom]);

  const handleCheck = () => setChecked(true);

  const handleAttendeesChange = (value: string) => {
    setAttendees(value);
    setChecked(false);
  };

  const handleEquipmentToggle = (item: string) => {
    setSelectedEquipment((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
    setChecked(false);
  };

  const handleRoomSelect = (id: string) => {
    setSelectedRoomId(id);
    setChecked(false);
  };

  const resetForm = () => {
    setStart(540);
    setEnd(600);
    setAttendees('1');
    setSelectedEquipment([]);
    setSelectedRoomId('room-101');
    setChecked(false);
  };

  return (
    <div className="min-h-screen bg-campus-bg">
      <header className="bg-campus-navy border-b border-campus-blue">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-5 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-campus-blue flex items-center justify-center flex-shrink-0">
            <Building2 className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-white leading-tight">
              Room Availability Checker
            </h1>
            <p className="text-sm text-sky-200">Smart Campus Booking</p>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
          <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-campus-bg border border-slate-200 w-fit">
            <Clock3 className="w-4 h-4 text-campus-blue flex-shrink-0" />
            <span className="text-sm text-campus-navy">
              Current time:{' '}
              <span className="font-semibold tabular-nums">
                {minutesToLabel(CURRENT_TIME)}
              </span>
            </span>
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900">Filter Rooms</h2>
          <RoomFilters
            attendees={attendees}
            onAttendeesChange={handleAttendeesChange}
            equipmentOptions={EQUIPMENT_OPTIONS}
            selectedEquipment={selectedEquipment}
            onEquipmentToggle={handleEquipmentToggle}
          />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-3">
          <h2 className="text-base font-semibold text-slate-900">Select a Room</h2>
          {attendeesValid ? (
            <RoomSelector
              rooms={filteredRooms}
              selectedRoomId={selectedRoom?.id ?? null}
              onSelect={handleRoomSelect}
            />
          ) : (
            <div className="rounded-xl border border-slate-200 bg-campus-bg p-6 text-center">
              <p className="text-sm text-slate-400">
                Enter a valid attendee count to see matching rooms.
              </p>
            </div>
          )}
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6 space-y-5">
          <h2 className="text-base font-semibold text-slate-900">
            Check a Time Slot
            {selectedRoom && (
              <span className="text-sm font-normal text-slate-500 ml-2">
                — {selectedRoom.name}
              </span>
            )}
          </h2>

          <div className="flex flex-col sm:flex-row gap-4">
            <TimeInput
              label="Start time"
              value={start}
              onChange={(v) => {
                setStart(v);
                setChecked(false);
              }}
              min={0}
              max={1440}
              error={
                checked && result
                  ? result.reasons.find((r) => r.includes('Start time'))
                  : undefined
              }
            />
            <TimeInput
              label="End time"
              value={end}
              onChange={(v) => {
                setEnd(v);
                setChecked(false);
              }}
              min={0}
              max={1440}
              error={
                checked && result
                  ? result.reasons.find((r) => r.includes('End time'))
                  : undefined
              }
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleCheck}
              disabled={!selectedRoom}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-campus-navy text-white font-semibold text-sm transition-all hover:bg-campus-blue active:scale-[0.98] shadow-sm disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-campus-navy"
            >
              <Search className="w-4 h-4" />
              Check Availability
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-3 rounded-lg border border-slate-300 text-campus-blue font-medium text-sm transition-colors hover:bg-campus-bg"
            >
              Reset
            </button>
          </div>
        </section>

        {selectedRoom && (
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-6">
            <Timeline
              candidateStart={start}
              candidateEnd={end}
              existingBookings={selectedRoom.bookings}
              currentTime={CURRENT_TIME}
              blocked={selectedRoom.blocked}
            />
          </section>
        )}

        {selectedRoom && result && (
          <ResultPanel result={result} start={start} end={end} checked={checked} />
        )}

        {selectedRoom && (
          <section className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
            <h3 className="text-sm font-semibold text-slate-700 mb-3">Existing Bookings</h3>
            {selectedRoom.bookings.length > 0 ? (
              <ul className="space-y-2">
                {selectedRoom.bookings.map((b, i) => (
                  <li key={i} className="flex items-center justify-between text-sm">
                    <span className="text-slate-600">{b.label}</span>
                    <span className="font-medium text-slate-900 tabular-nums">
                      {minutesToLabel(b.start)} – {minutesToLabel(b.end)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-400">No existing bookings for this room.</p>
            )}
          </section>
        )}
      </main>

      <footer className="max-w-3xl mx-auto px-4 sm:px-6 pb-8">
        <p className="text-xs text-slate-400 text-center">
          Prototype — no bookings are saved. All data is sample/fictional.
        </p>
      </footer>
    </div>
  );
}

export default App;
