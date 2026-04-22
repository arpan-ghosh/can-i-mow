import type { WeatherData, SunData, RainForecastData, MowReason, MowCheckResponse, Confidence, LocationData, OrdinanceInfo } from './types';
import { THRESHOLDS } from './constants';

interface MowEngineInput {
  weather: WeatherData;
  sun: SunData;
  rainForecast: RainForecastData;
  mowMinutes: number;
  location: LocationData;
  ordinance: OrdinanceInfo | null;
}

function checkRain(weather: WeatherData): MowReason {
  const condition = weather.condition.toLowerCase();
  const isRaining = /rain|shower|thunder|storm|drizzle|sleet/.test(condition);

  if (isRaining) {
    return { factor: 'rain', status: 'bad', message: 'Currently raining' };
  }
  if (weather.precipitation > THRESHOLDS.rain.bad) {
    return { factor: 'rain', status: 'bad', message: `${Math.round(weather.precipitation)}% chance of rain` };
  }
  if (weather.recentRain) {
    return { factor: 'rain', status: 'caution', message: 'It may have recently rained and the grass might be wet' };
  }
  if (weather.precipitation > THRESHOLDS.rain.caution) {
    return { factor: 'rain', status: 'caution', message: `${Math.round(weather.precipitation)}% chance of rain` };
  }
  return { factor: 'rain', status: 'good', message: 'No rain expected' };
}

function checkTemperature(weather: WeatherData): MowReason {
  const t = weather.temperature;
  if (t < THRESHOLDS.temp.bad_low) {
    return { factor: 'temperature', status: 'bad', message: `Too cold (${Math.round(t)}\u00B0F)` };
  }
  if (t > THRESHOLDS.temp.bad_high) {
    return { factor: 'temperature', status: 'bad', message: `Dangerously hot (${Math.round(t)}\u00B0F)` };
  }
  if (t < THRESHOLDS.temp.caution_low) {
    return { factor: 'temperature', status: 'caution', message: `Cold conditions (${Math.round(t)}\u00B0F)` };
  }
  if (t > THRESHOLDS.temp.caution_high) {
    return { factor: 'temperature', status: 'caution', message: `Very hot (${Math.round(t)}\u00B0F) \u2014 stay hydrated` };
  }
  return { factor: 'temperature', status: 'good', message: `${Math.round(t)}\u00B0F \u2014 comfortable` };
}

function checkWind(weather: WeatherData): MowReason {
  const { windSpeed, windGust } = weather;
  if (windSpeed > THRESHOLDS.wind.bad || (windGust && windGust > THRESHOLDS.wind.gustBad)) {
    return { factor: 'wind', status: 'bad', message: `Too windy (${Math.round(windSpeed)} mph${windGust ? `, gusts ${Math.round(windGust)}` : ''})` };
  }
  if (windSpeed > THRESHOLDS.wind.caution) {
    return { factor: 'wind', status: 'caution', message: `Windy (${Math.round(windSpeed)} mph) \u2014 clippings will scatter` };
  }
  return { factor: 'wind', status: 'good', message: `Light wind (${Math.round(windSpeed)} mph)` };
}

function checkHumidity(weather: WeatherData): MowReason {
  if (weather.humidity > THRESHOLDS.humidity.bad_with_heat && weather.temperature > THRESHOLDS.temp.caution_high) {
    return { factor: 'humidity', status: 'bad', message: `Dangerous heat index (${Math.round(weather.humidity)}% humidity + heat)` };
  }
  if (weather.humidity > THRESHOLDS.humidity.caution) {
    return { factor: 'humidity', status: 'caution', message: `High humidity (${Math.round(weather.humidity)}%) \u2014 grass will be wet and clumpy` };
  }
  return { factor: 'humidity', status: 'good', message: `Humidity ${Math.round(weather.humidity)}%` };
}

function checkDaylight(sun: SunData, mowMinutes: number): MowReason {
  const now = new Date();
  const sunrise = new Date(sun.sunrise);
  const sunset = new Date(sun.sunset);
  const dawn = new Date(sun.civilTwilightStart);
  const margin = THRESHOLDS.daylight.marginMinutes * 60 * 1000;
  const mowDuration = mowMinutes * 60 * 1000;
  const mowEnd = new Date(now.getTime() + mowDuration);

  if (now < dawn) {
    return { factor: 'daylight', status: 'bad', message: 'Too dark \u2014 sun hasn\'t risen yet' };
  }
  if (now < new Date(sunrise.getTime() + margin)) {
    return { factor: 'daylight', status: 'caution', message: 'Very early \u2014 grass may be dewy' };
  }
  if (mowEnd > sunset) {
    return { factor: 'daylight', status: 'bad', message: 'Not enough daylight to finish mowing' };
  }
  if (mowEnd > new Date(sunset.getTime() - margin)) {
    return { factor: 'daylight', status: 'caution', message: 'Cutting it close on daylight' };
  }
  return { factor: 'daylight', status: 'good', message: 'Plenty of daylight' };
}

function checkForecastDuringMow(rainForecast: RainForecastData, mowMinutes: number): MowReason {
  const now = new Date();
  const mowEnd = new Date(now.getTime() + mowMinutes * 60 * 1000);

  const duringMow = rainForecast.hourly.filter((h) => {
    const t = new Date(h.time);
    return t <= mowEnd;
  });

  const maxProb = duringMow.length ? Math.max(...duringMow.map((h) => h.probability)) : 0;

  if (maxProb > THRESHOLDS.rain.bad) {
    return { factor: 'forecast', status: 'bad', message: `${maxProb}% rain chance during your mow window` };
  }
  if (maxProb > THRESHOLDS.rain.caution) {
    return { factor: 'forecast', status: 'caution', message: `${maxProb}% rain chance during your mow window` };
  }
  return { factor: 'forecast', status: 'good', message: 'Clear skies during mow window' };
}

function checkSunExposure(weather: WeatherData, sun: SunData): MowReason {
  const now = new Date();
  const sunrise = new Date(sun.sunrise);
  const sunset = new Date(sun.sunset);
  const dayLength = sunset.getTime() - sunrise.getTime();
  const elapsed = now.getTime() - sunrise.getTime();
  const dayFraction = elapsed / dayLength;

  // Peak sun hours are roughly 10am-4pm (fraction ~0.25 to ~0.65 of day)
  const isPeakSun = dayFraction > 0.2 && dayFraction < 0.7;
  const isClearSky = weather.cloudCover < 25;
  const isHot = weather.temperature > 80;

  if (isPeakSun && isClearSky && isHot) {
    return {
      factor: 'sun exposure',
      status: 'caution',
      message: 'Intense sun \u2014 wear sunscreen and a hat',
    };
  }
  if (isPeakSun && isClearSky) {
    return {
      factor: 'sun exposure',
      status: 'caution',
      message: 'Very sunny \u2014 wear sunscreen and a hat',
    };
  }
  return { factor: 'sun exposure', status: 'good', message: 'Sun exposure is moderate' };
}

export function evaluateMowConditions(input: MowEngineInput): MowCheckResponse {
  const { weather, sun, rainForecast, mowMinutes, location, ordinance } = input;

  const reasons: MowReason[] = [
    checkRain(weather),
    checkTemperature(weather),
    checkWind(weather),
    checkHumidity(weather),
    checkDaylight(sun, mowMinutes),
    checkForecastDuringMow(rainForecast, mowMinutes),
    checkSunExposure(weather, sun),
  ];

  // Sort: bad first, then caution, then good
  const order = { bad: 0, caution: 1, good: 2 };
  reasons.sort((a, b) => order[a.status] - order[b.status]);

  // Ordinances never affect canMow -- they're advisory only
  const badCount = reasons.filter((r) => r.status === 'bad').length;
  const cautionCount = reasons.filter((r) => r.status === 'caution').length;

  let canMow: boolean;
  let confidence: Confidence;

  if (badCount > 0) {
    canMow = false;
    confidence = 'high';
  } else if (cautionCount === 0) {
    canMow = true;
    confidence = 'high';
  } else if (cautionCount <= 1) {
    canMow = true;
    confidence = 'high';
  } else if (cautionCount === 2) {
    canMow = true;
    confidence = 'medium';
  } else {
    canMow = true;
    confidence = 'low';
  }

  return {
    canMow,
    confidence,
    reasons,
    weather,
    sun,
    rainForecast,
    mowingWindow: {
      estimatedMinutes: mowMinutes,
      willRainDuring: reasons.some((r) => r.factor === 'forecast' && r.status === 'bad'),
      sunsetDuring: reasons.some((r) => r.factor === 'daylight' && r.status === 'bad' && r.message.includes('daylight')),
    },
    location,
    ordinance,
    checkedAt: new Date().toISOString(),
  };
}
