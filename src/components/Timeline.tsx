import { minutesToLabel } from '@/utils/availability';
import type { Booking } from '@/utils/availability';
import { Lock } from 'lucide-react';

type TimelineProps = {
  candidateStart: number | null;
  candidateEnd: number | null;
  existingBookings: Booking[];
  currentTime: number;
  blocked: boolean;
};

const TOTAL_MINUTES = 1440;

type TickConfig = { min: number; showOn: string };

const TICKS: TickConfig[] = [
  { min: 0, showOn: '' },
  { min: 240, showOn: 'hidden xs:block' },
  { min: 480, showOn: 'hidden xs:block' },
  { min: 720, showOn: 'hidden xs:block' },
  { min: 960, showOn: 'hidden xs:block' },
  { min: 1200, showOn: 'hidden xs:block' },
  { min: 1440, showOn: '' },
  { min: 120, showOn: 'hidden lg:block' },
  { min: 360, showOn: 'hidden lg:block' },
  { min: 600, showOn: 'hidden lg:block' },
  { min: 840, showOn: 'hidden lg:block' },
  { min: 1080, showOn: 'hidden lg:block' },
  { min: 1320, showOn: 'hidden lg:block' },
];

function HourTicks() {
  return (
    <div className="relative h-5 mt-1">
      {TICKS.map(({ min, showOn }) => (
        <div
          key={min}
          className={`absolute flex flex-col items-center ${showOn}`}
          style={{ left: `${(min / TOTAL_MINUTES) * 100}%`, transform: 'translateX(-50%)' }}
        >
          <div className="w-px h-1.5 bg-slate-300" />
          <span className="text-[10px] text-slate-400 mt-0.5 tabular-nums whitespace-nowrap">
            {minutesToLabel(min)}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function Timeline({
  candidateStart,
  candidateEnd,
  existingBookings,
  currentTime,
  blocked,
}: TimelineProps) {
  const startPct = (min: number) => (min / TOTAL_MINUTES) * 100;

  const candidateActive =
    candidateStart !== null && candidateEnd !== null && candidateStart < candidateEnd;

  const candidateWidthPct = candidateActive
    ? startPct(Math.min(TOTAL_MINUTES, candidateEnd!) - Math.max(0, candidateStart!))
    : 0;

  const showCandidateBelow = candidateActive && candidateWidthPct < 12;

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <h3 className="text-sm font-semibold text-slate-700">Today's Timeline</h3>
        <span className="text-xs text-slate-400">00:00 → 24:00</span>
        {blocked && (
          <span className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-red-100 text-red-600 text-xs font-semibold">
            <Lock className="w-3 h-3" />
            Blocked
          </span>
        )}
      </div>

      <div className="relative h-12 rounded-lg bg-slate-100 border border-slate-200 overflow-hidden">
        {/* Current time marker */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-amber-400 z-20"
          style={{ left: `${startPct(currentTime)}%` }}
          title={`Current time: ${minutesToLabel(currentTime)}`}
        >
          <div className="absolute -top-0.5 -left-1.5 w-3.5 h-3.5 rounded-full bg-amber-400 ring-2 ring-white shadow-sm" />
        </div>

        {/* Existing bookings */}
        {existingBookings.map((b, i) => {
          const widthPct = startPct(b.end - b.start);
          const showLabelInside = widthPct >= 12;
          return (
            <div
              key={i}
              className="absolute top-1 bottom-1 rounded-md bg-slate-400/80 overflow-hidden"
              style={{
                left: `${startPct(b.start)}%`,
                width: `${widthPct}%`,
              }}
              title={`${b.label}: ${minutesToLabel(b.start)}–${minutesToLabel(b.end)}`}
            >
              {showLabelInside && (
                <div className="flex items-center justify-center h-full px-1">
                  <span className="text-[10px] font-medium text-white truncate">
                    {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* Blocked overlay — striped pattern, no overlapping text */}
        {blocked && (
          <div
            className="absolute inset-0 z-10"
            style={{
              backgroundColor: 'rgba(239, 68, 68, 0.08)',
              backgroundImage:
                'repeating-linear-gradient(45deg, transparent, transparent 6px, rgba(239,68,68,0.15) 6px, rgba(239,68,68,0.15) 12px)',
            }}
          />
        )}

        {/* Candidate interval */}
        {candidateActive && (
          <div
            className="absolute top-1 bottom-1 rounded-md border-2 border-dashed border-campus-blue bg-campus-blue/15 overflow-hidden z-30"
            style={{
              left: `${startPct(Math.max(0, candidateStart!))}%`,
              width: `${candidateWidthPct}%`,
            }}
            title={`Your request: ${minutesToLabel(candidateStart!)}–${minutesToLabel(candidateEnd!)}`}
          >
            {!showCandidateBelow && (
              <div className="flex items-center justify-center h-full px-1">
                <span className="text-[10px] font-semibold text-campus-navy truncate">
                  {minutesToLabel(candidateStart)}–{minutesToLabel(candidateEnd)}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      <HourTicks />

      {/* Labels that don't fit inside the bars */}
      <div className="mt-2 space-y-0.5 min-h-[1.25rem]">
        {existingBookings.map((b, i) => {
          const widthPct = startPct(b.end - b.start);
          if (widthPct >= 12) return null;
          return (
            <p
              key={i}
              className="text-[11px] text-slate-500 tabular-nums"
              title={b.label}
            >
              <span className="inline-block w-2 h-2 rounded-sm bg-slate-400 align-middle mr-1" />
              {minutesToLabel(b.start)}–{minutesToLabel(b.end)}
            </p>
          );
        })}
        {showCandidateBelow && (
          <p className="text-[11px] text-campus-blue tabular-nums font-medium">
            <span className="inline-block w-2 h-2 rounded-sm border border-campus-blue bg-campus-blue/20 align-middle mr-1" />
            {minutesToLabel(candidateStart)}–{minutesToLabel(candidateEnd)}
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-4 mt-3">
        <LegendItem color="bg-slate-400" label="Booked" />
        <LegendItem color="bg-campus-blue/20 border-2 border-dashed border-campus-blue" label="Your request" />
        <LegendItem color="bg-amber-400" label="Now" />
      </div>
    </div>
  );
}

function LegendItem({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <span className={`w-3 h-3 rounded ${color}`} />
      <span className="text-xs text-slate-500">{label}</span>
    </div>
  );
}
