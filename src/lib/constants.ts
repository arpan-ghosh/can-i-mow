import type { YardSize } from './types';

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
  rain: { caution: 30, bad: 60 },
  daylight: { marginMinutes: 30 },
} as const;
