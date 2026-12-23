'use client';

import { useEffect, useRef, useState } from 'react';
import type { YardSize } from '@/lib/types';
import { YARD_PRESETS, estimateMowMinutes } from '@/lib/constants';

export interface Place {
  displayName: string;
  lat: number;
  lng: number;
}

interface ControlBarProps {
  loading: boolean;
  yardSize: YardSize;
  customSqFt?: number;
  onSearch: (query: string) => void;
  onPick: (place: Place) => void;
  onGeolocate: () => void;
  onYardChange: (size: YardSize, sqFt?: number) => void;
}

const SIZES: { value: Exclude<YardSize, 'custom'>; short: string }[] = [
  { value: 'small', short: 'S' },
  { value: 'medium', short: 'M' },
  { value: 'large', short: 'L' },
  { value: 'xl', short: 'XL' },
];

function shortenName(name: string): string {
  return name
    .split(',')
    .map((s) => s.trim())
    .filter((s) => !/united states/i.test(s) && !/^\d{5}/.test(s))
    .slice(0, 3)
    .join(', ');
}

export default function ControlBar({
  loading, yardSize, customSqFt, onSearch, onPick, onGeolocate, onYardChange,
}: ControlBarProps) {
  const [query, setQuery] = useState('');
  const [places, setPlaces] = useState<Place[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const [sqFtDraft, setSqFtDraft] = useState(customSqFt ? String(customSqFt) : '');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Bumped on every keystroke or submit so late suggestions are dropped.
  const requestId = useRef(0);

  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const cancelSuggestions = () => {
    if (timer.current) clearTimeout(timer.current);
    requestId.current++;
    setOpen(false);
    setActive(-1);
  };

  const handleChange = (value: string) => {
    setQuery(value);
    cancelSuggestions();
    const q = value.trim();
    if (q.length < 2) {
      setPlaces([]);
      return;
    }
    const id = requestId.current;
    timer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/autocomplete?q=${encodeURIComponent(q)}`);
        if (!res.ok) return;
        const data: Place[] = await res.json();
        if (id !== requestId.current) return;
        setPlaces(data);
        setOpen(data.length > 0);
      } catch {
        // Suggestions are optional; the search button still works.
      }
    }, 400);
  };

  const pick = (place: Place) => {
    cancelSuggestions();
    setQuery(shortenName(place.displayName));
    setPlaces([]);
    onPick(place);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open || places.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => (i + 1) % places.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => (i <= 0 ? places.length - 1 : i - 1));
    } else if (e.key === 'Enter' && active >= 0) {
      e.preventDefault();
      pick(places[active]);
    } else if (e.key === 'Escape') {
      setOpen(false);
    }
  };

  const applySqFt = () => {
    const n = parseInt(sqFtDraft);
    if (n > 0 && n !== customSqFt) onYardChange('custom', n);
  };

  const yardNote = yardSize === 'custom'
    ? customSqFt
      ? `${customSqFt.toLocaleString('en-US')} sq ft, about ${estimateMowMinutes(customSqFt)} min to mow`
      : 'Enter your lawn size in square feet'
    : `${YARD_PRESETS[yardSize].sqFt}, about ${YARD_PRESETS[yardSize].minutes} min to mow`;

  const segment = (selected: boolean) =>
    `h-11 min-w-11 px-3 rounded-lg text-base font-semibold transition-colors ${
      selected ? 'bg-lawn-900 text-white' : 'text-lawn-900 hover:bg-lawn-100'
    }`;

  return (
    <div className="rounded-2xl bg-white text-lawn-900 p-4 sm:p-5 shadow-[0_6px_0_rgba(13,40,20,0.18)] grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto]">
      <form
        className="min-w-0"
        onSubmit={(e) => {
          e.preventDefault();
          cancelSuggestions();
          if (query.trim()) onSearch(query.trim());
        }}
      >
        <label htmlFor="v2-location" className="block text-sm font-semibold mb-2">Where is your lawn?</label>
        <div className="flex flex-wrap sm:flex-nowrap gap-2">
          <div className="relative w-full min-w-0 sm:flex-1">
            <input
              id="v2-location"
              type="text"
              value={query}
              onChange={(e) => handleChange(e.target.value)}
              onKeyDown={handleKeyDown}
              onFocus={() => places.length > 0 && setOpen(true)}
              onBlur={() => setOpen(false)}
              placeholder="ZIP code or address"
              autoComplete="off"
              role="combobox"
              aria-expanded={open}
              aria-controls="v2-places"
              aria-autocomplete="list"
              aria-activedescendant={active >= 0 ? `v2-place-${active}` : undefined}
              className="w-full h-12 px-4 rounded-xl bg-lawn-100 text-base placeholder:text-lawn-700 focus:outline-3 focus:outline-lawn-500"
            />
            <ul
              id="v2-places"
              role="listbox"
              aria-label="Suggested places"
              hidden={!open}
              className="absolute z-20 top-full inset-x-0 mt-2 bg-white rounded-xl shadow-xl ring-1 ring-lawn-900/15 overflow-hidden"
            >
              {places.map((place, i) => (
                <li
                  key={`${place.lat},${place.lng},${i}`}
                  id={`v2-place-${i}`}
                  role="option"
                  aria-selected={i === active}
                  onMouseDown={(e) => { e.preventDefault(); pick(place); }}
                  onMouseEnter={() => setActive(i)}
                  className={`px-4 py-3 text-base truncate cursor-pointer ${i === active ? 'bg-lawn-100' : ''}`}
                >
                  {shortenName(place.displayName)}
                </li>
              ))}
            </ul>
          </div>
          <button
            type="submit"
            disabled={loading || !query.trim()}
            className="flex-1 sm:flex-none h-12 px-6 rounded-xl bg-sun-400 text-lawn-950 font-bold hover:brightness-95 disabled:cursor-not-allowed"
          >
            {loading ? 'Checking…' : 'Check'}
          </button>
          <button
            type="button"
            onClick={() => { cancelSuggestions(); onGeolocate(); }}
            disabled={loading}
            className="flex-1 sm:flex-none h-12 px-4 rounded-xl ring-2 ring-inset ring-lawn-900 font-semibold whitespace-nowrap hover:bg-lawn-100 disabled:cursor-not-allowed"
          >
            Use my location
          </button>
        </div>
      </form>

      <fieldset className="min-w-0">
        <legend className="text-sm font-semibold mb-2">How big is it?</legend>
        <div className="flex flex-wrap items-center gap-1">
          {SIZES.map(({ value, short }) => (
            <button
              key={value}
              type="button"
              aria-pressed={yardSize === value}
              aria-label={`${YARD_PRESETS[value].label}, ${YARD_PRESETS[value].sqFt}`}
              onClick={() => onYardChange(value)}
              className={segment(yardSize === value)}
            >
              {short}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={yardSize === 'custom'}
            onClick={() => onYardChange('custom', customSqFt)}
            className={segment(yardSize === 'custom')}
          >
            Exact
          </button>
          {yardSize === 'custom' && (
            <input
              id="v2-sqft"
              type="number"
              inputMode="numeric"
              min={1}
              value={sqFtDraft}
              onChange={(e) => setSqFtDraft(e.target.value)}
              onBlur={applySqFt}
              onKeyDown={(e) => e.key === 'Enter' && applySqFt()}
              placeholder="sq ft"
              aria-label="Lawn size in square feet"
              className="h-11 w-24 px-3 rounded-lg bg-lawn-100 text-base placeholder:text-lawn-700 focus:outline-3 focus:outline-lawn-500"
            />
          )}
        </div>
        <p className="mt-1 text-sm text-lawn-700">{yardNote}</p>
      </fieldset>
    </div>
  );
}
