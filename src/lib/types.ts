export type YardSize = 'small' | 'medium' | 'large' | 'xl' | 'custom';

export type ReasonStatus = 'good' | 'caution' | 'bad';

export type Confidence = 'high' | 'medium' | 'low';

export interface MowReason {
  factor: string;
  status: ReasonStatus;
  message: string;
}

export interface WeatherData {
  temperature: number;       // Fahrenheit
  humidity: number;          // 0-100
  windSpeed: number;         // mph
  windGust: number | null;   // mph
  precipitation: number;     // probability 0-100
  condition: string;         // "Clear", "Rain", etc.
  cloudCover: number;        // 0-100
  recentRain: boolean;       // rain in last 2-3 hours
}

export interface SunData {
  sunrise: string;           // ISO datetime
  sunset: string;
  civilTwilightStart: string;
  civilTwilightEnd: string;
  isDaylight: boolean;
}

export interface RainForecastData {
  nextRainAt: string | null;
  probabilityNext2Hours: number;
  hourly: { time: string; probability: number }[];
}

export interface MowingWindow {
  estimatedMinutes: number;
  willRainDuring: boolean;
  sunsetDuring: boolean;
}

export interface LocationData {
  displayName: string;
  lat: number;
  lng: number;
}

export interface OrdinanceInfo {
  found: boolean;
  jurisdiction: string | null;
  allowed: boolean;
  hours: { start: number; end: number } | null;
  gasOnly: boolean;
  note: string | null;
}

// --- Grass type system ---

export type GrassCategory = 'cool-season' | 'warm-season' | 'custom';

export type GrassVariety =
  | 'kentucky-bluegrass' | 'fescue' | 'ryegrass'
  | 'bermuda' | 'st-augustine' | 'zoysia' | 'centipede';

export interface GrassThresholds {
  airTempMin: number;
  airTempMax: number;
  soilTempMin: number;
  soilTempMax: number;
  fertilizeSoilMin: number;
  fertilizeSoilMax: number;
  seedSoilMin: number;
  seedSoilMax: number;
}

export interface GrassTypeConfig {
  category: GrassCategory;
  variety: GrassVariety | null;
  thresholds: GrassThresholds;
}

// --- Soil temperature ---

export interface SoilTemperatureData {
  available: boolean;
  temperatureF: number | null;
  depth: string | null;
  observedAt: string | null;
}

// --- Growth + lawn care ---

export type GrowthRate = 'dormant' | 'slow' | 'active' | 'peak';

export interface LawnCareRecommendation {
  category: 'watering' | 'fertilizing' | 'seeding' | 'growth';
  status: ReasonStatus;
  title: string;
  message: string;
}

// --- Calendar ---

export type MowFrequency = 'weekly' | 'biweekly';
export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export interface CalendarConfig {
  frequency: MowFrequency;
  preferredDay: DayOfWeek;
  preferredHour: number;
}

// --- Next mow windows ---

export interface MowWindow {
  startTime: string;     // ISO datetime
  localTime: string;     // pre-formatted local time string (e.g. "8:00 PM CDT")
  localDay: string;      // pre-formatted day (e.g. "Today", "Tomorrow", "Friday")
  temperature: number;   // Fahrenheit
  windSpeed: number;     // mph
  precipitation: number; // probability 0-100
  condition: string;
  isDaylight: boolean;
}

// --- Advanced data (attached to response) ---

export interface AdvancedData {
  soilTemperature: SoilTemperatureData;
}

// --- Main response ---

export interface MowCheckResponse {
  canMow: boolean;
  confidence: Confidence;
  reasons: MowReason[];
  weather: WeatherData;
  sun: SunData;
  rainForecast: RainForecastData;
  mowingWindow: MowingWindow;
  location: LocationData;
  ordinance: OrdinanceInfo | null;
  advancedData?: AdvancedData;
  checkedAt: string;
}
