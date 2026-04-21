'use client';

import { useState, useRef, useEffect, useCallback } from 'react';

interface Suggestion {
  displayName: string;
  lat: number;
  lng: number;
}

interface LocationInputProps {
  onSubmit: (input: string) => void;
  onGeolocate: () => void;
  onSelectSuggestion: (lat: number, lng: number, name: string) => void;
  loading: boolean;
  locationName?: string;
}

export default function LocationInput({
  onSubmit,
  onGeolocate,
  onSelectSuggestion,
  loading,
  locationName,
}: LocationInputProps) {
  const [value, setValue] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowDropdown(false);
      return;
    }

    try {
      const res = await fetch(`/api/autocomplete?q=${encodeURIComponent(query)}`);
      if (!res.ok) return;
      const data: Suggestion[] = await res.json();
      setSuggestions(data);
      setShowDropdown(data.length > 0);
      setActiveIndex(-1);
    } catch {
      // Silently fail
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setValue(val);

    // Debounce autocomplete requests (400ms)
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchSuggestions(val.trim());
    }, 400);
  };

  const handleSelect = (suggestion: Suggestion) => {
    setValue(suggestion.displayName);
    setSuggestions([]);
    setShowDropdown(false);
    onSelectSuggestion(suggestion.lat, suggestion.lng, suggestion.displayName);
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setShowDropdown(false);
    if (value.trim()) {
      onSubmit(value.trim());
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showDropdown || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : 0));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev > 0 ? prev - 1 : suggestions.length - 1));
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault();
      handleSelect(suggestions[activeIndex]);
    } else if (e.key === 'Escape') {
      setShowDropdown(false);
    }
  };

  // Shorten display names for the dropdown
  function shortenName(name: string): string {
    const parts = name.split(',').map((s) => s.trim());
    // Remove "United States" and zip codes from display
    const filtered = parts.filter(
      (p) => !/united states/i.test(p) && !/^\d{5}/.test(p)
    );
    return filtered.slice(0, 3).join(', ');
  }

  return (
    <div className="w-full max-w-md mx-auto" ref={wrapperRef}>
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={value}
            onChange={handleChange}
            onKeyDown={handleKeyDown}
            onFocus={() => suggestions.length > 0 && setShowDropdown(true)}
            placeholder="Enter zip code or address..."
            disabled={loading}
            autoComplete="off"
            role="combobox"
            aria-expanded={showDropdown}
            aria-autocomplete="list"
            className="w-full h-12 pl-4 pr-4 rounded-xl border-2 border-grass-200 bg-white text-grass-800 placeholder:text-grass-300 focus:outline-none focus:border-grass-400 focus:ring-2 focus:ring-grass-100 transition-all disabled:opacity-50"
          />

          {/* Autocomplete dropdown */}
          {showDropdown && suggestions.length > 0 && (
            <ul
              role="listbox"
              className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-grass-200 rounded-xl shadow-lg overflow-hidden"
            >
              {suggestions.map((s, i) => (
                <li
                  key={`${s.lat}-${s.lng}-${i}`}
                  role="option"
                  aria-selected={i === activeIndex}
                  onMouseDown={() => handleSelect(s)}
                  onMouseEnter={() => setActiveIndex(i)}
                  className={`px-4 py-2.5 text-sm cursor-pointer flex items-center gap-2 ${
                    i === activeIndex
                      ? 'bg-grass-50 text-grass-800'
                      : 'text-grass-700 hover:bg-grass-50/50'
                  }`}
                >
                  <svg
                    className="w-4 h-4 shrink-0 text-grass-400"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  <span className="truncate">{shortenName(s.displayName)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <button
          type="submit"
          disabled={loading || !value.trim()}
          className="h-12 px-6 rounded-xl bg-grass-500 text-white font-semibold hover:bg-grass-600 focus:outline-none focus:ring-2 focus:ring-grass-300 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Checking...' : 'Check'}
        </button>
      </form>

      <div className="flex items-center justify-center gap-3 mt-3">
        <div className="h-px flex-1 bg-grass-100" />
        <span className="text-xs text-grass-400">or</span>
        <div className="h-px flex-1 bg-grass-100" />
      </div>

      <button
        onClick={onGeolocate}
        disabled={loading}
        className="mt-3 w-full h-10 flex items-center justify-center gap-2 rounded-xl border-2 border-grass-100 text-grass-600 text-sm font-medium hover:bg-grass-50 hover:border-grass-200 focus:outline-none focus:ring-2 focus:ring-grass-100 transition-all disabled:opacity-50"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="3" />
          <path d="M12 2v4m0 12v4m10-10h-4M6 12H2" />
        </svg>
        Use My Location
      </button>

      {locationName && (
        <p className="mt-3 text-center text-sm text-grass-600">
          <span className="text-grass-400">Showing results for:</span>{' '}
          <span className="font-medium">{locationName}</span>
        </p>
      )}
    </div>
  );
}
