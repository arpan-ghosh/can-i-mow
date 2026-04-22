'use client';

import { useState } from 'react';
import type { MowFrequency, DayOfWeek } from '@/lib/types';
import { DAY_LABELS } from '@/lib/constants';
import { downloadICS, generateGoogleCalendarURL } from '@/lib/calendar';

interface CalendarSchedulerProps {
  mowMinutes: number;
}

export default function CalendarScheduler({ mowMinutes }: CalendarSchedulerProps) {
  const [frequency, setFrequency] = useState<MowFrequency>('weekly');
  const [day, setDay] = useState<DayOfWeek>(6); // Saturday
  const [hour, setHour] = useState(9); // 9 AM

  const config = { frequency, preferredDay: day, preferredHour: hour };

  const formatHour = (h: number) => {
    if (h === 0) return '12 AM';
    if (h === 12) return '12 PM';
    return h > 12 ? `${h - 12} PM` : `${h} AM`;
  };

  return (
    <div>
      <label className="block text-xs font-medium text-grass-600 mb-2">Mow Schedule</label>
      <div className="p-3 rounded-xl border border-grass-100 bg-white space-y-3">
        {/* Frequency */}
        <div className="flex gap-2">
          {(['weekly', 'biweekly'] as MowFrequency[]).map((f) => (
            <button
              key={f}
              onClick={() => setFrequency(f)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                frequency === f
                  ? 'bg-grass-500 text-white'
                  : 'bg-grass-50 text-grass-600 hover:bg-grass-100'
              }`}
            >
              {f === 'weekly' ? 'Weekly' : 'Bi-Weekly'}
            </button>
          ))}
        </div>

        {/* Day picker */}
        <div className="flex gap-1">
          {DAY_LABELS.map((label, i) => (
            <button
              key={i}
              onClick={() => setDay(i as DayOfWeek)}
              className={`flex-1 py-1.5 rounded-lg text-xs font-medium transition-all ${
                day === i
                  ? 'bg-grass-500 text-white'
                  : 'bg-grass-50 text-grass-600 hover:bg-grass-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Time picker */}
        <div>
          <select
            value={hour}
            onChange={(e) => setHour(parseInt(e.target.value))}
            className="w-full h-9 px-3 rounded-lg border border-grass-200 bg-white text-sm text-grass-700 focus:outline-none focus:border-grass-400 focus:ring-1 focus:ring-grass-100"
          >
            {Array.from({ length: 13 }, (_, i) => i + 6).map((h) => (
              <option key={h} value={h}>{formatHour(h)}</option>
            ))}
          </select>
        </div>

        {/* CTA buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => downloadICS(config, mowMinutes)}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg bg-grass-500 text-white text-xs font-medium hover:bg-grass-600 transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            Apple Calendar
          </button>
          <button
            onClick={() => window.open(generateGoogleCalendarURL(config, mowMinutes), '_blank')}
            className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border-2 border-grass-200 text-grass-700 text-xs font-medium hover:bg-grass-50 transition-colors"
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            Google Calendar
          </button>
        </div>
      </div>
    </div>
  );
}
