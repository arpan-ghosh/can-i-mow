import type { YardSize, GrassCategory, GrassVariety, GrassThresholds } from './types';

export const YARD_PRESETS: Record<Exclude<YardSize, 'custom'>, { label: string; sqFt: string; minutes: number }> = {
  small:  { label: 'Small',  sqFt: '< 3,000 sq ft',     minutes: 20 },
  medium: { label: 'Medium', sqFt: '3,000 - 8,000 sq ft', minutes: 40 },
  large:  { label: 'Large',  sqFt: '8,000 - 20,000 sq ft', minutes: 75 },
  xl:     { label: 'XL',     sqFt: '20,000+ sq ft',      minutes: 120 },
};

export function estimateMowMinutes(sqFt: number): number {
  return Math.min(180, Math.max(15, Math.round(sqFt / 150)));
}

// Weather thresholds
export const THRESHOLDS = {
  temp: { bad_low: 40, caution_low: 50, caution_high: 90, bad_high: 100 },
  wind: { caution: 15, bad: 25, gustBad: 35 },
  humidity: { caution: 90, bad_with_heat: 95 },
  rain: { caution: 30, bad: 56.8 },
  daylight: { marginMinutes: 30 },
} as const;

// --- Grass type presets ---

export const GRASS_PRESETS: Record<Exclude<GrassCategory, 'custom'>, {
  label: string;
  description: string;
  varieties: { value: GrassVariety; label: string }[];
  thresholds: GrassThresholds;
}> = {
  'cool-season': {
    label: 'Cool-Season',
    description: 'Kentucky Bluegrass, Fescue, Ryegrass',
    varieties: [
      { value: 'kentucky-bluegrass', label: 'Kentucky Bluegrass' },
      { value: 'fescue', label: 'Fescue' },
      { value: 'ryegrass', label: 'Ryegrass' },
    ],
    thresholds: {
      airTempMin: 60, airTempMax: 75,
      soilTempMin: 50, soilTempMax: 65,
      fertilizeSoilMin: 55, fertilizeSoilMax: 65,
      seedSoilMin: 50, seedSoilMax: 65,
    },
  },
  'warm-season': {
    label: 'Warm-Season',
    description: 'Bermuda, St. Augustine, Zoysia, Centipede',
    varieties: [
      { value: 'bermuda', label: 'Bermuda' },
      { value: 'st-augustine', label: 'St. Augustine' },
      { value: 'zoysia', label: 'Zoysia' },
      { value: 'centipede', label: 'Centipede' },
    ],
    thresholds: {
      airTempMin: 80, airTempMax: 95,
      soilTempMin: 65, soilTempMax: 70,
      fertilizeSoilMin: 65, fertilizeSoilMax: 999,
      seedSoilMin: 65, seedSoilMax: 70,
    },
  },
};

export const DEFAULT_CUSTOM_THRESHOLDS: GrassThresholds = {
  airTempMin: 60, airTempMax: 90,
  soilTempMin: 50, soilTempMax: 70,
  fertilizeSoilMin: 55, fertilizeSoilMax: 70,
  seedSoilMin: 50, seedSoilMax: 70,
};

export const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'] as const;
