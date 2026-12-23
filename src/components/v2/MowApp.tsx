'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useGeolocation } from '@/hooks/useGeolocation';
import { GRASS_PRESETS, YARD_PRESETS, estimateMowMinutes } from '@/lib/constants';
import { formatClock, getUtcOffsetMinutes } from '@/lib/local-time';
import type { GrassTypeConfig, MowCheckResponse, MowWindow, OrdinanceInfo, YardSize } from '@/lib/types';
import Conditions from './Conditions';
import ControlBar, { type Place } from './ControlBar';
import HowItWorks from './HowItWorks';
import LawnCare from './LawnCare';
import LawnScene, { type SkyMode } from './LawnScene';
import Reminder from './Reminder';
import Sky from './Sky';

const GRASS_KEY = 'canimow-grass-type'; // shared with v1
const HOUR = 60 * 60_000;

const DEFAULT_GRASS: GrassTypeConfig = {
  category: 'cool-season',
  variety: 'kentucky-bluegrass',
  thresholds: GRASS_PRESETS['cool-season'].thresholds,
};

function getMowMinutes(size: YardSize, sqFt?: number): number {
  if (size === 'custom') return sqFt ? estimateMowMinutes(sqFt) : YARD_PRESETS.medium.minutes;
  return YARD_PRESETS[size].minutes;
}

function getSky(result: MowCheckResponse | null): { mode: SkyMode; dayFraction: number } {
  if (!result) return { mode: 'day', dayFraction: 0.78 };
  const now = new Date(result.checkedAt).getTime();
  const sunrise = new Date(result.sun.sunrise).getTime();
  const sunset = new Date(result.sun.sunset).getTime();
  const dayFraction = (now - sunrise) / (sunset - sunrise);

  let mode: SkyMode = 'day';
  if (!result.sun.isDaylight) mode = 'night';
  else if (/rain|shower|thunder|storm|drizzle|sleet/i.test(result.weather.condition)) mode = 'rain';
  else if (result.weather.cloudCover >= 75) mode = 'cloudy';
  else if (now < sunrise + HOUR || now > sunset - HOUR) mode = 'golden';
  return { mode, dayFraction };
}

function getVerdict(result: MowCheckResponse, windows: MowWindow[], mowMinutes: number, offset: number) {
  const bad = result.reasons.filter((r) => r.status === 'bad').map((r) => r.message);
  const caution = result.reasons.filter((r) => r.status === 'caution').map((r) => r.message);

  if (!result.canMow) {
    const next = windows[0];
    return {
      title: 'Not right now.',
      detail: `${bad.slice(0, 2).join('. ')}.`,
      next: next ? `Next good time: ${next.localDay.toLowerCase() === 'today' ? 'today' : next.localDay} at ${next.localTime}.` : '',
    };
  }
  const done = new Date(new Date(result.checkedAt).getTime() + mowMinutes * 60_000);
  return {
    title: result.confidence === 'low' ? 'Yes, but take care.' : 'Yes, go mow.',
    detail: `Start now and you’ll be done by ${formatClock(done, offset)}.`,
    next: caution.length > 0 ? `${caution.slice(0, 2).join('. ')}.` : '',
  };
}

export default function MowApp() {
  const [yardSize, setYardSize] = useState<YardSize>('medium');
  const [customSqFt, setCustomSqFt] = useState<number>();
  const [place, setPlace] = useState<Place | null>(null);
  const [result, setResult] = useState<MowCheckResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [windows, setWindows] = useState<MowWindow[]>([]);
  const [windowsLoading, setWindowsLoading] = useState(false);
  const [foundOrdinance, setFoundOrdinance] = useState<OrdinanceInfo | null>(null);
  const [ordinanceLoading, setOrdinanceLoading] = useState(false);
  const [grass, setGrass] = useState<GrassTypeConfig>(DEFAULT_GRASS);
  const { getPosition } = useGeolocation();
  // Only the newest check may write to state.
  const checkId = useRef(0);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(GRASS_KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
      if (saved) setGrass(JSON.parse(saved));
    } catch { /* keep the default */ }
  }, []);

  const mowMinutes = getMowMinutes(yardSize, customSqFt);

  const begin = useCallback(() => {
    setLoading(true);
    setError(null);
    return ++checkId.current;
  }, []);

  const fail = useCallback((id: number, message: string) => {
    if (id !== checkId.current) return;
    setError(message);
    setResult(null);
    setLoading(false);
  }, []);

  const check = useCallback(async (id: number, target: Place, minutes: number) => {
    try {
      const query = `lat=${target.lat}&lng=${target.lng}&minutes=${minutes}`;
      const res = await fetch(`/api/mow-check?${query}`);
      const body = await res.json().catch(() => null);
      if (id !== checkId.current) return;
      if (!res.ok || !body) {
        fail(id, body?.error || 'We couldn’t check conditions. Please try again.');
        return;
      }
      const data: MowCheckResponse = body;
      setPlace(target);
      setResult(data);
      setWindows([]);
      setFoundOrdinance(null);
      setLoading(false);

      setWindowsLoading(true);
      fetch(`/api/next-windows?${query}`)
        .then((r) => r.json())
        .then((d: { windows?: MowWindow[] }) => { if (id === checkId.current) setWindows(d.windows ?? []); })
        .catch(() => {})
        .finally(() => { if (id === checkId.current) setWindowsLoading(false); });

      setOrdinanceLoading(!data.ordinance);
      if (!data.ordinance) {
        fetch(`/api/ordinance-search?location=${encodeURIComponent(data.location.displayName)}`)
          .then((r) => r.json())
          .then((d: OrdinanceInfo) => { if (id === checkId.current && d.found) setFoundOrdinance(d); })
          .catch(() => {})
          .finally(() => { if (id === checkId.current) setOrdinanceLoading(false); });
      }
    } catch {
      fail(id, 'We couldn’t check conditions. Please try again.');
    }
  }, [fail]);

  const handleSearch = async (query: string) => {
    const id = begin();
    try {
      const res = await fetch(`/api/geocode?q=${encodeURIComponent(query)}`);
      const body = await res.json().catch(() => null);
      if (id !== checkId.current) return;
      if (!res.ok || !body) {
        fail(id, body?.error || 'We couldn’t find that place. Try a ZIP code or full address.');
        return;
      }
      await check(id, body, mowMinutes);
    } catch {
      fail(id, 'Something went wrong. Please try again.');
    }
  };

  const handleGeolocate = async () => {
    const id = begin();
    try {
      const pos = await getPosition();
      await check(id, { ...pos, displayName: '' }, mowMinutes);
    } catch (err) {
      fail(id, err instanceof Error ? err.message : 'We couldn’t get your location.');
    }
  };

  const handleYardChange = (size: YardSize, sqFt?: number) => {
    setYardSize(size);
    if (sqFt) setCustomSqFt(sqFt);
    const minutes = getMowMinutes(size, sqFt);
    // A different size changes the finish time, so the answer may change too.
    if (place && result && minutes !== mowMinutes) check(begin(), place, minutes);
  };

  const handleGrassChange = (config: GrassTypeConfig) => {
    setGrass(config);
    localStorage.setItem(GRASS_KEY, JSON.stringify(config));
  };

  const { mode, dayFraction } = getSky(result);
  const offset = result ? getUtcOffsetMinutes(result) : 0;
  const shownMinutes = result?.mowingWindow.estimatedMinutes ?? mowMinutes;
  const verdict = result ? getVerdict(result, windows, shownMinutes, offset) : null;
  const placeName = result
    ? result.location.displayName.split(',').filter((s) => !/united states/i.test(s)).slice(0, 3).join(',')
    : '';

  return (
    <>
      <section className={`relative isolate overflow-x-clip ${mode === 'night' ? 'text-white' : 'text-lawn-950'}`}>
        <div className="absolute inset-0 -z-10"><Sky mode={mode} dayFraction={dayFraction} /></div>

        <header className="max-w-6xl mx-auto px-5 sm:px-8 h-16 sm:h-20 flex items-center justify-between">
          <Link href="/" className="font-display text-2xl font-extrabold">Can I Mow?</Link>
          <nav aria-label="Main" className="flex gap-5 font-semibold">
            <Link href="/blog" className="py-3 hover:underline">Blog</Link>
            <Link href="/about" className="py-3 hover:underline">About</Link>
          </nav>
        </header>

        <div className="max-w-6xl mx-auto px-5 sm:px-8 pt-6 sm:pt-10">
          <div aria-live="polite" className="min-h-[190px] sm:min-h-[230px]">
            {result && <p className="text-lg font-semibold">{placeName}</p>}
            <h1 className="font-display font-extrabold leading-[0.95] tracking-tight text-[clamp(3rem,9vw,6.75rem)]">
              {verdict ? verdict.title : 'Can I mow right now?'}
            </h1>
            <div className="mt-4 max-w-xl text-lg sm:text-xl font-medium leading-snug">
              {verdict ? (
                <>
                  <p>{verdict.detail}</p>
                  {verdict.next && <p className="mt-1">{verdict.next}</p>}
                </>
              ) : (
                <p>Tell us where your lawn is. We’ll check the rain, wind, heat and daylight and give you a straight answer.</p>
              )}
            </div>
          </div>

          <div className="relative z-10 mt-6 sm:mt-8">
            <ControlBar
              loading={loading}
              yardSize={yardSize}
              customSqFt={customSqFt}
              onSearch={handleSearch}
              onPick={(p) => check(begin(), p, mowMinutes)}
              onGeolocate={handleGeolocate}
              onYardChange={handleYardChange}
            />
            {error && (
              <p role="alert" className="mt-3 rounded-xl bg-mower-600 text-white font-semibold px-4 py-3">{error}</p>
            )}
          </div>
        </div>

        <div className="mt-2">
          <LawnScene mode={mode} mowing={loading} />
        </div>
      </section>

      {result ? (
        <>
          <Conditions
            result={result}
            offset={offset}
            mowMinutes={shownMinutes}
            windows={windows}
            windowsLoading={windowsLoading}
            ordinance={result.ordinance ?? foundOrdinance}
            ordinanceLoading={ordinanceLoading}
          />
          <LawnCare result={result} grass={grass} onGrassChange={handleGrassChange} />
        </>
      ) : (
        <HowItWorks />
      )}
      <Reminder mowMinutes={mowMinutes} />
    </>
  );
}
