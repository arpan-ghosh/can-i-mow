import type { WeatherData, RainForecastData, SoilTemperatureData } from './types';

// --- In-memory cache ---
const cache = new Map<string, { data: unknown; expires: number }>();

function getCached<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    cache.delete(key);
    return null;
  }
  return entry.data as T;
}

function setCache(key: string, data: unknown, ttlMs: number) {
  cache.set(key, { data, expires: Date.now() + ttlMs });
}

// --- Weather.gov types ---
interface PointsData {
  gridId: string;
  gridX: number;
  gridY: number;
  observationStations: string;
}

interface ObservationProps {
  temperature: { value: number | null; unitCode: string };
  windSpeed: { value: number | null; unitCode: string };
  windGust: { value: number | null; unitCode: string };
  relativeHumidity: { value: number | null };
  textDescription: string;
}

interface ForecastPeriod {
  startTime: string;
  probabilityOfPrecipitation: { value: number | null };
  temperature: number;
  temperatureUnit: string;
  windSpeed: string;
  relativeHumidity: { value: number | null };
  shortForecast: string;
}

const USER_AGENT = 'CanIMow/1.0 (https://canimow.com)';

async function fetchWithTimeout(url: string, timeoutMs = 6000): Promise<Response> {
  return fetch(url, {
    headers: { 'User-Agent': USER_AGENT },
    signal: AbortSignal.timeout(timeoutMs),
  });
}

// Step 1: Get grid info for a lat/lng (cached indefinitely)
async function getGridInfo(lat: number, lng: number): Promise<PointsData> {
  const key = `points:${lat.toFixed(4)},${lng.toFixed(4)}`;
  const cached = getCached<PointsData>(key);
  if (cached) return cached;

  const res = await fetchWithTimeout(
    `https://api.weather.gov/points/${lat.toFixed(4)},${lng.toFixed(4)}`
  );
  if (!res.ok) throw new Error(`Weather.gov points failed: ${res.status}`);

  const json = await res.json();
  const data: PointsData = {
    gridId: json.properties.gridId,
    gridX: json.properties.gridX,
    gridY: json.properties.gridY,
    observationStations: json.properties.observationStations,
  };

  setCache(key, data, 24 * 60 * 60 * 1000); // cache 24 hours
  return data;
}

// Step 2a: Get latest observation from nearest station (cached 10 min)
async function getLatestObservation(stationsUrl: string): Promise<ObservationProps> {
  const cached = getCached<ObservationProps>(`obs:${stationsUrl}`);
  if (cached) return cached;

  // Get stations list, then fetch latest from the first station
  const stationsRes = await fetchWithTimeout(stationsUrl);
  if (!stationsRes.ok) throw new Error(`Weather.gov stations failed: ${stationsRes.status}`);

  const stationsJson = await stationsRes.json();
  const stationId = stationsJson.features?.[0]?.properties?.stationIdentifier;
  if (!stationId) throw new Error('No observation stations found');

  const obsRes = await fetchWithTimeout(
    `https://api.weather.gov/stations/${stationId}/observations/latest`
  );
  if (!obsRes.ok) throw new Error(`Weather.gov observation failed: ${obsRes.status}`);

  const obsJson = await obsRes.json();
  const props: ObservationProps = obsJson.properties;

  setCache(`obs:${stationsUrl}`, props, 10 * 60 * 1000); // cache 10 min
  return props;
}

// Step 2a-2: Check recent observations for rain in last 3 hours (cached 10 min)
async function getRecentRain(stationsUrl: string): Promise<boolean> {
  try {
    const cacheKey = `recentrain:${stationsUrl}`;
    const cached = getCached<boolean>(cacheKey);
    if (cached !== null) return cached;

    // Get the station ID (reuse cached station list from getLatestObservation)
    const stationsRes = await fetchWithTimeout(stationsUrl);
    if (!stationsRes.ok) return false;

    const stationsJson = await stationsRes.json();
    const stationId = stationsJson.features?.[0]?.properties?.stationIdentifier;
    if (!stationId) return false;

    // Fetch last 3 hours of observations
    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString();
    const obsRes = await fetchWithTimeout(
      `https://api.weather.gov/stations/${stationId}/observations?start=${threeHoursAgo}&limit=10`,
      8000
    );
    if (!obsRes.ok) return false;

    const obsJson = await obsRes.json();
    const features = obsJson.features || [];

    const hadRain = features.some((f: { properties: { textDescription: string } }) => {
      const desc = f.properties?.textDescription || '';
      return isRainyCondition(desc);
    });

    setCache(cacheKey, hadRain, 10 * 60 * 1000); // cache 10 min
    return hadRain;
  } catch {
    return false;
  }
}

// Step 2b: Get hourly forecast (cached 30 min)
async function getHourlyForecast(
  gridId: string,
  gridX: number,
  gridY: number
): Promise<ForecastPeriod[]> {
  const key = `hourly:${gridId}:${gridX}:${gridY}`;
  const cached = getCached<ForecastPeriod[]>(key);
  if (cached) return cached;

  const res = await fetchWithTimeout(
    `https://api.weather.gov/gridpoints/${gridId}/${gridX},${gridY}/forecast/hourly`,
    10000
  );
  if (!res.ok) throw new Error(`Weather.gov hourly forecast failed: ${res.status}`);

  const json = await res.json();
  const periods: ForecastPeriod[] = json.properties.periods || [];

  setCache(key, periods, 30 * 60 * 1000); // cache 30 min
  return periods;
}

// --- Unit conversions ---
function celsiusToFahrenheit(c: number): number {
  return c * 9 / 5 + 32;
}

function kmhToMph(kmh: number): number {
  return kmh * 0.621371;
}

// Detect rain-like conditions from text
function isRainyCondition(text: string): boolean {
  const lower = text.toLowerCase();
  return /rain|shower|thunder|storm|drizzle|sleet|precip/.test(lower);
}

// --- Raw gridpoint data for soil temperature ---

interface RawGridpointData {
  soilTemperature?: {
    uom: string;
    values: { validTime: string; value: number | null }[];
  };
}

async function getRawGridpointData(gridId: string, gridX: number, gridY: number): Promise<RawGridpointData> {
  const key = `rawgrid:${gridId}:${gridX}:${gridY}`;
  const cached = getCached<RawGridpointData>(key);
  if (cached) return cached;

  const res = await fetchWithTimeout(
    `https://api.weather.gov/gridpoints/${gridId}/${gridX},${gridY}`,
    10000
  );
  if (!res.ok) throw new Error(`Weather.gov raw gridpoints failed: ${res.status}`);

  const json = await res.json();
  const data: RawGridpointData = {
    soilTemperature: json.properties?.soilTemperature,
  };

  setCache(key, data, 30 * 60 * 1000); // cache 30 min
  return data;
}

export async function getSoilTemperature(lat: number, lng: number): Promise<SoilTemperatureData> {
  try {
    const grid = await getGridInfo(lat, lng);
    const raw = await getRawGridpointData(grid.gridId, grid.gridX, grid.gridY);

    if (!raw.soilTemperature?.values?.length) {
      return { available: false, temperatureF: null, depth: null, observedAt: null };
    }

    // Get the most recent value
    const values = raw.soilTemperature.values.filter((v) => v.value != null);
    if (values.length === 0) {
      return { available: false, temperatureF: null, depth: null, observedAt: null };
    }

    const latest = values[values.length - 1];
    const tempC = latest.value!;
    const tempF = celsiusToFahrenheit(tempC);

    // Parse validTime for observedAt (format: "2026-04-21T18:00:00+00:00/PT1H")
    const observedAt = latest.validTime.split('/')[0];

    return {
      available: true,
      temperatureF: Math.round(tempF * 10) / 10,
      depth: '0-10 cm (surface)',
      observedAt,
    };
  } catch {
    return { available: false, temperatureF: null, depth: null, observedAt: null };
  }
}

// --- Public API ---
export interface WeatherResult {
  weather: WeatherData;
  rainForecast: RainForecastData;
}

export async function getWeather(lat: number, lng: number): Promise<WeatherResult> {
  const grid = await getGridInfo(lat, lng);

  // Fetch observation, hourly forecast, and recent rain in parallel
  const [observation, hourlyPeriods, recentRain] = await Promise.all([
    getLatestObservation(grid.observationStations),
    getHourlyForecast(grid.gridId, grid.gridX, grid.gridY),
    getRecentRain(grid.observationStations),
  ]);

  // Current conditions from observation
  const tempC = observation.temperature.value;
  const tempF = tempC != null ? celsiusToFahrenheit(tempC) : 72; // fallback

  const windKmh = observation.windSpeed.value;
  const windMph = windKmh != null ? kmhToMph(windKmh) : 0;

  const gustKmh = observation.windGust.value;
  const gustMph = gustKmh != null ? kmhToMph(gustKmh) : null;

  const humidity = observation.relativeHumidity.value ?? 50;
  const condition = observation.textDescription || 'Unknown';
  const isCurrentlyRaining = isRainyCondition(condition);

  // Get precipitation probability and cloud cover from the first hourly period
  const currentHour = hourlyPeriods[0];
  const currentPrecipProb = currentHour?.probabilityOfPrecipitation?.value ?? 0;

  // Estimate cloud cover from forecast text
  let cloudCover = 50; // default
  if (currentHour) {
    const fc = currentHour.shortForecast.toLowerCase();
    if (/clear|sunny/.test(fc)) cloudCover = 5;
    else if (/mostly clear|mostly sunny/.test(fc)) cloudCover = 20;
    else if (/partly/.test(fc)) cloudCover = 50;
    else if (/mostly cloudy/.test(fc)) cloudCover = 75;
    else if (/cloudy|overcast/.test(fc)) cloudCover = 90;
  }

  const weather: WeatherData = {
    temperature: tempF,
    humidity,
    windSpeed: windMph,
    windGust: gustMph,
    precipitation: isCurrentlyRaining ? Math.max(currentPrecipProb, 90) : currentPrecipProb,
    condition,
    cloudCover,
    recentRain: recentRain && !isCurrentlyRaining,
  };

  // Rain forecast from hourly periods
  const next8Hours = hourlyPeriods.slice(0, 8);
  const hourly = next8Hours.map((p) => ({
    time: p.startTime,
    probability: p.probabilityOfPrecipitation?.value ?? 0,
  }));

  const next2Hours = hourlyPeriods.slice(0, 2);
  const prob2h = next2Hours.length
    ? Math.max(...next2Hours.map((p) => p.probabilityOfPrecipitation?.value ?? 0))
    : 0;

  // Find next rain
  const rainHour = hourlyPeriods.find(
    (p) => (p.probabilityOfPrecipitation?.value ?? 0) > 50 || isRainyCondition(p.shortForecast)
  );

  const rainForecast: RainForecastData = {
    nextRainAt: rainHour ? rainHour.startTime : null,
    probabilityNext2Hours: prob2h,
    hourly,
  };

  return { weather, rainForecast };
}
