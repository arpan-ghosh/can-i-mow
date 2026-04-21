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
  checkedAt: string;
}
