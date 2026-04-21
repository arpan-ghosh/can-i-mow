import SunCalc from 'suncalc';
import type { SunData } from './types';

export function getSunData(lat: number, lng: number): SunData {
  const now = new Date();
  const times = SunCalc.getTimes(now, lat, lng);

  const sunrise = times.sunrise;
  const sunset = times.sunset;
  const civilTwilightStart = times.dawn;
  const civilTwilightEnd = times.dusk;

  const isDaylight = now >= civilTwilightStart && now <= civilTwilightEnd;

  return {
    sunrise: sunrise.toISOString(),
    sunset: sunset.toISOString(),
    civilTwilightStart: civilTwilightStart.toISOString(),
    civilTwilightEnd: civilTwilightEnd.toISOString(),
    isDaylight,
  };
}
