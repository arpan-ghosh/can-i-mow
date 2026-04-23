import type { MowWindow } from './types';
import type { ForecastPeriod } from './weather';
import { THRESHOLDS } from './constants';
import SunCalc from 'suncalc';

// Minimum buffer before sunset (don't recommend mowing if you'd finish within 30min of sunset)
const SUNSET_BUFFER_MS = 30 * 60 * 1000;

/**
 * Extract the UTC offset from an ISO datetime string like "2026-04-22T20:00:00-05:00"
 * Returns offset in minutes (e.g., -300 for -05:00)
 */
function extractUtcOffsetMinutes(isoString: string): number {
  const match = isoString.match(/([+-])(\d{2}):(\d{2})$/);
  if (!match) return 0;
  const sign = match[1] === '+' ? 1 : -1;
  return sign * (parseInt(match[2]) * 60 + parseInt(match[3]));
}

/**
 * Format a Date as a time string in the location's timezone.
 * e.g., "8:00 PM" using the offset from the original ISO string.
 */
function formatLocalTime(date: Date, utcOffsetMinutes: number): string {
  // Get UTC hours/minutes then apply offset
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60 * 1000;
  const localMs = utcMs + utcOffsetMinutes * 60 * 1000;
  const localDate = new Date(localMs);
  const hours = localDate.getHours();
  const minutes = localDate.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  const h = hours % 12 || 12;
  const m = minutes === 0 ? '' : `:${minutes.toString().padStart(2, '0')}`;
  return `${h}${m} ${ampm}`;
}

/**
 * Get the day label ("Today", "Tomorrow", "Friday") in the location's local date.
 */
function formatLocalDay(date: Date, utcOffsetMinutes: number, now: Date): string {
  const utcMs = date.getTime() + date.getTimezoneOffset() * 60 * 1000;
  const localMs = utcMs + utcOffsetMinutes * 60 * 1000;
  const localDate = new Date(localMs);

  const nowUtcMs = now.getTime() + now.getTimezoneOffset() * 60 * 1000;
  const nowLocalMs = nowUtcMs + utcOffsetMinutes * 60 * 1000;
  const nowLocal = new Date(nowLocalMs);

  const localDateStr = localDate.toDateString();
  const todayStr = nowLocal.toDateString();
  const tomorrowStr = new Date(nowLocalMs + 86400000).toDateString();

  if (localDateStr === todayStr) return 'Today';
  if (localDateStr === tomorrowStr) return 'Tomorrow';

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[localDate.getDay()];
}

/**
 * Scan hourly forecast periods and find the next N windows where mowing is viable.
 */
export function findNextMowWindows(
  periods: ForecastPeriod[],
  lat: number,
  lng: number,
  mowMinutes: number,
  maxWindows: number = 3,
): MowWindow[] {
  const windows: MowWindow[] = [];
  const now = new Date();

  for (const period of periods) {
    if (windows.length >= maxWindows) break;

    const startTime = new Date(period.startTime);
    if (startTime <= now) continue;

    const temp = period.temperature;
    const tempF = period.temperatureUnit === 'F' ? temp : temp * 9 / 5 + 32;
    const precipProb = period.probabilityOfPrecipitation?.value ?? 0;
    const humidity = period.relativeHumidity?.value ?? 50;
    const forecast = period.shortForecast || '';
    const isRainy = /rain|shower|thunder|storm|drizzle|sleet/i.test(forecast);

    const windMatch = period.windSpeed?.match(/(\d+)\s*(?:to\s*(\d+))?\s*mph/i);
    const windSpeed = windMatch ? parseInt(windMatch[2] || windMatch[1]) : 0;

    // Daylight check with sunset buffer
    const sunTimes = SunCalc.getTimes(startTime, lat, lng);
    const mowEnd = new Date(startTime.getTime() + mowMinutes * 60 * 1000);
    const sunsetWithBuffer = new Date(sunTimes.sunset.getTime() - SUNSET_BUFFER_MS);
    const isDaylight = startTime >= sunTimes.dawn && mowEnd <= sunsetWithBuffer;

    if (!isDaylight) continue;
    if (isRainy || precipProb > THRESHOLDS.rain.bad) continue;
    if (tempF < THRESHOLDS.temp.bad_low || tempF > THRESHOLDS.temp.bad_high) continue;
    if (windSpeed > THRESHOLDS.wind.bad) continue;
    if (humidity > THRESHOLDS.humidity.bad_with_heat && tempF > THRESHOLDS.temp.caution_high) continue;

    // Check mow window doesn't run into rain
    const periodIndex = periods.indexOf(period);
    const hoursNeeded = Math.ceil(mowMinutes / 60);
    const windowPeriods = periods.slice(periodIndex, periodIndex + hoursNeeded);
    const willRainDuring = windowPeriods.some(
      (p) => (p.probabilityOfPrecipitation?.value ?? 0) > THRESHOLDS.rain.bad ||
        /rain|shower|thunder|storm|drizzle|sleet/i.test(p.shortForecast || '')
    );
    if (willRainDuring) continue;

    // Format times in the location's timezone using the offset from the forecast period
    const utcOffsetMinutes = extractUtcOffsetMinutes(period.startTime);

    windows.push({
      startTime: startTime.toISOString(),
      localTime: formatLocalTime(startTime, utcOffsetMinutes),
      localDay: formatLocalDay(startTime, utcOffsetMinutes, now),
      temperature: Math.round(tempF),
      windSpeed,
      precipitation: precipProb,
      condition: forecast,
      isDaylight: true,
    });
  }

  return windows;
}
