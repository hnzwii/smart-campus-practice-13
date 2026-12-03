const MINUTES_PER_HOUR = 60;

export function formatMinutes(min: number): string {
  const total = Math.round(min);
  const hours = Math.floor(total / MINUTES_PER_HOUR) % 24;
  const minutes = total % MINUTES_PER_HOUR;
  return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
}
