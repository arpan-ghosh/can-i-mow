import type { MowCheckResponse } from './types';

/**
 * Weather.gov timestamps carry the location's UTC offset ("...T20:00:00-05:00").
 * Using it lets us show times on the lawn's clock rather than the browser's.
 */
export function getUtcOffsetMinutes(result: MowCheckResponse): number {
  const match = result.rainForecast.hourly[0]?.time.match(/([+-])(\d{2}):(\d{2})$/);
  if (!match) return -new Date().getTimezoneOffset();
  const minutes = parseInt(match[2]) * 60 + parseInt(match[3]);
  return match[1] === '+' ? minutes : -minutes;
}

function formatAt(date: Date, offsetMinutes: number, options: Intl.DateTimeFormatOptions): string {
  return new Date(date.getTime() + offsetMinutes * 60_000)
    .toLocaleString('en-US', { ...options, timeZone: 'UTC' });
}

/** "2:40 PM" */
export function formatClock(date: Date, offsetMinutes: number): string {
  return formatAt(date, offsetMinutes, { hour: 'numeric', minute: '2-digit' });
}

/** "2 PM" */
export function formatHour(date: Date, offsetMinutes: number): string {
  return formatAt(date, offsetMinutes, { hour: 'numeric' });
}

/** "Saturday, 2 PM" */
export function formatDayHour(date: Date, offsetMinutes: number): string {
  return `${formatAt(date, offsetMinutes, { weekday: 'long' })}, ${formatHour(date, offsetMinutes)}`;
}

/** Clock hour (0-23) without a date: 7 -> "7 AM" */
export function formatHourOfDay(hour: number): string {
  const h = hour % 24;
  return `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`;
}
