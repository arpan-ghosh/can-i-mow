'use client';

import { useState } from 'react';

interface LocationInputProps {
  onSubmit: (input: string) => void;
  onGeolocate: () => void;
  loading: boolean;
  locationName?: string;
}

export default function LocationInput({ onSubmit, onGeolocate, loading, locationName }: LocationInputProps) {
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (value.trim()) {
      onSubmit(value.trim());
    }
  };

  return (
    <div className="w-full max-w-md mx-auto">
      <form onSubmit={handleSubmit} className="flex gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="Enter zip code or address..."
            disabled={loading}
            className="w-full h-12 pl-4 pr-4 rounded-xl border-2 border-grass-200 bg-white text-grass-800 placeholder:text-grass-300 focus:outline-none focus:border-grass-400 focus:ring-2 focus:ring-grass-100 transition-all disabled:opacity-50"
          />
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
