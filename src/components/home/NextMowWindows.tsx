'use client';

import { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import type { MowWindow } from '@/lib/types';

interface NextMowWindowsProps {
  windows: MowWindow[];
  loading: boolean;
  defaultExpanded?: boolean;
}

export default function NextMowWindows({ windows, loading, defaultExpanded = false }: NextMowWindowsProps) {
  const [isOpen, setIsOpen] = useState(defaultExpanded);
  const contentRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);

  // Reset open state when defaultExpanded changes (new search)
  useEffect(() => {
    setIsOpen(defaultExpanded);
  }, [defaultExpanded]);

  useEffect(() => {
    if (contentRef.current) {
      setHeight(contentRef.current.scrollHeight);
    }
  }, [isOpen, windows, loading]);

  if (!loading && windows.length === 0) return null;

  return (
    <div className="w-full max-w-md mx-auto mt-6 border border-grass-200 rounded-xl overflow-hidden">
      {/* Collapsible header */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-4 py-3 bg-white hover:bg-grass-50/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <svg className="w-5 h-5 text-grass-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          <span className="text-sm font-semibold text-grass-700">Next Recommended Mow Times</span>
          {loading && (
            <span className="text-xs text-grass-400 animate-pulse">loading...</span>
          )}
        </div>
        <svg
          className={`w-4 h-4 text-grass-400 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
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

      {/* Collapsible content */}
      <div
        className="transition-all duration-500 ease-in-out overflow-hidden"
        style={{ maxHeight: isOpen ? height + 32 : 0 }}
      >
        <div ref={contentRef} className="px-4 pb-4 pt-2 border-t border-grass-100 space-y-2">
          {loading ? (
            <p className="text-xs text-grass-500 animate-pulse text-center py-2">
              Finding the next available mowing windows...
            </p>
          ) : (
            windows.map((w, i) => (
              <div key={i} className={`p-3 rounded-xl ${i === 0 ? 'border-2 border-grass-300 bg-grass-50' : 'border border-grass-100 bg-white'}`}>
                <WindowCard window={w} primary={i === 0} />
              </div>
            ))
          )}
        </div>
      </div>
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
