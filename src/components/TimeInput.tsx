import { useId } from 'react';
import { formatMinutes } from '@/utils/formatTime';

type TimeInputProps = {
  label: string;
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  error?: string;
};

export default function TimeInput({
  label,
  value,
  onChange,
  min = 0,
  max = 1440,
  error,
}: TimeInputProps) {
  const inputId = useId();

  return (
    <div className="min-w-0 flex-1">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-slate-700 mb-1.5"
      >
        {label}
      </label>
      <input
        id={inputId}
        type="time"
        value={Number.isFinite(value) ? formatMinutes(value) : ''}
        min={formatMinutes(min)}
        max={max === 1440 ? undefined : formatMinutes(max)}
        aria-invalid={error || !Number.isFinite(value) ? true : undefined}
        onChange={(event) => onChange(event.currentTarget.valueAsNumber / 60_000)}
        className={`w-full px-3 py-2.5 rounded-lg border bg-white text-slate-900 text-base transition-colors focus:outline-none focus:ring-2 ${
          error
            ? 'border-red-300 focus:ring-red-400'
            : 'border-slate-300 focus:ring-campus-blue'
        }`}
      />
    </div>
  );
}