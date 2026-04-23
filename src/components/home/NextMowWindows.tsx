'use client';

import { useState } from 'react';
import { format } from 'date-fns';
import type { MowWindow } from '@/lib/types';

interface NextMowWindowsProps {
  windows: MowWindow[];
  loading: boolean;
}

export default function NextMowWindows({ windows, loading }: NextMowWindowsProps) {
  const [expanded, setExpanded] = useState(false);

  if (loading) {
    return (
      <div className="w-full max-w-md mx-auto mt-4 p-3 rounded-xl border border-grass-100 bg-grass-50/30 text-center">
        <p className="text-xs text-grass-500 animate-pulse">Finding the next available mowing window...</p>
      </div>
    );
  }

  if (windows.length === 0) return null;

  // First window is always shown prominently. Rest are collapsible.
  const firstWindow = windows[0];
  const restWindows = windows.slice(1);

  return (
    <div className="w-full max-w-md mx-auto mt-6">
      {/* Primary next window */}
      <div className="p-4 rounded-xl border-2 border-grass-300 bg-grass-50">
        <div className="flex items-center gap-2 mb-2">
          <svg className="w-5 h-5 text-grass-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span className="text-sm font-semibold text-grass-700">Next Available Window</span>
        </div>
        <WindowCard window={firstWindow} primary />
      </div>

      {/* Additional windows - collapsible */}
      {restWindows.length > 0 && (
        <div className="mt-2">
          <button
            onClick={() => setExpanded(!expanded)}
            className="w-full flex items-center justify-center gap-1.5 py-2 text-xs text-grass-500 hover:text-grass-600 transition-colors"
          >
            <span>{expanded ? 'Hide' : `Show ${restWindows.length} more window${restWindows.length > 1 ? 's' : ''}`}</span>
            <svg
              className={`w-3.5 h-3.5 transition-transform duration-300 ${expanded ? 'rotate-180' : ''}`}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>

          <div
            className="transition-all duration-300 ease-in-out overflow-hidden"
            style={{ maxHeight: expanded ? restWindows.length * 100 : 0 }}
          >
            <div className="space-y-2">
              {restWindows.map((w, i) => (
                <div key={i} className="p-3 rounded-xl border border-grass-100 bg-white">
                  <WindowCard window={w} />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function WindowCard({ window: w, primary = false }: { window: MowWindow; primary?: boolean }) {
  const date = new Date(w.startTime);
  const isToday = new Date().toDateString() === date.toDateString();
  const isTomorrow = new Date(Date.now() + 86400000).toDateString() === date.toDateString();

  let dayLabel: string;
  if (isToday) dayLabel = 'Today';
  else if (isTomorrow) dayLabel = 'Tomorrow';
  else dayLabel = format(date, 'EEEE');

  return (
    <div className={`flex items-center justify-between ${primary ? 'text-grass-800' : 'text-grass-700'}`}>
      <div>
        <p className={`font-semibold ${primary ? 'text-base' : 'text-sm'}`}>
          {dayLabel} at {format(date, 'h:mm a')}
        </p>
        <p className="text-xs text-grass-500 mt-0.5">
          {w.condition} {'\u00B7'} {w.temperature}{'\u00B0'}F {'\u00B7'} Wind {w.windSpeed} mph
          {w.precipitation > 0 && ` \u00B7 ${w.precipitation}% rain`}
        </p>
      </div>
      <div className="shrink-0">
        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-grass-100 text-grass-600 text-xs font-medium">
          Good
        </span>
      </div>
    </div>
  );
}
