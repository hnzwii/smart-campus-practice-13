import { Users } from 'lucide-react';
import { getAttendeesError } from '@/utils/attendeesValidation';

type RoomFiltersProps = {
  attendees: string;
  onAttendeesChange: (value: string) => void;
  equipmentOptions: string[];
  selectedEquipment: string[];
  onEquipmentToggle: (item: string) => void;
};

export default function RoomFilters({
  attendees,
  onAttendeesChange,
  equipmentOptions,
  selectedEquipment,
  onEquipmentToggle,
}: RoomFiltersProps) {
  const error = getAttendeesError(attendees);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="attendees" className="block text-sm font-medium text-slate-700 mb-1.5">
          <span className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-campus-blue" />
            Attendees
          </span>
        </label>
        <input
          id="attendees"
          type="number"
          inputMode="numeric"
          min={1}
          step={1}
          value={attendees}
          onChange={(e) => onAttendeesChange(e.target.value)}
          className={`w-full px-3 py-2.5 rounded-lg border bg-white text-slate-900 text-base transition-colors focus:outline-none focus:ring-2 ${
            error
              ? 'border-red-300 focus:ring-red-400'
              : 'border-slate-300 focus:ring-campus-blue'
          }`}
          placeholder="1"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'attendees-error' : undefined}
        />
        {error && (
          <p id="attendees-error" className="mt-1.5 text-sm text-red-600">
            {error}
          </p>
        )}
      </div>

      {equipmentOptions.length > 0 && (
        <div>
          <p className="block text-sm font-medium text-slate-700 mb-2">Required equipment</p>
          <div className="flex flex-wrap gap-2">
            {equipmentOptions.map((item) => {
              const isChecked = selectedEquipment.includes(item);
              return (
                <label
                  key={item}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors text-sm select-none ${
                    isChecked
                      ? 'border-campus-blue bg-campus-blue/10 text-campus-navy'
                      : 'border-slate-300 bg-white text-slate-600 hover:border-slate-400'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => onEquipmentToggle(item)}
                    className="w-4 h-4 rounded border-slate-300 text-campus-blue focus:ring-campus-blue"
                  />
                  {item}
                </label>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
