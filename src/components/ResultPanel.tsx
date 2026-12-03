import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import { minutesToLabel } from '@/utils/availability';
import type { AvailabilityResult } from '@/utils/availability';

type ResultPanelProps = {
  result: AvailabilityResult;
  start: number;
  end: number;
  checked: boolean;
};

export default function ResultPanel({ result, start, end, checked }: ResultPanelProps) {
  if (!checked) {
    return (
      <div className="rounded-xl border border-slate-200 bg-campus-bg p-6 text-center">
        <Clock className="w-8 h-8 mx-auto mb-2 text-campus-blue/40" />
        <p className="text-sm text-slate-400">
          Set a start and end time, then check availability.
        </p>
      </div>
    );
  }

  const { available, reasonCode, message } = result;

  return (
    <div
      role="status"
      data-reason-code={reasonCode}
      className={`rounded-xl border-2 p-5 transition-all ${
        available
          ? 'border-emerald-200 bg-emerald-50'
          : 'border-red-200 bg-red-50'
      }`}
    >
      <div className="flex items-start gap-3">
        {available ? (
          <CheckCircle2 className="h-6 w-6 flex-shrink-0 text-emerald-500" />
        ) : (
          <XCircle className="h-6 w-6 flex-shrink-0 text-red-500" />
        )}
        <div className="min-w-0 flex-1">
          <p className={`text-lg font-bold ${available ? 'text-emerald-700' : 'text-red-700'}`}>
            {available ? 'Available' : 'Unavailable'}
          </p>
          {reasonCode !== 'INVALID_INPUT' && (
            <p className="mt-0.5 text-sm text-slate-600">
              Requested slot: {minutesToLabel(start)} – {minutesToLabel(end)}
            </p>
          )}
          <p className={`mt-3 text-sm ${available ? 'text-emerald-700' : 'text-red-700'}`}>
            {message}
          </p>
        </div>
      </div>
    </div>
  );
}