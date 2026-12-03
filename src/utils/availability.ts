import { formatMinutes } from './formatTime';

export type Booking = {
  start: number;
  end: number;
  label: string;
};

export type AvailabilityInput = {
  start: number;
  end: number;
  currentTime: number;
  roomBlocked: boolean;
  existingBookings: Booking[];
};

export type AvailabilityReasonCode =
  | 'INVALID_INPUT'
  | 'NON_POSITIVE_DURATION'
  | 'START_NOT_IN_FUTURE'
  | 'DURATION_TOO_LONG'
  | 'ROOM_BLOCKED'
  | 'BOOKING_OVERLAP'
  | 'AVAILABLE';

export type AvailabilityResult = {
  available: boolean;
  reasonCode: AvailabilityReasonCode;
  message: string;
  reasons: string[];
};

type AvailabilityIssue = {
  code: Exclude<AvailabilityReasonCode, 'AVAILABLE'>;
  detail: string;
};

function toAvailabilityResult(issues: AvailabilityIssue[]): AvailabilityResult {
  const primaryIssue = issues[0];

  return {
    available: primaryIssue === undefined,
    reasonCode: primaryIssue?.code ?? 'AVAILABLE',
    message:
      primaryIssue?.code === 'INVALID_INPUT'
        ? 'Enter valid whole-minute times within the same day.'
        : primaryIssue?.detail ?? 'This time slot is free and meets all booking rules.',
    reasons: issues.map((issue) => issue.detail),
  };
}

export function minutesToLabel(min: number): string {
  if (min === 1440) {
    return '24:00';
  }
  return formatMinutes(min);
}

export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return aStart < bEnd && bStart < aEnd;
}

export function checkAvailability(input: AvailabilityInput): AvailabilityResult {
  const { start, end, currentTime, roomBlocked, existingBookings } = input;

  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return toAvailabilityResult([
      { code: 'INVALID_INPUT', detail: 'Enter valid start and end times.' },
    ]);
  }

  if (!Number.isInteger(start) || !Number.isInteger(end)) {
    return toAvailabilityResult([
      { code: 'INVALID_INPUT', detail: 'Start and end times must be whole minutes.' },
    ]);
  }

  const durationMinutes = end - start;
  const issues: AvailabilityIssue[] = [];

  if (start < 0) {
    issues.push({
      code: 'INVALID_INPUT',
      detail: 'Start time must be at least 00:00 (0 minutes).',
    });
  }

  if (end > 1440) {
    issues.push({
      code: 'INVALID_INPUT',
      detail: 'End time must be at most 24:00 (1440 minutes).',
    });
  }

  if (durationMinutes <= 0) {
    issues.push({
      code: 'NON_POSITIVE_DURATION',
      detail: 'Start time must be before end time.',
    });
  }

  if (start <= currentTime) {
    issues.push({
      code: 'START_NOT_IN_FUTURE',
      detail: `Start time must be after the current time (${minutesToLabel(currentTime)}).`,
    });
  }

  if (durationMinutes > 120) {
    issues.push({
      code: 'DURATION_TOO_LONG',
      detail: 'The requested duration exceeds the 120-minute limit. Choose a time slot of 120 minutes or less.',
    });
  }

  if (roomBlocked) {
    issues.push({
      code: 'ROOM_BLOCKED',
      detail: 'This room is currently blocked and cannot be booked.',
    });
  }

  for (const booking of existingBookings) {
    if (intervalsOverlap(start, end, booking.start, booking.end)) {
      issues.push({
        code: 'BOOKING_OVERLAP',
        detail: `Overlaps existing booking (${booking.label}, ${minutesToLabel(booking.start)}–${minutesToLabel(booking.end)}).`,
      });
    }
  }

  return toAvailabilityResult(issues);
}