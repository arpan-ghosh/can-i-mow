'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import HeroResult from '@/components/home/HeroResult';
import LocationInput from '@/components/home/LocationInput';
import YardSizeSelector from '@/components/home/YardSizeSelector';
import WeatherDetails from '@/components/home/WeatherDetails';
import SunTimeline from '@/components/home/SunTimeline';
import RainForecast from '@/components/home/RainForecast';
import DisclaimerBanner from '@/components/home/DisclaimerBanner';
import OrdinanceWarning from '@/components/home/OrdinanceWarning';
import AdvancedSection from '@/components/home/AdvancedSection';
import SoilTemp from '@/components/home/SoilTemp';
import GrassTypeSelector from '@/components/home/GrassTypeSelector';
import LawnCareRecs from '@/components/home/LawnCareRecs';
import CalendarScheduler from '@/components/home/CalendarScheduler';
import NextMowWindows from '@/components/home/NextMowWindows';
import { useGeolocation } from '@/hooks/useGeolocation';
import { determineGrowthRate, generateRecommendations } from '@/lib/lawn-care';
import type { YardSize, MowCheckResponse, OrdinanceInfo, GrassTypeConfig, MowWindow } from '@/lib/types';
import { YARD_PRESETS, estimateMowMinutes, GRASS_PRESETS } from '@/lib/constants';

const DEFAULT_GRASS_CONFIG: GrassTypeConfig = {
  category: 'cool-season',
  variety: 'kentucky-bluegrass',
  thresholds: GRASS_PRESETS['cool-season'].thresholds,
};

export default function Home() {
  const [yardSize, setYardSize] = useState<YardSize>('medium');
  const [customSqFt, setCustomSqFt] = useState<number | undefined>();
  const [result, setResult] = useState<MowCheckResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [locationName, setLocationName] = useState<string>();
  const [asyncOrdinance, setAsyncOrdinance] = useState<OrdinanceInfo | null>(null);
  const [ordinanceLoading, setOrdinanceLoading] = useState(false);
  const [grassConfig, setGrassConfig] = useState<GrassTypeConfig>(DEFAULT_GRASS_CONFIG);
  const [nextWindows, setNextWindows] = useState<MowWindow[]>([]);
  const [windowsLoading, setWindowsLoading] = useState(false);
  const { getPosition } = useGeolocation();

  // Hydrate grass config from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('canimow-grass-type');
    if (saved) {
      try { setGrassConfig(JSON.parse(saved)); } catch { /* ignore */ }
    }
  }, []);

  const handleGrassChange = useCallback((config: GrassTypeConfig) => {
    setGrassConfig(config);
    localStorage.setItem('canimow-grass-type', JSON.stringify(config));
  }, []);

  const mowMinutes = yardSize === 'custom' && customSqFt
    ? estimateMowMinutes(customSqFt)
    : YARD_PRESETS[yardSize === 'custom' ? 'medium' : yardSize].minutes;

  const handleYardChange = useCallback((size: YardSize, sqFt?: number) => {
    setYardSize(size);
    if (sqFt) setCustomSqFt(sqFt);
  }, []);

  const resolveLocation = useCallback(async (lat: number, lng: number): Promise<string> => {
    try {
      const res = await fetch(`/api/geocode?lat=${lat}&lng=${lng}`);
      const data = await res.json();
      return data.displayName || `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
    } catch {
      return `${lat.toFixed(2)}, ${lng.toFixed(2)}`;
    }
  }, []);

  // Fire-and-forget: find next mow windows when result is NO
  const fetchNextWindows = useCallback((lat: number, lng: number) => {
    setWindowsLoading(true);
    setNextWindows([]);
    fetch(`/api/next-windows?lat=${lat}&lng=${lng}&minutes=${mowMinutes}`)
      .then((res) => res.json())
      .then((data: { windows: MowWindow[] }) => {
        setNextWindows(data.windows || []);
        setWindowsLoading(false);
      })
      .catch(() => setWindowsLoading(false));
  }, [mowMinutes]);

  const searchOrdinanceAsync = useCallback((displayName: string) => {
    setOrdinanceLoading(true);
    setAsyncOrdinance(null);
    fetch(`/api/ordinance-search?location=${encodeURIComponent(displayName)}`)
      .then((res) => res.json())
      .then((data: OrdinanceInfo) => {
        if (data.found) setAsyncOrdinance(data);
        setOrdinanceLoading(false);
      })
      .catch(() => setOrdinanceLoading(false));
  }, []);

  const checkMow = useCallback(async (lat: number, lng: number, name?: string) => {
    setLoading(true);
    setError(null);
    setAsyncOrdinance(null);
    setNextWindows([]);
    try {
      const displayName = name || await resolveLocation(lat, lng);
      setLocationName(displayName);

      const res = await fetch(`/api/mow-check?lat=${lat}&lng=${lng}&minutes=${mowMinutes}`);
      if (!res.ok) {
        const body = await res.json().catch(() => null);
        setError(body?.error || 'Failed to check mowing conditions.');
        setResult(null);
        return;
      }
      const data: MowCheckResponse = await res.json();
      setResult(data);
      setLocationName(data.location.displayName);

      // Async: always find next windows
      fetchNextWindows(lat, lng);

      if (!data.ordinance) {
        searchOrdinanceAsync(data.location.displayName);
      }
    } catch {
      setError('Failed to check mowing conditions. Please try again.');
      setResult(null);
    } finally {
      setLoading(false);
    }
  }, [mowMinutes, resolveLocation, searchOrdinanceAsync, fetchNextWindows]);

  const handleSubmit = useCallback(async (input: string) => {
    setLoading(true);
    setError(null);
    try {
      const geoRes = await fetch(`/api/geocode?q=${encodeURIComponent(input)}`);
      if (!geoRes.ok) {
        const body = await geoRes.json().catch(() => null);
        setError(body?.error || 'Location not found. Try a zip code or full address.');
        setLoading(false);
        return;
      }
      const geo = await geoRes.json();
      await checkMow(geo.lat, geo.lng, geo.displayName);
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  }, [checkMow]);

  const handleGeolocate = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const pos = await getPosition();
      await checkMow(pos.lat, pos.lng);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to get location.');
      setLoading(false);
    }
  }, [checkMow, getPosition]);

  const ordinance = result?.ordinance || asyncOrdinance;

  // Compute lawn care recommendations client-side (instant on grass type change)
  const lawnCareData = useMemo(() => {
    if (!result?.advancedData?.soilTemperature) return null;

    const input = {
      weather: result.weather,
      rainForecast: result.rainForecast,
      soilTemp: result.advancedData.soilTemperature,
      thresholds: grassConfig.thresholds,
    };

    return {
      growthRate: determineGrowthRate(input),
      recommendations: generateRecommendations(input),
    };
  }, [result, grassConfig.thresholds]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      {/* Hero section */}
      <div className="text-center mb-8">
        <h1 className="text-4xl sm:text-5xl font-extrabold text-grass-800 tracking-tight">
          Can I Mow My Lawn<span className="text-grass-400">?</span>
        </h1>
        <p className="mt-3 text-lg text-grass-600/70 max-w-lg mx-auto">
          Check weather conditions, daylight, and rain forecast to see if now is a good time to mow.
        </p>
      </div>

      {/* Input section */}
      <div className="space-y-6 mb-8">
        <LocationInput
          onSubmit={handleSubmit}
          onGeolocate={handleGeolocate}
          onSelectSuggestion={(lat, lng, name) => checkMow(lat, lng, name)}
          loading={loading}
          locationName={locationName}
        />
        <YardSizeSelector value={yardSize} onChange={handleYardChange} />
      </div>

      {/* Error message */}
      {error && (
        <div className="max-w-md mx-auto mb-6 p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm text-amber-700 text-center">
          {error}
        </div>
      )}

      {/* Result */}
      <HeroResult result={result} loading={loading} />

      {/* Next mow windows -- expanded when NO, collapsed section when YES */}
      {result && (
        <NextMowWindows
          windows={nextWindows}
          loading={windowsLoading}
          defaultExpanded={!result.canMow}
        />
      )}

      {/* Ordinance warning */}
      {ordinance && <OrdinanceWarning ordinance={ordinance} />}
      {ordinanceLoading && result && !ordinance && (
        <div className="w-full max-w-md mx-auto mt-4 p-3 rounded-xl border border-grass-100 bg-grass-50/30 text-center">
          <p className="text-xs text-grass-500 animate-pulse">Searching for local ordinances...</p>
        </div>
      )}

      {/* Detail cards */}
      {result && (
        <div className="space-y-6 mt-8">
          <WeatherDetails weather={result.weather} />
          <SunTimeline sun={result.sun} mowMinutes={mowMinutes} />
          <RainForecast rainForecast={result.rainForecast} mowMinutes={mowMinutes} />
        </div>
      )}

      {/* Advanced section - collapsible */}
      {result && (
        <div className="mt-8">
          <AdvancedSection>
            <div className="space-y-4">
              <GrassTypeSelector value={grassConfig} onChange={handleGrassChange} />

              {result.advancedData?.soilTemperature && (
                <SoilTemp soilTemp={result.advancedData.soilTemperature} />
              )}

              {lawnCareData && (
                <LawnCareRecs
                  recommendations={lawnCareData.recommendations}
                  growthRate={lawnCareData.growthRate}
                />
              )}

              <CalendarScheduler mowMinutes={mowMinutes} />
            </div>
          </AdvancedSection>
        </div>
      )}

      {/* Disclaimer always visible */}
      <DisclaimerBanner />
    </div>
  );
}
