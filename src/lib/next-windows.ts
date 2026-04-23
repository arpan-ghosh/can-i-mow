import type { MowWindow } from './types';
import type { ForecastPeriod } from './weather';
import { THRESHOLDS } from './constants';
import SunCalc from 'suncalc';

/**
 * Scan hourly forecast periods and find the next N windows where mowing is viable.
 * Uses simplified checks (no observation data, just forecast).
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
    if (startTime <= now) continue; // skip past hours

    const temp = period.temperature;
    const tempF = period.temperatureUnit === 'F' ? temp : temp * 9 / 5 + 32;
    const precipProb = period.probabilityOfPrecipitation?.value ?? 0;
    const humidity = period.relativeHumidity?.value ?? 50;
    const forecast = period.shortForecast || '';
    const isRainy = /rain|shower|thunder|storm|drizzle|sleet/i.test(forecast);

    // Parse wind speed from string like "10 mph" or "5 to 10 mph"
    const windMatch = period.windSpeed?.match(/(\d+)\s*(?:to\s*(\d+))?\s*mph/i);
    const windSpeed = windMatch ? parseInt(windMatch[2] || windMatch[1]) : 0;

    // Check daylight at this hour
    const sunTimes = SunCalc.getTimes(startTime, lat, lng);
    const mowEnd = new Date(startTime.getTime() + mowMinutes * 60 * 1000);
    const isDaylight = startTime >= sunTimes.dawn && mowEnd <= sunTimes.sunset;

    // Skip if outside daylight
    if (!isDaylight) continue;

    // Skip if raining or high rain probability
    if (isRainy || precipProb > THRESHOLDS.rain.bad) continue;

    // Skip if too cold or too hot
    if (tempF < THRESHOLDS.temp.bad_low || tempF > THRESHOLDS.temp.bad_high) continue;

    // Skip if too windy
    if (windSpeed > THRESHOLDS.wind.bad) continue;

    // Skip if dangerous heat index
    if (humidity > THRESHOLDS.humidity.bad_with_heat && tempF > THRESHOLDS.temp.caution_high) continue;

    // Check that the mow window doesn't run into rain
    const periodIndex = periods.indexOf(period);
    const hoursNeeded = Math.ceil(mowMinutes / 60);
    const windowPeriods = periods.slice(periodIndex, periodIndex + hoursNeeded);
    const willRainDuring = windowPeriods.some(
      (p) => (p.probabilityOfPrecipitation?.value ?? 0) > THRESHOLDS.rain.bad ||
        /rain|shower|thunder|storm|drizzle|sleet/i.test(p.shortForecast || '')
    );
    if (willRainDuring) continue;

    windows.push({
      startTime: startTime.toISOString(),
      temperature: Math.round(tempF),
      windSpeed,
      precipitation: precipProb,
      condition: forecast,
      isDaylight: true,
    });
  }

  return windows;
}
