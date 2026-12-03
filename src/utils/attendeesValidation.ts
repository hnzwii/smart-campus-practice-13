export function getAttendeesError(value: string): string | undefined {
  const trimmed = value.trim();
  if (trimmed === '') return 'Enter the number of attendees.';
  const num = Number(trimmed);
  if (!Number.isFinite(num)) return 'Enter a valid number.';
  if (!Number.isInteger(num)) return 'Attendees must be a whole number.';
  if (num < 1) return 'At least 1 attendee is required.';
  return undefined;
}
